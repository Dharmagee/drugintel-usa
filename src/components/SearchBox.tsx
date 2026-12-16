"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { AutocompleteResponse, AutocompleteSuggestion } from "@/lib/types";

type Props = {
  initialQuery?: string;
  compact?: boolean;
  autoFocus?: boolean;
};

export function SearchBox({ initialQuery = "", compact = false, autoFocus = false }: Props) {
  const router = useRouter();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(-1);
  const [suggestions, setSuggestions] = useState<AutocompleteSuggestion[]>([]);
  const [sourceNote, setSourceNote] = useState<string | null>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 1) {
      setSuggestions([]);
      setSourceNote(null);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/autocomplete?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const body = (await response.json()) as AutocompleteResponse;
        setSuggestions(body.suggestions);
        setSourceNote(
          body.interpretation?.source === "local"
            ? "Local synonyms"
            : body.isSample
              ? "Sample suggestions"
              : null,
        );
        setOpen(true);
        setActive(-1);
      } catch (error) {
        if ((error as { name?: string }).name !== "AbortError") {
          setSuggestions([]);
        }
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, []);

  function goSearch(value = query) {
    const q = value.trim();
    if (!q) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  function goDrug(suggestion: AutocompleteSuggestion) {
    setOpen(false);
    setQuery(suggestion.label);
    router.push(`/drugs/${encodeURIComponent(suggestion.id)}`);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((current) => Math.min(current + 1, suggestions.length - 1));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => Math.max(current - 1, -1));
      return;
    }
    if (event.key === "Enter") {
      if (active >= 0 && suggestions[active]) {
        event.preventDefault();
        goDrug(suggestions[active]);
      } else {
        event.preventDefault();
        goSearch();
      }
    }
  }

  return (
    <div ref={rootRef} className="relative w-full text-[var(--ink)]">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          goSearch();
        }}
        className={`flex overflow-hidden rounded-full bg-white text-[var(--ink)] shadow-sm ring-1 ring-black/10 ${
          compact ? "h-11" : "h-14"
        }`}
      >
        <label className="sr-only" htmlFor="drug-search">
          Search FDA drugs
        </label>
        <input
          id="drug-search"
          value={query}
          autoFocus={autoFocus}
          autoComplete="off"
          role="combobox"
          aria-expanded={open && suggestions.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          placeholder="Name, NDC, or plain language — e.g. blood pressure, metformin"
          className={`min-w-0 flex-1 bg-transparent px-5 outline-none placeholder:text-slate-400 ${
            compact ? "text-sm" : "text-base"
          }`}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          onKeyDown={onKeyDown}
        />
        <button
          type="submit"
          className="bg-[var(--teal)] px-5 text-sm font-semibold text-white hover:bg-[var(--teal-dark)]"
        >
          Search
        </button>
      </form>
      {open && (suggestions.length > 0 || loading) ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-2 max-h-80 w-full overflow-auto rounded-xl bg-white py-1 text-[var(--ink)] shadow-lg ring-1 ring-black/10"
        >
          {sourceNote ? (
            <li className="px-4 py-1.5 text-xs font-medium uppercase tracking-wide text-[var(--sample)]">
              {sourceNote}
            </li>
          ) : null}
          {loading && suggestions.length === 0 ? (
            <li className="px-4 py-3 text-sm text-[var(--muted)]">Searching…</li>
          ) : null}
          {suggestions.map((suggestion, index) => (
            <li key={`${suggestion.id}-${index}`} role="option" aria-selected={index === active}>
              <button
                type="button"
                className={`flex w-full flex-col items-start px-4 py-2.5 text-left text-[var(--ink)] ${
                  index === active ? "bg-teal-50" : "hover:bg-slate-50"
                }`}
                onMouseEnter={() => setActive(index)}
                onClick={() => goDrug(suggestion)}
              >
                <span className="font-medium">{suggestion.label}</span>
                {suggestion.subtitle ? (
                  <span className="text-xs text-[var(--muted)]">{suggestion.subtitle}</span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
