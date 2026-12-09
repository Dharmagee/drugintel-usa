import Link from "next/link";

export function DisclaimerBanner() {
  return (
    <div className="bg-[var(--navy-deep)] text-teal-50">
      <p className="mx-auto max-w-6xl px-4 py-2 text-center text-xs sm:text-sm">
        Not medical advice. DrugIntel USA summarizes public FDA data and may be
        incomplete or out of date.{" "}
        <Link href="/disclaimer" className="underline decoration-teal-200 underline-offset-2 hover:text-white">
          Read the full disclaimer
        </Link>
        .
      </p>
    </div>
  );
}
