/**
 * Free nightly ingest: openFDA → JSON snapshot in git (always) → optional Supabase/Typesense.
 * GitHub Actions (public repo) runs this on a schedule at $0/month.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import Typesense from "typesense";
import {
  INGEST_SEED_QUERIES,
  SNAPSHOT_RELATIVE_PATH,
  buildFdaSnapshot,
  mapApprovalRow,
  mapNdcRow,
  scoreDrugForSeed,
  transformOpenFdaLabel,
  transformRecall,
  transformShortage,
} from "../src/lib/ingest";
import { drugToTypesenseDocument } from "../src/lib/typesense";

const OPENFDA = "https://api.fda.gov";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SNAPSHOT_PATH = resolve(ROOT, SNAPSHOT_RELATIVE_PATH);

function env(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value || undefined;
}

function openFdaUrl(path: string, params: Record<string, string>): string {
  const url = new URL(`${OPENFDA}${path}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  const key = env("OPENFDA_API_KEY");
  if (key) url.searchParams.set("api_key", key);
  return url.toString();
}

async function openFda<T>(path: string, params: Record<string, string>): Promise<T[]> {
  const response = await fetch(openFdaUrl(path, params), {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(20000),
  });
  if (response.status === 404) return [];
  if (!response.ok) throw new Error(`openFDA ${path} ${response.status}`);
  const body = (await response.json()) as { results?: T[] };
  return body.results ?? [];
}

async function main() {
  const supabaseUrl = env("NEXT_PUBLIC_SUPABASE_URL") || env("SUPABASE_URL");
  const serviceKey = env("SUPABASE_SERVICE_ROLE_KEY");
  const typesenseHost = env("TYPESENSE_HOST");
  const typesenseKey = env("TYPESENSE_API_KEY");
  const skipPaidStores = !supabaseUrl || !serviceKey;

  console.log(
    JSON.stringify({
      snapshot: SNAPSHOT_RELATIVE_PATH,
      skipPaidStores,
      seeds: INGEST_SEED_QUERIES.length,
      typesense: Boolean(typesenseHost && typesenseKey),
    }),
  );

  const labels: Record<string, unknown>[] = [];
  const ndcRows: Record<string, unknown>[] = [];
  const approvalRows: Record<string, unknown>[] = [];

  for (const query of INGEST_SEED_QUERIES) {
    const search = `openfda.generic_name:"${query}" OR openfda.brand_name:"${query}"`;
    const ndcSearch = `generic_name:"${query}" OR brand_name:"${query}"`;
    const [labelBatch, ndcBatch, approvalBatch] = await Promise.all([
      openFda<Record<string, unknown>>("/drug/label.json", { search, limit: "3" }),
      openFda<Record<string, unknown>>("/drug/ndc.json", { search: ndcSearch, limit: "5" }).catch(
        () => [],
      ),
      openFda<Record<string, unknown>>("/drug/drugsfda.json", { search, limit: "2" }).catch(() => []),
    ]);
    const rankedRows = [...labelBatch]
      .sort((a, b) => {
        const left = transformOpenFdaLabel(a).drug;
        const right = transformOpenFdaLabel(b).drug;
        return scoreDrugForSeed(right, query) - scoreDrugForSeed(left, query);
      })
      .slice(0, 2);
    labels.push(...rankedRows);
    ndcRows.push(...ndcBatch);
    approvalRows.push(...approvalBatch);
  }

  const shortages = await openFda<Record<string, unknown>>("/drug/shortages.json", {
    search: "_exists_:generic_name",
    limit: "25",
  }).catch(() => []);
  const recalls = await openFda<Record<string, unknown>>("/drug/enforcement.json", {
    search: "_exists_:recall_number",
    limit: "25",
  }).catch(() => []);

  const transformed = labels.map(transformOpenFdaLabel);
  const shortageRows = shortages.map(transformShortage);
  const recallRows = recalls.map(transformRecall);
  const ndcProducts = ndcRows.flatMap(mapNdcRow);
  const approvals = approvalRows.map(mapApprovalRow);

  if (transformed.length === 0) {
    throw new Error("openFDA returned no labels; leaving the existing snapshot unchanged.");
  }

  const snapshot = buildFdaSnapshot({
    ingestedAt: new Date().toISOString(),
    seedQueries: INGEST_SEED_QUERIES,
    drugs: transformed.map((row) => row.drug),
    shortages: shortageRows,
    recalls: recallRows,
    ndcProducts,
    approvals,
  });

  mkdirSync(dirname(SNAPSHOT_PATH), { recursive: true });
  writeFileSync(SNAPSHOT_PATH, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");

  console.log(
    JSON.stringify({
      labelsFetched: labels.length,
      drugsInSnapshot: snapshot.drugs.length,
      shortages: snapshot.shortages.length,
      recalls: snapshot.recalls.length,
      ndcProducts: ndcProducts.length,
      wrote: SNAPSHOT_RELATIVE_PATH,
    }),
  );

  if (skipPaidStores) {
    console.log("Skipping Supabase/Typesense upsert: service credentials unset (snapshot still written).");
    return;
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  for (const row of transformed) {
    const { error: drugError } = await supabase.from("drugs").upsert({
      id: row.drug.id,
      set_id: row.drug.setId,
      brand_names: row.drug.brandNames,
      generic_names: row.drug.genericNames,
      substance_names: row.drug.substanceNames,
      manufacturer_names: row.drug.manufacturerNames,
      product_ndcs: row.drug.productNdcs,
      routes: row.drug.routes,
      dosage_forms: row.drug.dosageForms,
      application_numbers: row.drug.applicationNumbers,
      product_type: row.drug.productType,
      updated_at: new Date().toISOString(),
    });
    if (drugError) {
      console.error("drug upsert failed", row.drug.id, drugError.message);
      continue;
    }
    await supabase.from("labels").delete().eq("drug_id", row.drug.id);
    const { error: labelError } = await supabase.from("labels").insert({
      drug_id: row.drug.id,
      ...row.label,
      updated_at: new Date().toISOString(),
    });
    if (labelError) console.error("label insert failed", row.drug.id, labelError.message);
  }

  for (const shortage of shortageRows) {
    const { error } = await supabase.from("shortages").upsert({
      id: shortage.id,
      generic_name: shortage.genericName,
      brand_name: shortage.brandName,
      status: shortage.status,
      shortage_reason: shortage.shortageReason,
      related_info: shortage.relatedInfo,
      update_date: shortage.updateDate || null,
      updated_at: new Date().toISOString(),
    });
    if (error) console.error("shortage upsert failed", shortage.id, error.message);
  }

  for (const recall of recallRows) {
    const { error } = await supabase.from("recalls").upsert({
      id: recall.id,
      recall_number: recall.recallNumber,
      status: recall.status,
      classification: recall.classification,
      product_description: recall.productDescription,
      reason_for_recall: recall.reasonForRecall,
      recalling_firm: recall.recallingFirm,
      report_date: recall.reportDate || null,
      updated_at: new Date().toISOString(),
    });
    if (error) console.error("recall upsert failed", recall.id, error.message);
  }

  if (typesenseHost && typesenseKey) {
    const client = new Typesense.Client({
      nodes: [
        {
          host: typesenseHost,
          port: Number(env("TYPESENSE_PORT") || "443"),
          protocol: env("TYPESENSE_PROTOCOL") || "https",
        },
      ],
      apiKey: typesenseKey,
      connectionTimeoutSeconds: 8,
    });
    const collection = env("TYPESENSE_COLLECTION") || "drugs";
    try {
      await client.collections().create({
        name: collection,
        fields: [
          { name: "id", type: "string" },
          { name: "brand_name", type: "string[]", optional: true, facet: true },
          { name: "generic_name", type: "string[]", optional: true, facet: true },
          { name: "substance_name", type: "string[]", optional: true },
          { name: "manufacturer", type: "string[]", optional: true, facet: true },
          { name: "product_ndc", type: "string[]", optional: true },
          { name: "indications", type: "string", optional: true },
        ],
      });
    } catch {
      // Collection may already exist.
    }
    await client
      .collections(collection)
      .documents()
      .import(transformed.map((row) => drugToTypesenseDocument(row.drug)), { action: "upsert" });
  }

  console.log("Ingest complete (snapshot + optional paid stores).");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
