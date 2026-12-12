import bundled from "@/data/fda-snapshot.json";
import { pickFeaturedSnapshotDrugs } from "@/lib/ingest";
import { ndcSearchKeys } from "@/lib/ndc";
import { displayName, matchesQuery, prefixMatch, preview } from "@/lib/text";
import type {
  AutocompleteSuggestion,
  DrugDetail,
  FdaSnapshot,
  SearchHit,
  SearchResponse,
  SnapshotDrug,
} from "@/lib/types";

const DEFAULT_SNAPSHOT_URL =
  "https://raw.githubusercontent.com/Dharmagee/drugintel-usa/main/src/data/fda-snapshot.json";
const CACHE_MS = 60 * 60 * 1000;
const FETCH_MS = 2500;

let cache: { at: number; snapshot: FdaSnapshot } | null = null;

function isUsableSnapshot(value: unknown): value is FdaSnapshot {
  if (!value || typeof value !== "object") return false;
  const row = value as FdaSnapshot;
  return row.version === 1 && Array.isArray(row.drugs) && row.drugs.length > 0;
}

export function getBundledFdaSnapshot(): FdaSnapshot {
  return bundled as FdaSnapshot;
}

export async function getFdaSnapshot(): Promise<FdaSnapshot> {
  const now = Date.now();
  if (cache && now - cache.at < CACHE_MS) return cache.snapshot;

  const configured = process.env.FDA_SNAPSHOT_URL?.trim();
  const remote =
    configured || (process.env.NODE_ENV === "production" ? DEFAULT_SNAPSHOT_URL : undefined);
  if (!remote) {
    const snapshot = getBundledFdaSnapshot();
    cache = { at: now, snapshot };
    return snapshot;
  }

  try {
    const response = await fetch(remote, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(FETCH_MS),
      cache: "no-store",
    });
    if (response.ok) {
      const json: unknown = await response.json();
      if (isUsableSnapshot(json)) {
        cache = { at: now, snapshot: json };
        return json;
      }
    }
  } catch {
    // Bundled snapshot still ships with the Worker when GitHub is unreachable.
  }

  const snapshot = getBundledFdaSnapshot();
  cache = { at: now, snapshot };
  return snapshot;
}

export function snapshotHits(snapshot: FdaSnapshot, query: string): SearchHit[] {
  return snapshot.drugs
    .filter((drug) => drugMatches(drug, query))
    .map((drug) => ({
      id: drug.id,
      brandNames: drug.brandNames,
      genericNames: drug.genericNames,
      manufacturerNames: drug.manufacturerNames,
      productNdcs: drug.productNdcs,
      indicationsPreview: preview(drug.indications),
      source: "snapshot",
      isSample: false,
    }));
}

export function snapshotAutocomplete(snapshot: FdaSnapshot, query: string): AutocompleteSuggestion[] {
  const q = query.trim();
  const drugs = q ? snapshot.drugs : snapshot.drugs.slice(0, 6);
  const suggestions: AutocompleteSuggestion[] = [];
  for (const drug of drugs) {
    if (q) {
      const names = [...drug.brandNames, ...drug.genericNames];
      const matched = names.find((name) => prefixMatch(name, q) || matchesQuery([name], q));
      if (!matched && !drugMatches(drug, q)) continue;
    }
    suggestions.push({
      id: drug.id,
      label: displayName(drug.brandNames, drug.genericNames),
      subtitle: drug.manufacturerNames[0],
      source: "snapshot",
      isSample: false,
    });
    if (suggestions.length >= 8) break;
  }
  return suggestions;
}

export function snapshotDetail(snapshot: FdaSnapshot, id: string): DrugDetail | null {
  const drug = snapshot.drugs.find((item) => item.id === id || item.setId === id);
  if (!drug) return null;
  return {
    ...drug,
    source: "snapshot",
    isSample: false,
    notice: `From the nightly openFDA snapshot (${formatSnapshotDate(snapshot.ingestedAt)}).`,
  };
}

export function featuredSnapshotResponse(snapshot: FdaSnapshot): SearchResponse | null {
  if (snapshot.drugs.length === 0) return null;
  const featured = pickFeaturedSnapshotDrugs(snapshot, 8);
  return {
    query: "",
    hits: featured.map((drug) => ({
      id: drug.id,
      brandNames: drug.brandNames,
      genericNames: drug.genericNames,
      manufacturerNames: drug.manufacturerNames,
      productNdcs: drug.productNdcs,
      indicationsPreview: preview(drug.indications),
      source: "snapshot",
      isSample: false,
    })),
    source: "snapshot",
    isSample: false,
    notice: `Featured drugs from the free nightly openFDA snapshot, last updated ${formatSnapshotDate(snapshot.ingestedAt)}.`,
  };
}

export function formatSnapshotDate(iso?: string): string {
  if (!iso) return "unknown";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/New_York",
  }).format(date);
}

export function snapshotMeta(snapshot: FdaSnapshot) {
  return {
    ingestedAt: snapshot.ingestedAt,
    drugCount: snapshot.drugs.length,
    shortageCount: snapshot.shortages.length,
    recallCount: snapshot.recalls.length,
  };
}

function drugMatches(drug: SnapshotDrug, query: string): boolean {
  return matchesQuery(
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
  );
}
