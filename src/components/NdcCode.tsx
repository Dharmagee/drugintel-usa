import { formatNdc } from "@/lib/ndc";

export function NdcCode({ value }: { value: string }) {
  const formatted = formatNdc(value);
  if (!formatted) {
    return <span className="font-mono text-xs">{value}</span>;
  }
  const showOriginal = formatted.original !== formatted.digits;
  return (
    <span
      className="font-mono text-xs"
      title={
        formatted.hasPackage
          ? "11-digit NDC (5-4-2) and original FDA/openFDA form"
          : "5-4 product NDC (9 digits) and original FDA/openFDA form"
      }
    >
      <span className="font-semibold tracking-tight">{formatted.digits}</span>
      {showOriginal ? (
        <span className="text-[var(--muted)]"> ({formatted.original})</span>
      ) : null}
    </span>
  );
}

export function NdcList({
  ndcs,
  className = "",
}: {
  ndcs: string[];
  className?: string;
}) {
  const unique = [...new Set(ndcs.filter(Boolean))];
  if (unique.length === 0) return null;
  return (
    <p className={`flex flex-wrap gap-x-3 gap-y-1 text-[var(--ink)] ${className}`}>
      {unique.map((ndc) => (
        <NdcCode key={ndc} value={ndc} />
      ))}
    </p>
  );
}
