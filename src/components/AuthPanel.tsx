"use client";

import { useMemo, useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/browser";

export function AuthPanel({ configured }: { configured: boolean }) {
  const supabase = useMemo(() => (configured ? createBrowserSupabase() : null), [configured]);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const placeholder = !configured || !supabase;

  async function sendMagicLink(event: React.FormEvent) {
    event.preventDefault();
    if (!supabase) {
      setMessage("Supabase Auth is not configured. Search still works without an account.");
      return;
    }
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setBusy(false);
    setMessage(error ? error.message : "Check your email for a sign-in link.");
  }

  async function oauth(provider: "google" | "github") {
    if (!supabase) {
      setMessage("OAuth providers are placeholders until Supabase Auth is configured.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    setBusy(false);
    if (error) setMessage(error.message);
  }

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[var(--line)]">
      <p className="text-sm text-[var(--muted)]">
        Sign-in is optional. Anonymous search is the default. Email, Google, and GitHub
        are wired as Supabase Auth placeholders and stay disabled until{" "}
        <code className="rounded bg-slate-100 px-1">NEXT_PUBLIC_SUPABASE_*</code> is set.
      </p>
      {placeholder ? (
        <p className="mt-3 rounded-lg bg-[var(--sample-bg)] px-3 py-2 text-sm text-[var(--sample)]">
          Supabase Auth is not configured in this environment.
        </p>
      ) : null}
      <form onSubmit={sendMagicLink} className="mt-5 space-y-3">
        <label className="block text-sm font-medium" htmlFor="email">
          Email magic link
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          disabled={placeholder || busy}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-lg border border-[var(--line)] px-3 py-2 disabled:bg-slate-50"
        />
        <button
          type="submit"
          disabled={placeholder || busy}
          className="w-full rounded-lg bg-[var(--navy)] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Working…" : "Send sign-in email"}
        </button>
      </form>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          disabled={placeholder || busy}
          onClick={() => void oauth("google")}
          className="rounded-lg border border-[var(--line)] px-4 py-2.5 text-sm font-medium disabled:opacity-50"
        >
          Continue with Google
        </button>
        <button
          type="button"
          disabled={placeholder || busy}
          onClick={() => void oauth("github")}
          className="rounded-lg border border-[var(--line)] px-4 py-2.5 text-sm font-medium disabled:opacity-50"
        >
          Continue with GitHub
        </button>
      </div>
      {message ? <p className="mt-4 text-sm text-slate-700">{message}</p> : null}
    </div>
  );
}
