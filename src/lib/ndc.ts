/**
 * FDA NDC segments come in several hyphenated lengths (4-4, 5-3, 5-4, 4-4-2,
 * 5-3-2, 5-4-1, 5-4-2). HIPAA/CMS billing uses an 11-digit 5-4-2 code
 * (labeler 5, product 4, package 2). Product-only NDCs pad to 5-4 (9 digits),
 * e.g. Glucophage 0087-6060 → 000876060.
 */

export type FormattedNdc = {
  original: string;
  /** Unhyphenated 5-4 (9) or 5-4-2 (11) digits. */
  digits: string;
  /** Always the 9-digit 5-4 product code. */
  productDigits: string;
  /** Padded hyphenated 5-4 or 5-4-2. */
  hyphenatedPadded: string;
  hasPackage: boolean;
};

function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}

function looksNumericNdc(value: string): boolean {
  return /^[\d\s-]+$/.test(value.trim()) && onlyDigits(value).length >= 8;
}

type Segments = { labeler: string; product: string; pkg?: string };

function fromHyphens(parts: string[]): Segments | null {
  const segs = parts.map((part) => onlyDigits(part)).filter(Boolean);
  if (segs.length === 2) {
    const [labeler, product] = segs;
    if (!labeler || !product) return null;
    if (labeler.length > 5 || product.length > 4) return null;
    return { labeler, product };
  }
  if (segs.length === 3) {
    const [labeler, product, pkg] = segs;
    if (!labeler || !product || !pkg) return null;
    if (labeler.length > 5 || product.length > 4 || pkg.length > 2) return null;
    return { labeler, product, pkg };
  }
  return null;
}

function fromDigits(digits: string): Segments | null {
  if (digits.length === 8) return { labeler: digits.slice(0, 4), product: digits.slice(4) };
  if (digits.length === 9) return { labeler: digits.slice(0, 5), product: digits.slice(5) };
  if (digits.length === 11) {
    return {
      labeler: digits.slice(0, 5),
      product: digits.slice(5, 9),
      pkg: digits.slice(9),
    };
  }
  if (digits.length === 10) {
    // Ambiguous 10-digit codes: prefer 4-4-2 (common openFDA package dump).
    return {
      labeler: digits.slice(0, 4),
      product: digits.slice(4, 8),
      pkg: digits.slice(8),
    };
  }
  return null;
}

function padSegments(segments: Segments): FormattedNdc & { original: string } {
  const labeler = segments.labeler.padStart(5, "0");
  const product = segments.product.padStart(4, "0");
  const productDigits = `${labeler}${product}`;
  if (segments.pkg === undefined) {
    return {
      original: "",
      digits: productDigits,
      productDigits,
      hyphenatedPadded: `${labeler}-${product}`,
      hasPackage: false,
    };
  }
  const pkg = segments.pkg.padStart(2, "0");
  return {
    original: "",
    digits: `${productDigits}${pkg}`,
    productDigits,
    hyphenatedPadded: `${labeler}-${product}-${pkg}`,
    hasPackage: true,
  };
}

export function formatNdc(raw: string): FormattedNdc | null {
  const original = raw.trim();
  if (!original) return null;
  const hyphenParts = original.split("-").filter((part) => part.length > 0);
  const segments =
    hyphenParts.length >= 2 ? fromHyphens(hyphenParts) : fromDigits(onlyDigits(original));
  if (!segments) return null;
  return { ...padSegments(segments), original };
}

export function ndcSearchKeys(raw: string): string[] {
  const formatted = formatNdc(raw);
  if (!formatted) return [raw];
  return [
    formatted.original,
    formatted.digits,
    formatted.productDigits,
    formatted.hyphenatedPadded,
    onlyDigits(formatted.original),
  ].filter(Boolean);
}

export function looksLikeNdc(query: string): boolean {
  const trimmed = query.trim();
  if (!looksNumericNdc(trimmed)) return false;
  const length = onlyDigits(trimmed).length;
  return length >= 8 && length <= 11;
}

/** Extra hyphenated forms to try against openFDA when a clinician pastes 11-digit NDC. */
export function ndcQueryVariants(query: string): string[] {
  const formatted = formatNdc(query);
  if (!formatted) return [query.trim()];
  const variants = new Set<string>([
    formatted.original,
    formatted.hyphenatedPadded,
    formatted.digits,
    formatted.productDigits,
  ]);
  const labeler = formatted.productDigits.slice(0, 5);
  const product = formatted.productDigits.slice(5);
  if (labeler.startsWith("0")) {
    variants.add(`${labeler.slice(1)}-${product}`);
  }
  if (formatted.hasPackage) {
    const pkg = formatted.digits.slice(9);
    variants.add(`${labeler}-${product}-${pkg}`);
    if (labeler.startsWith("0")) {
      variants.add(`${labeler.slice(1)}-${product}-${pkg}`);
    }
  }
  return [...variants].filter(Boolean);
}
