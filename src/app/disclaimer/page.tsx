import type { Metadata } from "next";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "Medical disclaimer",
};

export default function DisclaimerPage() {
  return (
    <>
      <Header showSearch />
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <h1 className="font-display text-4xl text-[var(--navy)]">Medical disclaimer</h1>
        <div className="mt-6 space-y-4 text-sm leading-7 text-slate-800">
          <p>
            DrugIntel USA is an informational search portal over public FDA datasets, including
            openFDA drug labels, NDC directory, drug shortages, enforcement recalls, and
            Drugs@FDA. It is provided free of charge.
          </p>
          <p>
            <strong>This website is not medical advice</strong>, is not a substitute for
            consultation with a licensed clinician, pharmacist, or other qualified professional,
            and is not intended to diagnose, treat, cure, or prevent any disease. Do not start,
            stop, or change any medication based on this site.
          </p>
          <p>
            Labeling, shortage, and recall information can be incomplete, delayed, or differ from
            the currently approved package insert. AI summaries, when present, are generated from
            label text and may omit or compress important warnings. Sample records are clearly
            labeled and are for development when live services are unset.
          </p>
          <p>
            In an emergency, call 911. For poisoning, contact Poison Control at 1-800-222-1222.
            For FDA-regulated product problems, use official FDA reporting channels.
          </p>
        </div>
      </main>
    </>
  );
}
