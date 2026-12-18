import Link from "next/link";
import { formatSnapshotDate, getBundledFdaSnapshot } from "@/lib/snapshot";

export function Footer() {
  const snapshot = getBundledFdaSnapshot();
  const updated =
    snapshot.drugs.length > 0 ? formatSnapshotDate(snapshot.ingestedAt) : null;

  return (
    <footer className="mt-auto border-t border-[var(--line)] bg-white">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-sm text-[var(--muted)] sm:grid-cols-3">
        <div>
          <p className="font-display text-base text-[var(--navy)]">DrugIntel USA</p>
          <p className="mt-2">
            A free Phase 1 portal over public FDA datasets. Not a diagnostic or
            prescribing tool.
            {updated ? ` Drug catalog last refreshed ${updated} ET.` : null}
          </p>
        </div>
        <div>
          <p className="font-semibold text-[var(--ink)]">Data</p>
          <ul className="mt-2 space-y-1">
            <li>
              <a className="hover:text-[var(--teal)]" href="https://open.fda.gov/" rel="noreferrer" target="_blank">
                openFDA
              </a>
            </li>
            <li>
              <a className="hover:text-[var(--teal)]" href="https://www.fda.gov/drugs" rel="noreferrer" target="_blank">
                FDA Drugs
              </a>
            </li>
            <li>
              <a className="hover:text-[var(--teal)]" href="https://www.fda.gov/drugs/drug-safety-and-availability/drug-shortages" rel="noreferrer" target="_blank">
                Drug shortages
              </a>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-[var(--ink)]">This site</p>
          <ul className="mt-2 space-y-1">
            <li>
              <Link className="hover:text-[var(--teal)]" href="/disclaimer">
                Medical disclaimer
              </Link>
            </li>
            <li>
              <Link className="hover:text-[var(--teal)]" href="/auth">
                Sign in (optional)
              </Link>
            </li>
            <li>
              <a
                className="hover:text-[var(--teal)]"
                href="https://github.com/Dharmagee/drugintel-usa"
                rel="noreferrer"
                target="_blank"
              >
                GitHub
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
