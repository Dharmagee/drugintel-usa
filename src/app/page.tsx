import { DrugCard } from "@/components/DrugCard";
import { Header } from "@/components/Header";
import { SearchBox } from "@/components/SearchBox";
import { getServiceStatus } from "@/lib/env";
import { featuredSampleResponse } from "@/lib/sample-data";
import { featuredSnapshotResponse, formatSnapshotDate, getFdaSnapshot } from "@/lib/snapshot";

export default async function HomePage() {
  const status = getServiceStatus();
  const snapshot = await getFdaSnapshot();
  const featured = featuredSnapshotResponse(snapshot) ?? featuredSampleResponse();
  const usingFallbacks = !status.typesense || !status.supabase || !status.groq;
  const catalogUpdated = snapshot.drugs.length > 0 ? formatSnapshotDate(snapshot.ingestedAt) : null;

  return (
    <>
      <Header />
      <main>
        <section className="bg-[var(--navy)] px-4 pb-16 pt-10 text-white">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm uppercase tracking-[0.2em] text-teal-200">Phase 1 · public FDA data</p>
            <h1 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">
              Search US drug labels, shortages, and recalls
            </h1>
            <p className="mt-4 text-base text-teal-50 sm:text-lg">
              Free lookup over openFDA drug labels, NDC, shortages, enforcement recalls, and
              Drugs@FDA. Search a name, an NDC, or plain language. Autocomplete works without an
              account.
            </p>
            <div className="mt-8 text-left">
              <SearchBox autoFocus />
            </div>
            <p className="mt-3 text-xs text-teal-100">
              Try Lipitor, metformin, “blood pressure”, “diabetes”, or 000876060.
            </p>
          </div>
        </section>
        {usingFallbacks ? (
          <div className="mx-auto max-w-6xl px-4 pt-6">
            <div className="rounded-xl bg-[var(--sample-bg)] px-4 py-3 text-sm text-[var(--sample)]">
              Running without paid APIs:{" "}
              {[
                !status.typesense
                  ? "Typesense unset → openFDA live, then nightly snapshot, then sample"
                  : null,
                !status.supabase ? "Supabase unset → nightly snapshot, then sample records" : null,
                !status.groq
                  ? "Groq unset → labeled sample summaries and local search synonyms"
                  : null,
              ]
                .filter(Boolean)
                .join(" · ")}
              .
            </div>
          </div>
        ) : null}
        <section className="mx-auto max-w-6xl px-4 py-10">
          <div className="mb-5 flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl text-[var(--navy)]">
              {featured.source === "snapshot" ? "Featured drugs" : "Featured sample drugs"}
            </h2>
            <p className="text-sm text-[var(--muted)]">
              {catalogUpdated
                ? `Catalog updated ${catalogUpdated} ET`
                : "Always labeled as sample"}
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {featured.hits.slice(0, 6).map((hit) => (
              <DrugCard key={hit.id} hit={hit} />
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
