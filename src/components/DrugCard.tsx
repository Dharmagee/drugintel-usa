import Link from "next/link";
import { NdcList } from "@/components/NdcCode";
import { SourceBadge } from "@/components/SourceBadge";
import { displayName } from "@/lib/text";
import type { SearchHit } from "@/lib/types";

export function DrugCard({ hit }: { hit: SearchHit }) {
  return (
    <Link
      href={`/drugs/${encodeURIComponent(hit.id)}`}
      className="block rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[var(--line)] transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-xl text-[var(--navy)]">
          {displayName(hit.brandNames, hit.genericNames)}
        </h2>
        <SourceBadge source={hit.source} isSample={hit.isSample} />
      </div>
      {hit.manufacturerNames[0] ? (
        <p className="mt-1 text-sm text-[var(--muted)]">{hit.manufacturerNames[0]}</p>
      ) : null}
      {hit.productNdcs?.length ? (
        <NdcList className="mt-2 text-[var(--muted)]" ndcs={hit.productNdcs.slice(0, 4)} />
      ) : null}
      {hit.indicationsPreview ? (
        <p className="mt-3 text-sm leading-6 text-slate-700">{hit.indicationsPreview}</p>
      ) : null}
    </Link>
  );
}
