import type { Metadata } from "next";
import { AuthPanel } from "@/components/AuthPanel";
import { Header } from "@/components/Header";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function AuthPage() {
  const configured = isSupabaseConfigured();
  return (
    <>
      <Header showSearch />
      <main className="mx-auto w-full max-w-lg px-4 py-10">
        <h1 className="font-display text-4xl text-[var(--navy)]">Sign in</h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          Optional account for saved searches later. You can use the portal without signing in.
        </p>
        <div className="mt-6">
          <AuthPanel configured={configured} />
        </div>
      </main>
    </>
  );
}
