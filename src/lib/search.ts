import {
  autocompleteOpenFda,
  getOpenFdaDetail,
  searchOpenFda,
} from "@/lib/openfda";
import {
  featuredSampleResponse,
  sampleAutocomplete,
  sampleDetail,
  sampleHits,
  SAMPLE_NOTICE,
} from "@/lib/sample-data";
import {
  featuredSnapshotResponse,
  getFdaSnapshot,
  snapshotAutocomplete,
  snapshotDetail,
  snapshotHits,
} from "@/lib/snapshot";
import {
  autocompleteSupabase,
  getSupabaseDetail,
  searchSupabase,
} from "@/lib/supabase/data";
import {
  autocompleteTypesense,
  getTypesenseDocument,
  searchTypesense,
} from "@/lib/typesense";
import {
  isSupabaseConfigured,
  isTypesenseConfigured,
} from "@/lib/env";
import { interpretSearchQuery } from "@/lib/groq";
import { interpretationNotice, interpretQueryLocal, searchTermsFor } from "@/lib/query-intent";
import { unique } from "@/lib/text";
import type {
  AutocompleteResponse,
  AutocompleteSuggestion,
  DrugDetail,
  QueryInterpretation,
  SearchHit,
  SearchResponse,
} from "@/lib/types";

async function trySource<T>(label: string, run: () => Promise<T>): Promise<{ ok: true; value: T } | { ok: false; error: string }> {
  try {
    return { ok: true, value: await run() };
  } catch (error) {
    const message = error instanceof Error ? error.message : `Unknown ${label} error`;
    return { ok: false, error: message };
  }
}

export function mergeHits(groups: SearchHit[][]): SearchHit[] {
  const map = new Map<string, SearchHit>();
  for (const group of groups) {
    for (const hit of group) {
      if (!map.has(hit.id)) map.set(hit.id, hit);
    }
  }
  return [...map.values()];
}

async function searchTermsUntilHits(
  terms: string[],
  search: (term: string) => Promise<SearchHit[]>,
): Promise<SearchHit[]> {
  for (const term of unique(terms).slice(0, 3)) {
    const hits = await search(term).catch(() => []);
    if (hits.length > 0) return hits;
  }
  return [];
}

function withInterpretation(
  result: SearchResponse,
  interpretation: QueryInterpretation,
): SearchResponse {
  const extra = interpretationNotice(interpretation);
  return {
    ...result,
    interpretation,
    notice: [extra, result.notice].filter(Boolean).join(" ") || undefined,
  };
}

export async function searchDrugs(query: string): Promise<SearchResponse> {
  const q = query.trim();
  if (!q) {
    const snapshot = await getFdaSnapshot();
    return featuredSnapshotResponse(snapshot) ?? featuredSampleResponse();
  }

  const interpretation = await interpretSearchQuery(q);
  const terms = searchTermsFor(interpretation);
  const notices: string[] = [];

  if (isTypesenseConfigured()) {
    const hits = await searchTermsUntilHits(terms, searchTypesense);
    if (hits.length > 0) {
      return withInterpretation(
        { query: q, hits, source: "typesense", isSample: false },
        interpretation,
      );
    }
    notices.push("Typesense returned no hits.");
  }

  if (isSupabaseConfigured()) {
    const hits = await searchTermsUntilHits(terms, searchSupabase);
    if (hits.length > 0) {
      return withInterpretation(
        { query: q, hits, source: "supabase", isSample: false, notice: notices[0] },
        interpretation,
      );
    }
    notices.push("Supabase returned no hits.");
  }

  const live = await trySource("openFDA", () => searchTermsUntilHits(terms, searchOpenFda));
  if (live.ok && live.value.length > 0) {
    return withInterpretation(
      { query: q, hits: live.value, source: "openfda", isSample: false, notice: notices[0] },
      interpretation,
    );
  }
  if (!live.ok) notices.push(`openFDA unavailable: ${live.error}`);

  const snapshot = await getFdaSnapshot();
  const snapshotHitsForQuery = mergeHits(terms.map((term) => snapshotHits(snapshot, term)));
  if (snapshotHitsForQuery.length > 0) {
    return withInterpretation(
      {
        query: q,
        hits: snapshotHitsForQuery,
        source: "snapshot",
        isSample: false,
        notice: notices[0],
      },
      interpretation,
    );
  }

  const sample: SearchHit[] = mergeHits(terms.map((term) => sampleHits(term)));
  return withInterpretation(
    {
      query: q,
      hits: sample,
      source: "sample",
      isSample: true,
      notice: [SAMPLE_NOTICE, ...notices].join(" "),
    },
    interpretation,
  );
}

export async function autocompleteDrugs(query: string): Promise<AutocompleteResponse> {
  const q = query.trim();
  if (q.length < 1) {
    return {
      query: q,
      suggestions: sampleAutocomplete(""),
      source: "sample",
      isSample: true,
    };
  }

  // Local synonyms only — Groq would add latency to every keystroke.
  const interpretation = interpretQueryLocal(q);
  const terms = searchTermsFor(interpretation);

  const snapshot = await getFdaSnapshot();
  const snapshotSuggestions = uniqueById(
    terms.flatMap((term) => snapshotAutocomplete(snapshot, term)),
  ).slice(0, 8);
  if (interpretation.source === "local" && snapshotSuggestions.length > 0) {
    return {
      query: q,
      suggestions: snapshotSuggestions,
      source: "snapshot",
      isSample: false,
      interpretation,
      notice: interpretationNotice(interpretation),
    };
  }

  if (isTypesenseConfigured()) {
    const result = await trySource("Typesense", () => autocompleteTypesense(q));
    if (result.ok && result.value.length > 0) {
      return { query: q, suggestions: result.value, source: "typesense", isSample: false, interpretation };
    }
  }

  if (isSupabaseConfigured()) {
    const result = await trySource("Supabase", () => autocompleteSupabase(q));
    if (result.ok && result.value.length > 0) {
      return { query: q, suggestions: result.value, source: "supabase", isSample: false, interpretation };
    }
  }

  const live = await trySource("openFDA", () => autocompleteOpenFda(q));
  if (live.ok && live.value.length > 0) {
    return { query: q, suggestions: live.value, source: "openfda", isSample: false, interpretation };
  }

  if (snapshotSuggestions.length > 0) {
    return {
      query: q,
      suggestions: snapshotSuggestions,
      source: "snapshot",
      isSample: false,
      interpretation,
    };
  }

  const suggestions: AutocompleteSuggestion[] = uniqueById(
    terms.flatMap((term) => sampleAutocomplete(term)),
  ).slice(0, 8);
  return {
    query: q,
    suggestions,
    source: "sample",
    isSample: true,
    notice: SAMPLE_NOTICE,
    interpretation,
  };
}

function uniqueById(items: AutocompleteSuggestion[]): AutocompleteSuggestion[] {
  const seen = new Set<string>();
  const result: AutocompleteSuggestion[] = [];
  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    result.push(item);
  }
  return result;
}

export async function getDrugDetail(id: string): Promise<DrugDetail | null> {
  const sample = sampleDetail(id);
  if (sample) return sample;

  if (isTypesenseConfigured()) {
    const typed = await trySource("Typesense", () => getTypesenseDocument(id));
    if (typed.ok && typed.value) {
      const related = await getOpenFdaDetail(typed.value.id).catch(() => null);
      return {
        ...typed.value,
        shortages: related?.shortages ?? [],
        recalls: related?.recalls ?? [],
        ndcProducts: related?.ndcProducts ?? [],
        approvals: related?.approvals ?? [],
        source: "typesense",
        isSample: false,
      };
    }
  }

  if (isSupabaseConfigured()) {
    const row = await trySource("Supabase", () => getSupabaseDetail(id));
    if (row.ok && row.value) return row.value;
  }

  if (id.startsWith("fda-") || id.length > 8) {
    const live = await trySource("openFDA", () => getOpenFdaDetail(id));
    if (live.ok && live.value) return live.value;
  }

  const snapshot = await getFdaSnapshot();
  const fromSnapshot = snapshotDetail(snapshot, id);
  if (fromSnapshot) return fromSnapshot;

  return null;
}
