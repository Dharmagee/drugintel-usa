import { DrugCard } from "@/components/DrugCard";
import { Header } from "@/components/Header";
import { SearchBox } from "@/components/SearchBox";
import { getServiceStatus } from "@/lib/env";
import { featuredSampleResponse } from "@/lib/sample-data";

export default function HomePage() {
  const status = getServiceStatus();
  const featured = featuredSampleResponse();
  const usingFallbacks = !status.typesense || !status.supabase || !status.groq;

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
              Drugs@FDA. Autocomplete works without an account.
            </p>
            <div className="mt-8 text-left">
              <SearchBox autoFocus />
            </div>
            <p className="mt-3 text-xs text-teal-100">
              Try Lipitor, metformin, Ozempic, Adderall, or acetaminophen.
            </p>
          </div>
        </section>
        {usingFallbacks ? (
          <div className="mx-auto max-w-6xl px-4 pt-6">
            <div className="rounded-xl bg-[var(--sample-bg)] px-4 py-3 text-sm text-[var(--sample)]">
              Running without paid APIs:{" "}
              {[
                !status.typesense ? "Typesense unset → openFDA live, then sample search" : null,
                !status.supabase ? "Supabase unset → sample records" : null,
                !status.groq ? "Groq unset → labeled sample summaries" : null,
              ]
                .filter(Boolean)
                .join(" · ")}
              .
            </div>
          </div>
        ) : null}
        <section className="mx-auto max-w-6xl px-4 py-10">
          <div className="mb-5 flex items-end justify-between">
            <h2 className="font-display text-2xl text-[var(--navy)]">Featured sample drugs</h2>
            <p className="text-sm text-[var(--muted)]">Always labeled as sample</p>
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
