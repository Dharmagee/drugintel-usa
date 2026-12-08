import Link from "next/link";
import { Logo } from "@/components/Logo";
import { SearchBox } from "@/components/SearchBox";

export function Header({
  showSearch = false,
  initialQuery = "",
}: {
  showSearch?: boolean;
  initialQuery?: string;
}) {
  return (
    <header className="border-b border-[var(--line)] bg-[var(--navy)] text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-6">
        <Link href="/" className="flex items-center gap-2.5 font-display text-lg tracking-tight">
          <Logo className="h-8 w-8" />
          <span>
            DrugIntel <span className="text-teal-200">USA</span>
          </span>
        </Link>
        {showSearch ? (
          <div className="min-w-0 flex-1">
            <SearchBox initialQuery={initialQuery} compact />
          </div>
        ) : (
          <div className="hidden flex-1 sm:block" />
        )}
        <nav className="flex items-center gap-4 text-sm text-teal-50">
          <Link href="/disclaimer" className="hover:text-white">
            Disclaimer
          </Link>
          <Link
            href="/auth"
            className="rounded-full bg-white/10 px-3 py-1.5 hover:bg-white/20"
          >
            Sign in
          </Link>
        </nav>
      </div>
    </header>
  );
}
