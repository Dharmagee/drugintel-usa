import type { Metadata } from "next";
import { DrugCard } from "@/components/DrugCard";
import { Header } from "@/components/Header";
import { SearchInterpretation } from "@/components/SearchInterpretation";
import { SourceBadge } from "@/components/SourceBadge";
import { searchDrugs } from "@/lib/search";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}): Promise<Metadata> {
  const { q = "" } = await searchParams;
  return { title: q.trim() ? `Search: ${q.trim()}` : "Search" };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const result = await searchDrugs(q);

  return (
    <>
      <Header showSearch initialQuery={q} />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl text-[var(--navy)]">
            {q.trim() ? `Results for “${q.trim()}”` : "Search"}
          </h1>
          <SourceBadge source={result.source} isSample={result.isSample} />
        </div>
        <SearchInterpretation interpretation={result.interpretation} />
        {result.notice && result.interpretation?.source === "passthrough" ? (
          <p className="mt-3 text-sm text-[var(--sample)]">{result.notice}</p>
        ) : null}
        {result.hits.length === 0 ? (
          <p className="mt-8 rounded-2xl bg-white p-8 text-[var(--muted)] ring-1 ring-[var(--line)]">
            No matching drugs. Try a brand, generic, NDC, or plain language such as “blood
            pressure” or “diabetes”.
          </p>
        ) : (
          <div className="mt-6 grid gap-4">
            {result.hits.map((hit) => (
              <DrugCard key={`${hit.source}-${hit.id}`} hit={hit} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
