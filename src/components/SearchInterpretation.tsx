import type { QueryInterpretation } from "@/lib/types";

export function SearchInterpretation({
  interpretation,
}: {
  interpretation?: QueryInterpretation;
}) {
  if (!interpretation || interpretation.source === "passthrough" || interpretation.terms.length === 0) {
    return null;
  }
  const groq = interpretation.source === "groq";
  return (
    <p
      className={`mt-3 rounded-xl px-4 py-3 text-sm ${
        groq
          ? "bg-teal-50 text-teal-900 ring-1 ring-teal-100"
          : "bg-[var(--sample-bg)] text-[var(--sample)] ring-1 ring-amber-200"
      }`}
    >
      <span className="font-semibold">{groq ? "Groq" : "Local synonyms"}: </span>
      “{interpretation.original}” → {interpretation.terms.join(", ")}
      {interpretation.intent ? ` · ${interpretation.intent}` : ""}
      {!groq ? " (GROQ_API_KEY unset — labeled fallback, still $0)" : " (free-tier query interpretation)"}
    </p>
  );
}
