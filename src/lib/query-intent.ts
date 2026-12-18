import { looksLikeNdc } from "@/lib/ndc";
import { unique } from "@/lib/text";
import type { QueryInterpretation } from "@/lib/types";

type SynonymRule = {
  keys: string[];
  terms: string[];
  intent: string;
};

/** Instant, $0 synonym map used when Groq is unset or as a first pass. */
export const SEARCH_SYNONYMS: SynonymRule[] = [
  {
    keys: [
      "blood pressure",
      "high blood pressure",
      "hypertension",
      "bp medicine",
      "bp pill",
      "bp",
      "bloodpressure",
    ],
    terms: ["lisinopril", "losartan"],
    intent: "blood pressure",
  },
  {
    keys: ["diabetes", "blood sugar", "type 2", "sugar medicine", "glycemic", "diabetic"],
    terms: ["metformin", "semaglutide"],
    intent: "type 2 diabetes",
  },
  {
    keys: ["cholesterol", "statin", "ldl", "high cholesterol"],
    terms: ["atorvastatin"],
    intent: "cholesterol",
  },
  {
    keys: ["weight loss", "glp-1", "glp1", "ozempic", "wegovy"],
    terms: ["semaglutide"],
    intent: "GLP-1 / weight loss",
  },
  {
    keys: ["antibiotic", "infection", "sinus infection", "strep"],
    terms: ["amoxicillin"],
    intent: "antibiotic",
  },
  {
    keys: ["pain", "fever", "headache", "tylenol", "advil"],
    terms: ["acetaminophen", "ibuprofen"],
    intent: "pain / fever",
  },
  {
    keys: ["heartburn", "acid reflux", "gerd", "prilosec"],
    terms: ["omeprazole"],
    intent: "acid reflux",
  },
  {
    keys: ["thyroid", "hypothyroid", "synthroid"],
    terms: ["levothyroxine"],
    intent: "thyroid",
  },
  {
    keys: ["depression", "ssri", "anxiety", "zoloft"],
    terms: ["sertraline"],
    intent: "depression / anxiety",
  },
  {
    keys: ["asthma", "inhaler", "wheezing", "albuterol"],
    terms: ["albuterol"],
    intent: "asthma",
  },
  {
    keys: ["adhd", "adderall", "amphetamine"],
    terms: ["amphetamine"],
    intent: "ADHD",
  },
];

const QUESTION_WORDS =
  /\b(for|that|helps|treat|treating|medicine|medication|pill|tablet|shot|drug|what|which|my|high|low)\b/i;

export function looksLikeNaturalLanguage(query: string): boolean {
  const q = query.trim();
  if (looksLikeNdc(q)) return false;
  if (/\s/.test(q)) return true;
  return QUESTION_WORDS.test(q);
}

function keyMatches(query: string, key: string): boolean {
  if (query === key) return true;
  if (query.length >= 3 && query.includes(key)) return true;
  if (query.length >= 4 && key.includes(query)) return true;
  const compactQuery = query.replace(/[\s-]+/g, "");
  const compactKey = key.replace(/[\s-]+/g, "");
  return compactQuery.length >= 4 && compactKey.includes(compactQuery);
}

export function interpretQueryLocal(query: string): QueryInterpretation {
  const original = query.trim();
  if (!original) {
    return { original, terms: [], source: "passthrough", isSample: false };
  }
  if (looksLikeNdc(original)) {
    return { original, terms: [original], source: "passthrough", isSample: false };
  }

  const normalized = original.toLowerCase();
  const matched = SEARCH_SYNONYMS.filter((rule) => rule.keys.some((key) => keyMatches(normalized, key)));

  if (matched.length === 0) {
    return { original, terms: [original], source: "passthrough", isSample: false };
  }

  const terms = unique(matched.flatMap((rule) => rule.terms)).slice(0, 4);
  const intent = unique(matched.map((rule) => rule.intent)).join(", ");
  return {
    original,
    terms,
    intent,
    source: "local",
    isSample: true,
  };
}

export function searchTermsFor(interpretation: QueryInterpretation): string[] {
  if (interpretation.source === "passthrough") {
    return unique([interpretation.original, ...interpretation.terms]).slice(0, 4);
  }
  // Drug names first so openFDA is not filled with cough syrups matching "diabetes".
  return unique([...interpretation.terms, interpretation.original]).slice(0, 4);
}

export function interpretationNotice(interpretation: QueryInterpretation): string | undefined {
  if (interpretation.source === "passthrough" || interpretation.terms.length === 0) return undefined;
  const names = unique(interpretation.terms).join(", ");
  const via =
    interpretation.source === "groq"
      ? "Groq free-tier query interpretation"
      : "local synonyms (Groq unset or skipped for speed)";
  const intent = interpretation.intent ? ` (${interpretation.intent})` : "";
  return `Interpreted “${interpretation.original}” as ${names}${intent} via ${via}.`;
}
