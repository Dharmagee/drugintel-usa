import type { DataSource } from "@/lib/types";

const LABELS: Record<DataSource, string> = {
  typesense: "Typesense",
  supabase: "Supabase",
  openfda: "openFDA live",
  snapshot: "Nightly FDA snapshot",
  sample: "Sample data",
};

export function SourceBadge({
  source,
  isSample,
}: {
  source: DataSource;
  isSample?: boolean;
}) {
  const sample = isSample || source === "sample";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        sample
          ? "bg-[var(--sample-bg)] text-[var(--sample)] ring-1 ring-amber-200"
          : "bg-teal-50 text-teal-800 ring-1 ring-teal-100"
      }`}
    >
      {sample ? "Sample data" : LABELS[source]}
    </span>
  );
}
