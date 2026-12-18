import { asArray, first } from "@/lib/text";
import type {
  ApprovalRecord,
  DrugRecord,
  FdaSnapshot,
  NdcProduct,
  RecallRecord,
  ShortageRecord,
  SnapshotDrug,
} from "@/lib/types";

export const SNAPSHOT_VERSION = 1 as const;
export const SNAPSHOT_RELATIVE_PATH = "src/data/fda-snapshot.json";
const FIELD_MAX = 4000;

export type TransformedLabel = {
  drug: DrugRecord;
  label: {
    set_id?: string;
    indications_and_usage?: string;
    warnings?: string;
    boxed_warning?: string;
    dosage_and_administration?: string;
    adverse_reactions?: string;
    contraindications?: string;
    drug_interactions?: string;
    description?: string;
    effective_time?: string;
    raw: Record<string, unknown>;
  };
};

export function transformOpenFdaLabel(result: Record<string, unknown>): TransformedLabel {
  const ofda = (result.openfda ?? {}) as Record<string, unknown>;
  const setId = first(result.set_id) || first(result.id) || "unknown";
  const drug: DrugRecord = {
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
  return {
    drug,
    label: {
      set_id: setId,
      indications_and_usage: drug.indications,
      warnings: drug.warnings,
      boxed_warning: drug.boxedWarning,
      dosage_and_administration: drug.dosageAndAdministration,
      adverse_reactions: drug.adverseReactions,
      contraindications: drug.contraindications,
      drug_interactions: drug.drugInteractions,
      description: drug.description,
      effective_time: first(result.effective_time),
      raw: result,
    },
  };
}

export function transformShortage(row: Record<string, unknown>, index: number): ShortageRecord {
  return {
    id: String(row.shortage_id ?? row.update_type ?? `shortage-${index}`),
    genericName: first(row.generic_name),
    brandName: first(row.proprietary_name) || first(row.brand_name),
    status: first(row.status) || first(row.shortage_status),
    shortageReason: first(row.shortage_reason),
    relatedInfo: first(row.related_info),
    updateDate: first(row.update_date) || first(row.initial_posting_date),
  };
}

export function transformRecall(row: Record<string, unknown>, index: number): RecallRecord {
  return {
    id: String(first(row.recall_number) ?? `recall-${index}`),
    recallNumber: first(row.recall_number),
    status: first(row.status),
    classification: first(row.classification),
    productDescription: first(row.product_description),
    reasonForRecall: first(row.reason_for_recall),
    recallingFirm: first(row.recalling_firm),
    reportDate: first(row.report_date) || first(row.recall_initiation_date),
  };
}

export const INGEST_SEED_QUERIES = [
  "atorvastatin",
  "metformin",
  "lisinopril",
  "amoxicillin",
  "semaglutide",
  "acetaminophen",
  "ibuprofen",
  "omeprazole",
  "losartan",
  "sertraline",
  "levothyroxine",
  "albuterol",
];

function uniqueBy<T>(rows: T[], key: (row: T) => string | undefined): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const row of rows) {
    const id = key(row);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    result.push(row);
  }
  return result;
}

function truncateField(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const compact = value.replace(/\s+/g, " ").trim();
  if (compact.length <= FIELD_MAX) return compact;
  return `${compact.slice(0, FIELD_MAX).trimEnd()}…`;
}

export function truncateDrugFields(drug: DrugRecord): DrugRecord {
  return {
    ...drug,
    indications: truncateField(drug.indications),
    warnings: truncateField(drug.warnings),
    boxedWarning: truncateField(drug.boxedWarning),
    dosageAndAdministration: truncateField(drug.dosageAndAdministration),
    adverseReactions: truncateField(drug.adverseReactions),
    contraindications: truncateField(drug.contraindications),
    drugInteractions: truncateField(drug.drugInteractions),
    description: truncateField(drug.description),
  };
}

function nameTokens(values: Array<string | undefined>): string[] {
  const tokens = new Set<string>();
  for (const value of values) {
    if (!value) continue;
    for (const part of value.toLowerCase().split(/[^a-z0-9]+/)) {
      if (part.length >= 4) tokens.add(part);
    }
  }
  return [...tokens];
}

export function recordsOverlapDrug(
  drug: Pick<DrugRecord, "brandNames" | "genericNames" | "substanceNames">,
  names: Array<string | undefined>,
): boolean {
  const drugTokens = nameTokens([...drug.brandNames, ...drug.genericNames, ...drug.substanceNames]);
  const otherTokens = new Set(nameTokens(names));
  if (drugTokens.length === 0 || otherTokens.size === 0) return false;
  return drugTokens.some((token) => otherTokens.has(token));
}

export function mapNdcRow(row: Record<string, unknown>): NdcProduct[] {
  const packaging = Array.isArray(row.packaging) ? row.packaging : [];
  const packageNdcs = packaging
    .map((item) => first((item as Record<string, unknown>).package_ndc))
    .filter((value): value is string => Boolean(value));
  const ndcs =
    packageNdcs.length > 0
      ? packageNdcs
      : [first(row.product_ndc) || first(row.ndc)].filter((value): value is string => Boolean(value));
  return ndcs.map((ndc) => ({
    ndc,
    proprietaryName: first(row.brand_name) || first(row.proprietary_name),
    genericName: first(row.generic_name),
    dosageForm: first(row.dosage_form),
    route: first(asArray(row.route)),
    labelerName: first(row.labeler_name),
  }));
}

export function mapApprovalRow(row: Record<string, unknown>): ApprovalRecord {
  const products = Array.isArray(row.products) ? row.products : [];
  const firstProduct = (products[0] ?? {}) as Record<string, unknown>;
  const ingredients = asArray(firstProduct.active_ingredients).join(", ");
  const ofda = (row.openfda ?? {}) as { substance_name?: string[] };
  return {
    applicationNumber: first(row.application_number),
    sponsorName: first(row.sponsor_name),
    brandName: first(firstProduct.brand_name),
    activeIngredients: ingredients || first(ofda.substance_name),
  };
}

export function scoreDrugForSeed(
  drug: Pick<DrugRecord, "brandNames" | "genericNames" | "productType">,
  seed: string,
): number {
  const needle = seed.toLowerCase();
  const brands = drug.brandNames.map((name) => name.toLowerCase());
  const generics = drug.genericNames.map((name) => name.toLowerCase());
  let score = 0;
  if (generics.some((name) => name.includes(needle) || needle.includes(name.split(" ")[0] ?? ""))) {
    score += 8;
  }
  if (brands.some((name) => name.includes(needle))) score += 6;
  if (drug.productType?.toUpperCase().includes("PRESCRIPTION")) score += 4;
  if (brands.length > 0) score += 1;
  return score;
}

export function pickFeaturedSnapshotDrugs(snapshot: FdaSnapshot, limit = 8): SnapshotDrug[] {
  const featured: SnapshotDrug[] = [];
  const used = new Set<string>();
  for (const seed of snapshot.seedQueries) {
    const match = snapshot.drugs
      .filter((drug) => !used.has(drug.id) && scoreDrugForSeed(drug, seed) > 0)
      .sort((a, b) => scoreDrugForSeed(b, seed) - scoreDrugForSeed(a, seed))[0];
    if (!match) continue;
    featured.push(match);
    used.add(match.id);
    if (featured.length >= limit) break;
  }
  if (featured.length < limit) {
    for (const drug of snapshot.drugs) {
      if (used.has(drug.id)) continue;
      featured.push(drug);
      used.add(drug.id);
      if (featured.length >= limit) break;
    }
  }
  return featured;
}

export function buildFdaSnapshot(input: {
  ingestedAt?: string;
  seedQueries?: string[];
  drugs: DrugRecord[];
  shortages: ShortageRecord[];
  recalls: RecallRecord[];
  ndcProducts?: NdcProduct[];
  approvals?: ApprovalRecord[];
}): FdaSnapshot {
  const uniqueDrugs = new Map<string, DrugRecord>();
  for (const drug of input.drugs) {
    if (!uniqueDrugs.has(drug.id)) uniqueDrugs.set(drug.id, truncateDrugFields(drug));
  }

  const snapshotDrugs: SnapshotDrug[] = [...uniqueDrugs.values()].map((drug) => ({
    ...drug,
    shortages: uniqueBy(
      input.shortages.filter((row) => recordsOverlapDrug(drug, [row.genericName, row.brandName])),
      (row) => row.id,
    ).slice(0, 5),
    recalls: uniqueBy(
      input.recalls.filter((row) => recordsOverlapDrug(drug, [row.productDescription, row.recallingFirm])),
      (row) => row.id,
    ).slice(0, 5),
    ndcProducts: uniqueBy(
      (input.ndcProducts ?? []).filter((row) =>
        recordsOverlapDrug(drug, [row.proprietaryName, row.genericName, row.ndc]),
      ),
      (row) => row.ndc,
    ).slice(0, 8),
    approvals: (input.approvals ?? [])
      .filter((row) => recordsOverlapDrug(drug, [row.brandName, row.activeIngredients, row.sponsorName]))
      .slice(0, 5),
  }));

  snapshotDrugs.sort((a, b) => a.id.localeCompare(b.id));

  return {
    version: SNAPSHOT_VERSION,
    ingestedAt: input.ingestedAt ?? new Date().toISOString(),
    source: "openFDA",
    seedQueries: input.seedQueries ?? INGEST_SEED_QUERIES,
    drugs: snapshotDrugs,
    shortages: input.shortages.slice(0, 40),
    recalls: input.recalls.slice(0, 40),
  };
}
