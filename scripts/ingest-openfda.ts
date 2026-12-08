/**
 * Nightly ingest stub: openFDA → transform → Supabase (and Typesense if configured).
 * When SUPABASE_SERVICE_ROLE_KEY is unset, this is a dry run and exits 0.
 */
import { createClient } from "@supabase/supabase-js";
import Typesense from "typesense";
import {
  INGEST_SEED_QUERIES,
  transformOpenFdaLabel,
  transformRecall,
  transformShortage,
} from "../src/lib/ingest";
import { drugToTypesenseDocument } from "../src/lib/typesense";

const OPENFDA = "https://api.fda.gov";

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
    signal: AbortSignal.timeout(15000),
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
  const dryRun = !supabaseUrl || !serviceKey;

  console.log(
    JSON.stringify({
      dryRun,
      seeds: INGEST_SEED_QUERIES.length,
      typesense: Boolean(typesenseHost && typesenseKey),
    }),
  );

  const labels: Record<string, unknown>[] = [];
  for (const query of INGEST_SEED_QUERIES) {
    const rows = await openFda<Record<string, unknown>>("/drug/label.json", {
      search: `openfda.generic_name:"${query}" OR openfda.brand_name:"${query}"`,
      limit: "3",
    });
    labels.push(...rows);
  }

  const shortages = await openFda<Record<string, unknown>>("/drug/shortages.json", {
    search: "_exists_:generic_name",
    limit: "15",
  }).catch(() => []);
  const recalls = await openFda<Record<string, unknown>>("/drug/enforcement.json", {
    search: "_exists_:recall_number",
    limit: "15",
  }).catch(() => []);

  const transformed = labels.map(transformOpenFdaLabel);
  const shortageRows = shortages.map(transformShortage);
  const recallRows = recalls.map(transformRecall);

  console.log(
    JSON.stringify({
      labelsFetched: labels.length,
      drugsTransformed: transformed.length,
      shortages: shortageRows.length,
      recalls: recallRows.length,
    }),
  );

  if (dryRun) {
    console.log("Skipping Supabase upsert: SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY unset.");
    console.log(
      "Sample transformed ids:",
      transformed.slice(0, 5).map((row) => row.drug.id),
    );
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

  console.log("Ingest complete.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
