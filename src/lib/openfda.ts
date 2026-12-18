import { getOpenFdaApiKey } from "@/lib/env";
import { looksLikeNdc, ndcQueryVariants } from "@/lib/ndc";
import { asArray, first, preview } from "@/lib/text";
import type {
  ApprovalRecord,
  AutocompleteSuggestion,
  DrugDetail,
  DrugRecord,
  NdcProduct,
  RecallRecord,
  SearchHit,
  ShortageRecord,
} from "@/lib/types";

const OPENFDA_BASE = "https://api.fda.gov";
const FETCH_MS = 8000;

type OpenFdaResponse<T> = {
  meta?: { results?: { total?: number } };
  results?: T[];
  error?: { code?: string; message?: string };
};

type OpenFdaLabel = {
  id?: string;
  set_id?: string;
  indications_and_usage?: string[];
  warnings?: string[];
  boxed_warning?: string[];
  dosage_and_administration?: string[];
  adverse_reactions?: string[];
  contraindications?: string[];
  drug_interactions?: string[];
  description?: string[];
  openfda?: {
    brand_name?: string[];
    generic_name?: string[];
    substance_name?: string[];
    manufacturer_name?: string[];
    product_ndc?: string[];
    route?: string[];
    dosage_form?: string[];
    application_number?: string[];
    product_type?: string[];
  };
};

export function escapeLucene(query: string): string {
  return query.replace(/([+\-&|!(){}[\]^"~*?:\\/])/g, "\\$1");
}

function openFdaUrl(path: string, params: Record<string, string>): URL {
  const url = new URL(`${OPENFDA_BASE}${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  const apiKey = getOpenFdaApiKey();
  if (apiKey) url.searchParams.set("api_key", apiKey);
  return url;
}

async function openFdaGet<T>(path: string, params: Record<string, string>): Promise<T[]> {
  const url = openFdaUrl(path, params);
  const response = await fetch(url.toString(), {
    signal: AbortSignal.timeout(FETCH_MS),
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (response.status === 404) return [];
  if (!response.ok) {
    throw new Error(`openFDA ${path} failed (${response.status})`);
  }
  const body = (await response.json()) as OpenFdaResponse<T>;
  if (body.error) return [];
  return body.results ?? [];
}

export function mapLabel(result: OpenFdaLabel): DrugRecord {
  const ofda = result.openfda ?? {};
  const setId = result.set_id || result.id || "unknown";
  return {
    id: `fda-${setId}`,
    setId,
    brandNames: asArray(ofda.brand_name),
    genericNames: asArray(ofda.generic_name),
    substanceNames: asArray(ofda.substance_name),
    manufacturerNames: asArray(ofda.manufacturer_name),
    productNdcs: asArray(ofda.product_ndc),
    routes: asArray(ofda.route),
    dosageForms: asArray(ofda.dosage_form),
    applicationNumbers: asArray(ofda.application_number),
    productType: first(ofda.product_type),
    indications: first(result.indications_and_usage),
    warnings: first(result.warnings),
    boxedWarning: first(result.boxed_warning),
    dosageAndAdministration: first(result.dosage_and_administration),
    adverseReactions: first(result.adverse_reactions),
    contraindications: first(result.contraindications),
    drugInteractions: first(result.drug_interactions),
    description: first(result.description),
  };
}

function labelSearchQuery(query: string): string {
  const trimmed = query.trim();
  const escaped = escapeLucene(trimmed);
  const quoted = `"${escaped}"`;
  const prefix = `${escaped}*`;
  const names = [
    `openfda.brand_name:${quoted}`,
    `openfda.generic_name:${quoted}`,
    `openfda.substance_name:${quoted}`,
    `openfda.brand_name:${prefix}`,
    `openfda.generic_name:${prefix}`,
  ];
  if (looksLikeNdc(trimmed)) {
    for (const variant of ndcQueryVariants(trimmed)) {
      const ndcQuoted = `"${escapeLucene(variant)}"`;
      names.push(`openfda.product_ndc:${ndcQuoted}`);
      names.push(`openfda.package_ndc:${ndcQuoted}`);
    }
  }
  const human =
    'openfda.product_type:"HUMAN PRESCRIPTION DRUG" OR openfda.product_type:"HUMAN OTC DRUG"';
  return `(${names.join(" OR ")}) AND (${human})`;
}

export function labelToHit(drug: DrugRecord): SearchHit {
  return {
    id: drug.id,
    brandNames: drug.brandNames,
    genericNames: drug.genericNames,
    manufacturerNames: drug.manufacturerNames,
    productNdcs: drug.productNdcs,
    indicationsPreview: preview(drug.indications),
    source: "openfda",
    isSample: false,
  };
}

export async function searchOpenFda(query: string): Promise<SearchHit[]> {
  const q = query.trim();
  if (!q) return [];
  const results = await openFdaGet<OpenFdaLabel>("/drug/label.json", {
    search: labelSearchQuery(q),
    limit: "10",
  });
  return results.map((row) => labelToHit(mapLabel(row)));
}

export async function autocompleteOpenFda(query: string): Promise<AutocompleteSuggestion[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const results = await openFdaGet<OpenFdaLabel>("/drug/label.json", {
    search: labelSearchQuery(q),
    limit: "8",
  });
  return results.map((row) => {
    const drug = mapLabel(row);
    return {
      id: drug.id,
      label: drug.brandNames[0]
        ? `${drug.brandNames[0]}${drug.genericNames[0] ? ` (${drug.genericNames[0]})` : ""}`
        : drug.genericNames[0] || drug.id,
      subtitle: drug.manufacturerNames[0],
      source: "openfda" as const,
      isSample: false,
    };
  });
}

export async function getOpenFdaLabel(id: string): Promise<DrugRecord | null> {
  const setId = id.startsWith("fda-") ? id.slice(4) : id;
  const bySetId = await openFdaGet<OpenFdaLabel>("/drug/label.json", {
    search: `set_id:"${escapeLucene(setId)}"`,
    limit: "1",
  });
  if (bySetId[0]) return mapLabel(bySetId[0]);
  const bySearch = await searchOpenFda(setId);
  if (!bySearch[0]) return null;
  const fallback = await openFdaGet<OpenFdaLabel>("/drug/label.json", {
    search: `set_id:"${escapeLucene(bySearch[0].id.replace(/^fda-/, ""))}"`,
    limit: "1",
  });
  return fallback[0] ? mapLabel(fallback[0]) : null;
}

function relatedQuery(drug: DrugRecord): string | null {
  const generic = drug.genericNames[0];
  const brand = drug.brandNames[0];
  if (generic) return `"${escapeLucene(generic.split(",")[0].trim())}"`;
  if (brand) return `"${escapeLucene(brand)}"`;
  return null;
}

export async function getOpenFdaRelated(drug: DrugRecord): Promise<{
  shortages: ShortageRecord[];
  recalls: RecallRecord[];
  ndcProducts: NdcProduct[];
  approvals: ApprovalRecord[];
}> {
  const q = relatedQuery(drug);
  if (!q) {
    return { shortages: [], recalls: [], ndcProducts: [], approvals: [] };
  }

  const [shortagesRaw, recallsRaw, ndcRaw, approvalsRaw] = await Promise.allSettled([
    openFdaGet<Record<string, unknown>>("/drug/shortages.json", {
      search: `generic_name:${q} OR proprietary_name:${q}`,
      limit: "5",
    }),
    openFdaGet<Record<string, unknown>>("/drug/enforcement.json", {
      search: `openfda.generic_name:${q} OR openfda.brand_name:${q}`,
      limit: "5",
    }),
    openFdaGet<Record<string, unknown>>("/drug/ndc.json", {
      search: `generic_name:${q} OR brand_name:${q}`,
      limit: "8",
    }),
    openFdaGet<Record<string, unknown>>("/drug/drugsfda.json", {
      search: `openfda.generic_name:${q} OR openfda.brand_name:${q}`,
      limit: "5",
    }),
  ]);

  const shortages: ShortageRecord[] =
    shortagesRaw.status === "fulfilled"
      ? shortagesRaw.value.map((row, index) => ({
          id: String(row.shortage_id ?? row.update_type ?? `shortage-${index}`),
          genericName: first(row.generic_name),
          brandName: first(row.proprietary_name) || first(row.brand_name),
          status: first(row.status) || first(row.shortage_status),
          shortageReason: first(row.shortage_reason) || first(row.therapeutic_category),
          relatedInfo: first(row.related_info),
          updateDate: first(row.update_date) || first(row.initial_posting_date),
        }))
      : [];

  const recalls: RecallRecord[] =
    recallsRaw.status === "fulfilled"
      ? recallsRaw.value.map((row, index) => ({
          id: String(row.recall_number ?? `recall-${index}`),
          recallNumber: first(row.recall_number),
          status: first(row.status),
          classification: first(row.classification),
          productDescription: first(row.product_description),
          reasonForRecall: first(row.reason_for_recall),
          recallingFirm: first(row.recalling_firm),
          reportDate: first(row.report_date) || first(row.recall_initiation_date),
        }))
      : [];

  const ndcProducts: NdcProduct[] =
    ndcRaw.status === "fulfilled"
      ? ndcRaw.value.flatMap((row) => {
          const packaging = Array.isArray(row.packaging) ? row.packaging : [];
          const packageNdcs = packaging
            .map((item) => first((item as Record<string, unknown>).package_ndc))
            .filter((value): value is string => Boolean(value));
          const ndcs =
            packageNdcs.length > 0
              ? packageNdcs
              : [first(row.product_ndc) || first(row.ndc)].filter(
                  (value): value is string => Boolean(value),
                );
          return ndcs.map((ndc) => ({
            ndc,
            proprietaryName: first(row.brand_name) || first(row.proprietary_name),
            genericName: first(row.generic_name),
            dosageForm: first(row.dosage_form),
            route: first(asArray(row.route)),
            labelerName: first(row.labeler_name),
          }));
        })
      : [];

  const approvals: ApprovalRecord[] =
    approvalsRaw.status === "fulfilled"
      ? approvalsRaw.value.map((row) => {
          const products = Array.isArray(row.products) ? row.products : [];
          const firstProduct = (products[0] ?? {}) as Record<string, unknown>;
          const ingredients = asArray(firstProduct.active_ingredients).join(", ");
          return {
            applicationNumber: first(row.application_number),
            sponsorName: first(row.sponsor_name),
            brandName: first(firstProduct.brand_name),
            activeIngredients: ingredients || first(row.openfda && (row.openfda as { substance_name?: string[] }).substance_name),
          };
        })
      : [];

  return { shortages, recalls, ndcProducts, approvals };
}

export async function getOpenFdaDetail(id: string): Promise<DrugDetail | null> {
  const drug = await getOpenFdaLabel(id);
  if (!drug) return null;
  const related = await getOpenFdaRelated(drug);
  return {
    ...drug,
    ...related,
    source: "openfda",
    isSample: false,
  };
}

export function buildLabelText(drug: Pick<DrugRecord, "brandNames" | "genericNames" | "indications" | "warnings" | "boxedWarning" | "dosageAndAdministration" | "adverseReactions" | "contraindications">): string {
  return [
    `Brand: ${drug.brandNames.join(", ") || "n/a"}`,
    `Generic: ${drug.genericNames.join(", ") || "n/a"}`,
    drug.boxedWarning ? `Boxed warning: ${drug.boxedWarning}` : "",
    drug.indications ? `Indications: ${drug.indications}` : "",
    drug.dosageAndAdministration ? `Dosage: ${drug.dosageAndAdministration}` : "",
    drug.warnings ? `Warnings: ${drug.warnings}` : "",
    drug.contraindications ? `Contraindications: ${drug.contraindications}` : "",
    drug.adverseReactions ? `Adverse reactions: ${drug.adverseReactions}` : "",
  ]
    .filter(Boolean)
    .join("\n")
    .slice(0, 12000);
}
