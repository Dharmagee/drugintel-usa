import assert from "node:assert/strict";
import { test } from "node:test";
import {
  sampleAutocomplete,
  sampleDetail,
  sampleHits,
  sampleSummary,
} from "./sample-data";
import { searchDrugs } from "./search";
import { transformOpenFdaLabel } from "./ingest";

test("sample search finds Lipitor by brand", () => {
  const hits = sampleHits("lipitor");
  assert.equal(hits.length > 0, true);
  assert.equal(hits[0]?.isSample, true);
  assert.equal(hits[0]?.source, "sample");
  assert.equal(
    hits.some((hit) => hit.brandNames.some((name) => name.toLowerCase() === "lipitor")),
    true,
  );
});

test("sample search finds metformin by generic", () => {
  const hits = sampleHits("metformin");
  assert.equal(
    hits.some((hit) => hit.id === "sample-metformin"),
    true,
  );
});

test("autocomplete prefixes brand names", () => {
  const suggestions = sampleAutocomplete("oze");
  assert.equal(
    suggestions.some((item) => item.id === "sample-semaglutide"),
    true,
  );
});

test("sample detail includes shortage and recall examples", () => {
  const adderall = sampleDetail("sample-amphetamine");
  const tylenol = sampleDetail("sample-acetaminophen");
  assert.ok(adderall);
  assert.ok(tylenol);
  assert.equal(adderall.shortages.length > 0, true);
  assert.equal(tylenol.recalls.length > 0, true);
  assert.equal(adderall.isSample, true);
});

test("sample summary is labeled copy, not empty", () => {
  const summary = sampleSummary("sample-atorvastatin");
  assert.match(summary, /not medical advice/i);
});

test("plain-language diabetes search hits snapshot metformin when openFDA is down", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => {
    throw new Error("openFDA unreachable");
  }) as typeof fetch;
  try {
    const result = await searchDrugs("diabetes");
    assert.equal(result.hits.length > 0, true);
    assert.equal(result.interpretation?.source, "local");
    assert.ok(result.interpretation?.terms.includes("metformin"));
    assert.equal(
      result.hits.some((hit) =>
        hit.genericNames.some((name) => name.toLowerCase().includes("metformin")),
      ),
      true,
    );
    assert.equal(result.source, "snapshot");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("search orchestrator uses the nightly snapshot when openFDA is down", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => {
    throw new Error("openFDA unreachable");
  }) as typeof fetch;
  try {
    const result = await searchDrugs("metformin");
    assert.equal(result.hits.length > 0, true);
    assert.equal(result.source, "snapshot");
    assert.equal(result.isSample, false);
    assert.equal(
      result.hits.some((hit) =>
        hit.genericNames.some((name) => name.toLowerCase().includes("metformin")),
      ),
      true,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("search orchestrator falls back to labeled sample when openFDA is down", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => {
    throw new Error("openFDA unreachable");
  }) as typeof fetch;
  try {
    const result = await searchDrugs("xanax");
    assert.equal(result.hits.length > 0, true);
    assert.equal(result.hits[0]?.id, "sample-alprazolam");
    assert.equal(result.isSample, true);
    assert.equal(result.source, "sample");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("openFDA label transform maps set_id to a stable drug id", () => {
  const transformed = transformOpenFdaLabel({
    set_id: "abc-123",
    indications_and_usage: ["Lowers cholesterol"],
    openfda: {
      brand_name: ["Lipitor"],
      generic_name: ["atorvastatin calcium"],
      manufacturer_name: ["Viatris"],
    },
  });
  assert.equal(transformed.drug.id, "fda-abc-123");
  assert.equal(transformed.drug.brandNames[0], "Lipitor");
  assert.equal(transformed.label.indications_and_usage, "Lowers cholesterol");
});
