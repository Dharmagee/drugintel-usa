import Groq from "groq-sdk";
import { SAMPLE_DRUGS } from "@/data/sample";
import { getGroqModel, isGroqConfigured } from "@/lib/env";
import { buildLabelText } from "@/lib/openfda";
import { sampleSummary } from "@/lib/sample-data";
import { displayName } from "@/lib/text";
import type { DrugRecord, SummaryResponse } from "@/lib/types";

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
