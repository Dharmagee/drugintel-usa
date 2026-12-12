import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  getSupabaseAnonKey,
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
  isSupabaseConfigured,
  isSupabaseServiceConfigured,
} from "@/lib/env";
import { asArray, displayName, preview } from "@/lib/text";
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

type DrugRow = {
  id: string;
  set_id?: string | null;
  brand_names?: string[] | null;
  generic_names?: string[] | null;
  substance_names?: string[] | null;
  manufacturer_names?: string[] | null;
  product_ndcs?: string[] | null;
  routes?: string[] | null;
  dosage_forms?: string[] | null;
  application_numbers?: string[] | null;
  product_type?: string | null;
  labels?: LabelRow[] | LabelRow | null;
  shortages?: ShortageRow[] | null;
  recalls?: RecallRow[] | null;
};

type LabelRow = {
  indications_and_usage?: string | null;
  warnings?: string | null;
  boxed_warning?: string | null;
  dosage_and_administration?: string | null;
  adverse_reactions?: string | null;
  contraindications?: string | null;
  drug_interactions?: string | null;
  description?: string | null;
};

type ShortageRow = {
  id: string;
  generic_name?: string | null;
  brand_name?: string | null;
  status?: string | null;
  shortage_reason?: string | null;
  related_info?: string | null;
  update_date?: string | null;
};

type RecallRow = {
  id: string;
  recall_number?: string | null;
  status?: string | null;
  classification?: string | null;
  product_description?: string | null;
  reason_for_recall?: string | null;
  recalling_firm?: string | null;
  report_date?: string | null;
};

export function getSupabaseAnonClient(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getSupabaseServiceClient(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const key = getSupabaseServiceRoleKey();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function rowToDrug(row: DrugRow): DrugRecord {
  const label = Array.isArray(row.labels) ? row.labels[0] : row.labels;
  return {
    id: row.id,
    setId: row.set_id ?? undefined,
    brandNames: asArray(row.brand_names),
    genericNames: asArray(row.generic_names),
    substanceNames: asArray(row.substance_names),
    manufacturerNames: asArray(row.manufacturer_names),
    productNdcs: asArray(row.product_ndcs),
    routes: asArray(row.routes),
    dosageForms: asArray(row.dosage_forms),
    applicationNumbers: asArray(row.application_numbers),
    productType: row.product_type ?? undefined,
    indications: label?.indications_and_usage ?? undefined,
    warnings: label?.warnings ?? undefined,
    boxedWarning: label?.boxed_warning ?? undefined,
    dosageAndAdministration: label?.dosage_and_administration ?? undefined,
    adverseReactions: label?.adverse_reactions ?? undefined,
    contraindications: label?.contraindications ?? undefined,
    drugInteractions: label?.drug_interactions ?? undefined,
    description: label?.description ?? undefined,
  };
}

function toHit(drug: DrugRecord): SearchHit {
  return {
    id: drug.id,
    brandNames: drug.brandNames,
    genericNames: drug.genericNames,
    manufacturerNames: drug.manufacturerNames,
    productNdcs: drug.productNdcs,
    indicationsPreview: preview(drug.indications),
    source: "supabase",
    isSample: false,
  };
}

export async function searchSupabase(query: string): Promise<SearchHit[]> {
  if (!isSupabaseConfigured()) return [];
  const client = getSupabaseAnonClient();
  if (!client) return [];
  const q = query.trim();
  let request = client.from("drugs").select("*, labels(*)").limit(10);
  if (q) {
    request = request.textSearch("search_tsv", q, { type: "websearch" });
  }
  const { data, error } = await request;
  if (error || !data) {
    if (q) {
      const fallback = await client
        .from("drugs")
        .select("*, labels(*)")
        .or(`brand_names.cs.{${q}},generic_names.cs.{${q}}`)
        .limit(10);
      if (fallback.error || !fallback.data) return [];
      return (fallback.data as DrugRow[]).map((row) => toHit(rowToDrug(row)));
    }
    return [];
  }
  return (data as DrugRow[]).map((row) => toHit(rowToDrug(row)));
}

export async function autocompleteSupabase(query: string): Promise<AutocompleteSuggestion[]> {
  const hits = await searchSupabase(query);
  return hits.slice(0, 8).map((hit) => ({
    id: hit.id,
    label: displayName(hit.brandNames, hit.genericNames),
    subtitle: hit.manufacturerNames[0],
    source: "supabase",
    isSample: false,
  }));
}

export async function getSupabaseDetail(id: string): Promise<DrugDetail | null> {
  if (!isSupabaseConfigured()) return null;
  const client = getSupabaseAnonClient();
  if (!client) return null;
  const { data, error } = await client
    .from("drugs")
    .select("*, labels(*), shortages(*), recalls(*)")
    .or(`id.eq.${id},set_id.eq.${id}`)
    .maybeSingle();
  if (error || !data) return null;
  const row = data as DrugRow;
  const drug = rowToDrug(row);
  const shortages: ShortageRecord[] = (row.shortages ?? []).map((item) => ({
    id: item.id,
    genericName: item.generic_name ?? undefined,
    brandName: item.brand_name ?? undefined,
    status: item.status ?? undefined,
    shortageReason: item.shortage_reason ?? undefined,
    relatedInfo: item.related_info ?? undefined,
    updateDate: item.update_date ?? undefined,
  }));
  const recalls: RecallRecord[] = (row.recalls ?? []).map((item) => ({
    id: item.id,
    recallNumber: item.recall_number ?? undefined,
    status: item.status ?? undefined,
    classification: item.classification ?? undefined,
    productDescription: item.product_description ?? undefined,
    reasonForRecall: item.reason_for_recall ?? undefined,
    recallingFirm: item.recalling_firm ?? undefined,
    reportDate: item.report_date ?? undefined,
  }));
  const ndcProducts: NdcProduct[] = drug.productNdcs.map((ndc) => ({
    ndc,
    proprietaryName: drug.brandNames[0],
    genericName: drug.genericNames[0],
    dosageForm: drug.dosageForms[0],
    route: drug.routes[0],
    labelerName: drug.manufacturerNames[0],
  }));
  const approvals: ApprovalRecord[] = drug.applicationNumbers.map((applicationNumber) => ({
    applicationNumber,
    sponsorName: drug.manufacturerNames[0],
    brandName: drug.brandNames[0],
    activeIngredients: drug.substanceNames.join(", "),
  }));
  return {
    ...drug,
    shortages,
    recalls,
    ndcProducts,
    approvals,
    source: "supabase",
    isSample: false,
  };
}

export { isSupabaseServiceConfigured };
