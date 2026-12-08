import Link from "next/link";
import { Header } from "@/components/Header";

export default function NotFound() {
  return (
    <>
      <Header showSearch />
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-4xl text-[var(--navy)]">Not found</h1>
        <p className="mt-3 text-[var(--muted)]">
          That drug record is not in sample data or the live openFDA response.
        </p>
        <Link href="/" className="mt-6 inline-block text-[var(--teal)] underline">
          Back to search
        </Link>
      </main>
    </>
  );
}
