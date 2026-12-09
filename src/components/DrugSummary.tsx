"use client";

import { useEffect, useState } from "react";
import type { SummaryResponse } from "@/lib/types";

export function DrugSummary({ drugId }: { drugId: string }) {
  const [data, setData] = useState<SummaryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const response = await fetch(`/api/drugs/${encodeURIComponent(drugId)}/summary`);
        if (!response.ok) throw new Error("Summary is unavailable.");
        const body = (await response.json()) as SummaryResponse;
        if (!cancelled) setData(body);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Summary is unavailable.");
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [drugId]);

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[var(--line)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl text-[var(--navy)]">Label summary</h2>
        {data ? (
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              data.isSample
                ? "bg-[var(--sample-bg)] text-[var(--sample)]"
                : "bg-teal-50 text-teal-800"
            }`}
          >
            {data.isSample ? "Sample summary" : `Groq · ${data.model ?? "LLM"}`}
          </span>
        ) : null}
      </div>
      {error ? <p className="mt-3 text-sm text-red-800">{error}</p> : null}
      {!data && !error ? (
        <p className="mt-3 text-sm text-[var(--muted)]">Writing a short summary from the label…</p>
      ) : null}
      {data ? (
        <>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-800">{data.summary}</p>
          {data.notice ? <p className="mt-3 text-xs text-[var(--sample)]">{data.notice}</p> : null}
        </>
      ) : null}
    </section>
  );
}
