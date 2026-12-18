import assert from "node:assert/strict";
import { test } from "node:test";
import { buildFdaSnapshot } from "./ingest";
import { snapshotAutocomplete, snapshotDetail, snapshotHits } from "./snapshot";

const snapshot = buildFdaSnapshot({
  ingestedAt: "2026-12-12T12:00:00.000Z",
  seedQueries: ["metformin"],
  drugs: [
    {
      id: "fda-glucophage",
      setId: "glucophage",
      brandNames: ["Glucophage"],
      genericNames: ["metformin hydrochloride"],
      substanceNames: ["METFORMIN HYDROCHLORIDE"],
      manufacturerNames: ["Bristol-Myers Squibb"],
      productNdcs: ["0087-6060"],
      routes: ["ORAL"],
      dosageForms: ["TABLET"],
      applicationNumbers: ["NDA020357"],
      indications: "Improves glycemic control in adults with type 2 diabetes.",
    },
  ],
  shortages: [],
  recalls: [],
  ndcProducts: [{ ndc: "0087-6060-05", proprietaryName: "Glucophage" }],
});

test("snapshot search finds Glucophage by 11-digit NDC", () => {
  const hits = snapshotHits(snapshot, "000876060");
  assert.equal(hits[0]?.id, "fda-glucophage");
  assert.equal(hits[0]?.source, "snapshot");
  assert.equal(hits[0]?.isSample, false);
});

test("snapshot autocomplete matches a brand prefix", () => {
  const suggestions = snapshotAutocomplete(snapshot, "gluco");
  assert.equal(suggestions[0]?.id, "fda-glucophage");
  assert.equal(suggestions[0]?.source, "snapshot");
});

test("snapshot detail keeps hyphenated and related package NDCs", () => {
  const detail = snapshotDetail(snapshot, "fda-glucophage");
  assert.ok(detail);
  assert.equal(detail.source, "snapshot");
  assert.ok(detail.productNdcs.includes("0087-6060"));
  assert.ok(detail.ndcProducts.some((item) => item.ndc === "0087-6060-05"));
});
