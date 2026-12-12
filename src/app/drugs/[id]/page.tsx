import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { DrugSummary } from "@/components/DrugSummary";
import { Header } from "@/components/Header";
import { NdcCode, NdcList } from "@/components/NdcCode";
import { SourceBadge } from "@/components/SourceBadge";
import { getDrugDetail } from "@/lib/search";
import { displayName } from "@/lib/text";
import type { NdcProduct } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const drug = await getDrugDetail(decodeURIComponent(id));
  if (!drug) return { title: "Drug not found" };
  return { title: displayName(drug.brandNames, drug.genericNames) };
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[var(--line)]">
      <h2 className="font-display text-xl text-[var(--navy)]">{title}</h2>
      <div className="mt-3 text-sm leading-7 text-slate-800">{children}</div>
    </section>
  );
}

export default async function DrugPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const drug = await getDrugDetail(decodeURIComponent(id));
  if (!drug) notFound();
  const title = displayName(drug.brandNames, drug.genericNames);

  return (
    <>
      <Header showSearch />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-wide text-[var(--muted)]">FDA drug record</p>
            <h1 className="font-display mt-1 text-4xl text-[var(--navy)]">{title}</h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {[drug.manufacturerNames[0], drug.productType, drug.routes[0], drug.dosageForms[0]]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {drug.productNdcs.length > 0 ? (
              <NdcList className="mt-2" ndcs={drug.productNdcs.slice(0, 8)} />
            ) : null}
          </div>
          <SourceBadge source={drug.source} isSample={drug.isSample} />
        </div>
        {drug.notice ? <p className="mt-3 text-sm text-[var(--sample)]">{drug.notice}</p> : null}

        {drug.boxedWarning ? (
          <div className="mt-6 rounded-2xl bg-[var(--warn-bg)] p-5 text-[var(--warn)] ring-1 ring-red-200">
            <h2 className="font-display text-lg">Boxed warning</h2>
            <p className="mt-2 text-sm leading-7">{drug.boxedWarning}</p>
          </div>
        ) : null}

        <div className="mt-6 grid gap-4">
          <DrugSummary drugId={drug.id} />
          <Section title="Indications and usage">
            {drug.indications || "Not provided in this record."}
          </Section>
          <Section title="Dosage and administration">
            {drug.dosageAndAdministration || "Not provided in this record."}
          </Section>
          <Section title="Warnings">
            {drug.warnings || "Not provided in this record."}
          </Section>
          <Section title="Contraindications">
            {drug.contraindications || "Not provided in this record."}
          </Section>
          <Section title="Adverse reactions">
            {drug.adverseReactions || "Not provided in this record."}
          </Section>
          <Section title="Drug interactions">
            {drug.drugInteractions || "Not provided in this record."}
          </Section>

          <Section title="Shortages">
            {drug.shortages.length === 0 ? (
              <p>No shortage records in this result set.</p>
            ) : (
              <ul className="space-y-3">
                {drug.shortages.map((item, index) => (
                  <li key={`${item.id}-${index}`} className="rounded-lg bg-amber-50 p-3">
                    <p className="font-medium">
                      {item.brandName || item.genericName} · {item.status || "Status unknown"}
                    </p>
                    {item.shortageReason ? <p>{item.shortageReason}</p> : null}
                    {item.updateDate ? (
                      <p className="text-xs text-[var(--muted)]">Updated {item.updateDate}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Recalls">
            {drug.recalls.length === 0 ? (
              <p>No enforcement recall records in this result set.</p>
            ) : (
              <ul className="space-y-3">
                {drug.recalls.map((item, index) => (
                  <li key={`${item.id}-${index}`} className="rounded-lg bg-red-50 p-3">
                    <p className="font-medium">
                      {item.classification || "Recall"} {item.recallNumber ? `· ${item.recallNumber}` : ""}
                    </p>
                    <p>{item.productDescription}</p>
                    {item.reasonForRecall ? <p>{item.reasonForRecall}</p> : null}
                    {item.recallingFirm ? (
                      <p className="text-xs text-[var(--muted)]">{item.recallingFirm}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="NDC products">
            {drug.ndcProducts.length === 0 && drug.productNdcs.length === 0 ? (
              <p>No NDC rows in this result set.</p>
            ) : (
              <ul className="divide-y divide-[var(--line)]">
                {(drug.ndcProducts.length > 0
                  ? drug.ndcProducts
                  : drug.productNdcs.map((ndc): NdcProduct => ({ ndc }))
                ).map((item, index) => (
                  <li key={`${item.ndc}-${index}`} className="py-2">
                    <NdcCode value={item.ndc} />{" "}
                    {item.proprietaryName || item.genericName}{" "}
                    <span className="text-[var(--muted)]">
                      {[item.dosageForm, item.route, item.labelerName].filter(Boolean).join(" · ")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Drugs@FDA">
            {drug.approvals.length === 0 ? (
              <p>No Drugs@FDA application rows in this result set.</p>
            ) : (
              <ul className="space-y-2">
                {drug.approvals.map((item, index) => (
                  <li key={`${item.applicationNumber}-${index}`}>
                    <span className="font-medium">{item.applicationNumber}</span>{" "}
                    {item.brandName} {item.sponsorName ? `· ${item.sponsorName}` : ""}
                    {item.activeIngredients ? (
                      <span className="block text-[var(--muted)]">{item.activeIngredients}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>
      </main>
    </>
  );
}
