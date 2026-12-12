import { SAMPLE_DRUGS, SAMPLE_NOTICE } from "@/data/sample";
import { ndcSearchKeys } from "@/lib/ndc";
import { displayName, matchesQuery, prefixMatch, preview } from "@/lib/text";
import type {
  AutocompleteSuggestion,
  DrugDetail,
  SearchHit,
  SearchResponse,
} from "@/lib/types";

export { SAMPLE_DRUGS, SAMPLE_NOTICE };

export function sampleHits(query: string): SearchHit[] {
  return SAMPLE_DRUGS.filter((drug) =>
    matchesQuery(
      [
        drug.brandNames,
        drug.genericNames,
        drug.substanceNames,
        drug.manufacturerNames,
        drug.productNdcs,
        drug.ndcProducts.map((item) => item.ndc),
        drug.productNdcs.flatMap(ndcSearchKeys),
        drug.ndcProducts.flatMap((item) => ndcSearchKeys(item.ndc)),
      ],
      query,
    ),
  ).map((drug) => ({
    id: drug.id,
    brandNames: drug.brandNames,
    genericNames: drug.genericNames,
    manufacturerNames: drug.manufacturerNames,
    productNdcs: drug.productNdcs,
    indicationsPreview: preview(drug.indications),
    source: "sample",
    isSample: true,
  }));
}

export function sampleAutocomplete(query: string): AutocompleteSuggestion[] {
  const q = query.trim();
  if (!q) {
    return SAMPLE_DRUGS.slice(0, 6).map((drug) => ({
      id: drug.id,
      label: displayName(drug.brandNames, drug.genericNames),
      subtitle: drug.manufacturerNames[0],
      source: "sample",
      isSample: true,
    }));
  }
  const suggestions: AutocompleteSuggestion[] = [];
  for (const drug of SAMPLE_DRUGS) {
    const names = [...drug.brandNames, ...drug.genericNames];
    const matched = names.find((name) => prefixMatch(name, q) || matchesQuery([name], q));
    if (!matched) continue;
    suggestions.push({
      id: drug.id,
      label: displayName(drug.brandNames, drug.genericNames),
      subtitle: drug.manufacturerNames[0],
      source: "sample",
      isSample: true,
    });
  }
  return suggestions.slice(0, 8);
}

export function sampleDetail(id: string): DrugDetail | null {
  const drug = SAMPLE_DRUGS.find((item) => item.id === id || item.setId === id);
  if (!drug) return null;
  return {
    ...drug,
    source: "sample",
    isSample: true,
    notice: "This record is labeled sample data for local development.",
  };
}

export function sampleSummary(id: string, fallbackLabel?: string): string {
  const drug = SAMPLE_DRUGS.find((item) => item.id === id);
  if (drug) return drug.summary;
  const name = fallbackLabel || "This drug";
  return `Sample summary (Groq is not configured): ${name} is shown from FDA public labeling. Open the label sections on this page for indications, warnings, and dosing. This is not medical advice.`;
}

export function featuredSampleResponse(): SearchResponse {
  return {
    query: "",
    hits: sampleHits("").slice(0, 8),
    source: "sample",
    isSample: true,
    notice: "Featured sample drugs. Search still works without Typesense, Supabase, or Groq.",
  };
}
