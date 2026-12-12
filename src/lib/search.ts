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
import type {
  AutocompleteResponse,
  AutocompleteSuggestion,
  DrugDetail,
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

export async function searchDrugs(query: string): Promise<SearchResponse> {
  const q = query.trim();
  if (!q) {
    const snapshot = await getFdaSnapshot();
    return featuredSnapshotResponse(snapshot) ?? featuredSampleResponse();
  }

  const notices: string[] = [];

  if (isTypesenseConfigured()) {
    const result = await trySource("Typesense", () => searchTypesense(q));
    if (result.ok && result.value.length > 0) {
      return { query: q, hits: result.value, source: "typesense", isSample: false };
    }
    notices.push(result.ok ? "Typesense returned no hits." : `Typesense unavailable: ${result.error}`);
  }

  if (isSupabaseConfigured()) {
    const result = await trySource("Supabase", () => searchSupabase(q));
    if (result.ok && result.value.length > 0) {
      return {
        query: q,
        hits: result.value,
        source: "supabase",
        isSample: false,
        notice: notices[0],
      };
    }
    notices.push(result.ok ? "Supabase returned no hits." : `Supabase unavailable: ${result.error}`);
  }

  const live = await trySource("openFDA", () => searchOpenFda(q));
  if (live.ok && live.value.length > 0) {
    return {
      query: q,
      hits: live.value,
      source: "openfda",
      isSample: false,
      notice: notices[0],
    };
  }
  if (!live.ok) notices.push(`openFDA unavailable: ${live.error}`);

  const snapshot = await getFdaSnapshot();
  const snapshotHitsForQuery = snapshotHits(snapshot, q);
  if (snapshotHitsForQuery.length > 0) {
    return {
      query: q,
      hits: snapshotHitsForQuery,
      source: "snapshot",
      isSample: false,
      notice: notices[0],
    };
  }

  const sample: SearchHit[] = sampleHits(q);
  return {
    query: q,
    hits: sample,
    source: "sample",
    isSample: true,
    notice: [SAMPLE_NOTICE, ...notices].join(" "),
  };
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

  if (isTypesenseConfigured()) {
    const result = await trySource("Typesense", () => autocompleteTypesense(q));
    if (result.ok && result.value.length > 0) {
      return { query: q, suggestions: result.value, source: "typesense", isSample: false };
    }
  }

  if (isSupabaseConfigured()) {
    const result = await trySource("Supabase", () => autocompleteSupabase(q));
    if (result.ok && result.value.length > 0) {
      return { query: q, suggestions: result.value, source: "supabase", isSample: false };
    }
  }

  const live = await trySource("openFDA", () => autocompleteOpenFda(q));
  if (live.ok && live.value.length > 0) {
    return { query: q, suggestions: live.value, source: "openfda", isSample: false };
  }

  const snapshot = await getFdaSnapshot();
  const snapshotSuggestions = snapshotAutocomplete(snapshot, q);
  if (snapshotSuggestions.length > 0) {
    return { query: q, suggestions: snapshotSuggestions, source: "snapshot", isSample: false };
  }

  const suggestions: AutocompleteSuggestion[] = sampleAutocomplete(q);
  return {
    query: q,
    suggestions,
    source: "sample",
    isSample: true,
    notice: SAMPLE_NOTICE,
  };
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
