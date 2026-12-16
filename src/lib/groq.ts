import Groq from "groq-sdk";
import { SAMPLE_DRUGS } from "@/data/sample";
import { getGroqInterpretModel, getGroqModel, isGroqConfigured } from "@/lib/env";
import { buildLabelText } from "@/lib/openfda";
import {
  interpretQueryLocal,
  looksLikeNaturalLanguage,
} from "@/lib/query-intent";
import { sampleSummary } from "@/lib/sample-data";
import { displayName, unique } from "@/lib/text";
import type { DrugRecord, QueryInterpretation, SummaryResponse } from "@/lib/types";

const SYSTEM_PROMPT = `You summarize FDA drug labeling for a public website.
Rules:
- Use only the supplied label text. Do not invent facts, doses, or indications.
- Write 4-6 plain sentences for a general reader.
- Mention boxed warnings if present.
- End with: "This summary is not medical advice."
- Do not tell the reader to start, stop, or change any medicine.`;

export function getGroqClient() {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;
  return new Groq({ apiKey });
}

export function labeledSampleSummary(drug: DrugRecord): SummaryResponse {
  const canned = SAMPLE_DRUGS.find((item) => item.id === drug.id);
  return {
    summary: canned
      ? canned.summary
      : sampleSummary(drug.id, displayName(drug.brandNames, drug.genericNames)),
    source: "sample",
    isSample: true,
    notice: "Sample summary — GROQ_API_KEY is not set. Configure Groq to summarize live label text.",
  };
}

const INTERPRET_PROMPT = `You map a public drug-search query to FDA drug names.
Return JSON only: {"intent":"short phrase","terms":["generic or brand", "..."]}
Rules:
- terms must be real US drug brand or generic names, at most 4.
- Do not give medical advice, doses, or whether someone should take a drug.
- If the query is already a drug name or NDC, return it unchanged in terms.`;

const interpretCache = new Map<string, QueryInterpretation>();

function parseInterpretJson(text: string): { intent?: string; terms: string[] } | null {
  const cleaned = text.replace(/```json|```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1)) as {
      intent?: unknown;
      terms?: unknown;
    };
    const terms = Array.isArray(parsed.terms)
      ? parsed.terms.filter((item): item is string => typeof item === "string" && item.trim().length > 1)
          .map((item) => item.trim())
          .slice(0, 4)
      : [];
    if (terms.length === 0) return null;
    const intent = typeof parsed.intent === "string" ? parsed.intent.trim() : undefined;
    return { intent, terms };
  } catch {
    return null;
  }
}

/**
 * Expand lay-language search (e.g. "blood pressure pill") into drug names.
 * Groq free tier when GROQ_API_KEY is set; otherwise local labeled synonyms.
 * Skips the LLM when the query is already a name/NDC so search stays fast.
 */
export async function interpretSearchQuery(query: string): Promise<QueryInterpretation> {
  const local = interpretQueryLocal(query);
  if (!isGroqConfigured() || !looksLikeNaturalLanguage(query) || local.source === "local") {
    return local;
  }

  const cacheKey = query.trim().toLowerCase();
  const cached = interpretCache.get(cacheKey);
  if (cached) return cached;

  const client = getGroqClient();
  if (!client) return local;

  try {
    const completion = await client.chat.completions.create({
      model: getGroqInterpretModel(),
      temperature: 0,
      max_tokens: 160,
      messages: [
        { role: "system", content: INTERPRET_PROMPT },
        { role: "user", content: query.trim() },
      ],
    });
    const parsed = parseInterpretJson(completion.choices[0]?.message?.content ?? "");
    if (!parsed) return local;
    const interpretation: QueryInterpretation = {
      original: query.trim(),
      terms: unique(parsed.terms),
      intent: parsed.intent,
      source: "groq",
      isSample: false,
    };
    if (interpretCache.size > 200) interpretCache.clear();
    interpretCache.set(cacheKey, interpretation);
    return interpretation;
  } catch {
    return local;
  }
}

export async function summarizeDrug(drug: DrugRecord): Promise<SummaryResponse> {
  if (!isGroqConfigured()) {
    return labeledSampleSummary(drug);
  }
  const client = getGroqClient();
  if (!client) return labeledSampleSummary(drug);

  const model = getGroqModel();
  const labelText = buildLabelText(drug);
  try {
    const completion = await client.chat.completions.create({
      model,
      temperature: 0.2,
      max_tokens: 420,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Summarize this FDA label:\n\n${labelText}`,
        },
      ],
    });
    const summary = completion.choices[0]?.message?.content?.trim();
    if (!summary) {
      return {
        ...labeledSampleSummary(drug),
        notice: "Groq returned an empty summary. Showing a labeled sample summary instead.",
      };
    }
    return {
      summary,
      source: "groq",
      isSample: false,
      model,
    };
  } catch {
    return {
      ...labeledSampleSummary(drug),
      notice: "Groq request failed. Showing a labeled sample summary instead.",
    };
  }
}
