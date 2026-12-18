import Typesense from "typesense";
import { getTypesenseConfig, isTypesenseConfigured } from "@/lib/env";
import { asArray, displayName, first, preview } from "@/lib/text";
import type { AutocompleteSuggestion, DrugRecord, SearchHit } from "@/lib/types";

export const TYPESENSE_COLLECTION_SCHEMA = {
  name: "drugs",
  fields: [
    { name: "id", type: "string" },
    { name: "set_id", type: "string", optional: true },
    { name: "brand_name", type: "string[]", optional: true, facet: true },
    { name: "generic_name", type: "string[]", optional: true, facet: true },
    { name: "substance_name", type: "string[]", optional: true },
    { name: "manufacturer", type: "string[]", optional: true, facet: true },
    { name: "product_ndc", type: "string[]", optional: true },
    { name: "route", type: "string[]", optional: true, facet: true },
    { name: "dosage_form", type: "string[]", optional: true, facet: true },
    { name: "application_number", type: "string[]", optional: true },
    { name: "product_type", type: "string", optional: true, facet: true },
    { name: "indications", type: "string", optional: true },
    { name: "warnings", type: "string", optional: true },
    { name: "boxed_warning", type: "string", optional: true },
  ],
} as const;

export function getTypesenseClient() {
  const config = getTypesenseConfig();
  if (!config) return null;
  return new Typesense.Client({
    nodes: [
      {
        host: config.host,
        port: config.port,
        protocol: config.protocol,
      },
    ],
    apiKey: config.apiKey,
    connectionTimeoutSeconds: 4,
  });
}

export function drugToTypesenseDocument(drug: DrugRecord) {
  return {
    id: drug.id,
    set_id: drug.setId,
    brand_name: drug.brandNames,
    generic_name: drug.genericNames,
    substance_name: drug.substanceNames,
    manufacturer: drug.manufacturerNames,
    product_ndc: drug.productNdcs,
    route: drug.routes,
    dosage_form: drug.dosageForms,
    application_number: drug.applicationNumbers,
    product_type: drug.productType,
    indications: drug.indications,
    warnings: drug.warnings,
    boxed_warning: drug.boxedWarning,
  };
}

function documentToHit(document: Record<string, unknown>): SearchHit {
  const brandNames = asArray(document.brand_name);
  const genericNames = asArray(document.generic_name);
  return {
    id: String(document.id),
    brandNames,
    genericNames,
    manufacturerNames: asArray(document.manufacturer),
    productNdcs: asArray(document.product_ndc),
    indicationsPreview: preview(first(document.indications)),
    source: "typesense",
    isSample: false,
  };
}

export async function searchTypesense(query: string): Promise<SearchHit[]> {
  if (!isTypesenseConfigured()) return [];
  const client = getTypesenseClient();
  const config = getTypesenseConfig();
  if (!client || !config) return [];
  const result = await client.collections(config.collection).documents().search({
    q: query || "*",
    query_by: "brand_name,generic_name,substance_name,manufacturer,indications,product_ndc",
    prefix: true,
    per_page: 10,
    num_typos: 1,
  });
  return (result.hits ?? []).map((hit) => documentToHit((hit.document ?? {}) as Record<string, unknown>));
}

export async function autocompleteTypesense(query: string): Promise<AutocompleteSuggestion[]> {
  const hits = await searchTypesense(query);
  return hits.slice(0, 8).map((hit) => ({
    id: hit.id,
    label: displayName(hit.brandNames, hit.genericNames),
    subtitle: hit.manufacturerNames[0],
    source: "typesense",
    isSample: false,
  }));
}

export async function getTypesenseDocument(id: string): Promise<DrugRecord | null> {
  const client = getTypesenseClient();
  const config = getTypesenseConfig();
  if (!client || !config) return null;
  try {
    const document = (await client
      .collections(config.collection)
      .documents(id)
      .retrieve()) as Record<string, unknown>;
    return {
      id: String(document.id),
      setId: first(document.set_id),
      brandNames: asArray(document.brand_name),
      genericNames: asArray(document.generic_name),
      substanceNames: asArray(document.substance_name),
      manufacturerNames: asArray(document.manufacturer),
      productNdcs: asArray(document.product_ndc),
      routes: asArray(document.route),
      dosageForms: asArray(document.dosage_form),
      applicationNumbers: asArray(document.application_number),
      productType: first(document.product_type),
      indications: first(document.indications),
      warnings: first(document.warnings),
      boxedWarning: first(document.boxed_warning),
    };
  } catch {
    return null;
  }
}
