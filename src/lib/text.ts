export function asArray(value: unknown): string[] {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value
      .flatMap((item) => asArray(item))
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed ? [trimmed] : [];
  }
  return [];
}

export function first(value: unknown): string | undefined {
  return asArray(value)[0];
}

export function unique(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(value);
  }
  return result;
}

export function preview(text: string | undefined, max = 180): string | undefined {
  if (!text) return undefined;
  const compact = text.replace(/\s+/g, " ").trim();
  if (compact.length <= max) return compact;
  return `${compact.slice(0, max).trimEnd()}…`;
}

export function displayName(brandNames: string[], genericNames: string[]): string {
  if (brandNames[0] && genericNames[0]) {
    return `${brandNames[0]} (${genericNames[0]})`;
  }
  return brandNames[0] || genericNames[0] || "Unknown drug";
}

export function matchesQuery(
  haystacks: Array<string | string[] | undefined>,
  query: string,
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const blob = haystacks
    .flatMap((item) => (Array.isArray(item) ? item : item ? [item] : []))
    .join(" ")
    .toLowerCase();
  const parts = q.split(/\s+/).filter(Boolean);
  return parts.every((part) => blob.includes(part));
}

export function prefixMatch(value: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return value.toLowerCase().startsWith(q) || value.toLowerCase().includes(` ${q}`);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
