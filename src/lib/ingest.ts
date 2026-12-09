import { asArray, first } from "@/lib/text";
import type { DrugRecord, RecallRecord, ShortageRecord } from "@/lib/types";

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
];
