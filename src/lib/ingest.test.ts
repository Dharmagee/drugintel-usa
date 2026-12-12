import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildFdaSnapshot,
  pickFeaturedSnapshotDrugs,
  recordsOverlapDrug,
  transformOpenFdaLabel,
  truncateDrugFields,
} from "./ingest";

test("buildFdaSnapshot attaches matching shortages and NDCs, skips unrelated rows", () => {
  const label = transformOpenFdaLabel({
    set_id: "meta-1",
    indications_and_usage: ["Used to improve glycemic control in adults with type 2 diabetes."],
    openfda: {
      brand_name: ["Glucophage"],
      generic_name: ["metformin hydrochloride"],
      manufacturer_name: ["Bristol-Myers Squibb"],
      product_ndc: ["0087-6060"],
    },
  });
  const snapshot = buildFdaSnapshot({
    ingestedAt: "2026-12-12T12:00:00.000Z",
    seedQueries: ["metformin"],
    drugs: [label.drug],
    shortages: [
      {
        id: "s-met",
        genericName: "Metformin Hydrochloride",
        brandName: "Glucophage",
        status: "Current",
      },
      {
        id: "s-other",
        genericName: "Amphetamine",
        status: "Current",
      },
    ],
    recalls: [
      {
        id: "r-met",
        productDescription: "Metformin hydrochloride tablets 500 mg",
        recallNumber: "D-123",
      },
    ],
    ndcProducts: [
      {
        ndc: "0087-6060-05",
        proprietaryName: "Glucophage",
        genericName: "metformin hydrochloride",
      },
      {
        ndc: "0071-0155-23",
        proprietaryName: "Lipitor",
        genericName: "atorvastatin calcium",
      },
    ],
  });

  assert.equal(snapshot.version, 1);
  assert.equal(snapshot.drugs.length, 1);
  assert.equal(snapshot.drugs[0]?.id, "fda-meta-1");
  assert.equal(snapshot.drugs[0]?.shortages[0]?.id, "s-met");
  assert.equal(snapshot.drugs[0]?.shortages.some((row) => row.id === "s-other"), false);
  assert.equal(snapshot.drugs[0]?.recalls[0]?.id, "r-met");
  assert.equal(snapshot.drugs[0]?.ndcProducts[0]?.ndc, "0087-6060-05");
  assert.equal(snapshot.drugs[0]?.ndcProducts.some((row) => row.ndc.startsWith("0071")), false);
});

test("recordsOverlapDrug requires a shared 4+ letter token", () => {
  const drug = {
    brandNames: ["Lipitor"],
    genericNames: ["atorvastatin calcium"],
    substanceNames: ["ATORVASTATIN CALCIUM"],
  };
  assert.equal(recordsOverlapDrug(drug, ["atorvastatin tablets"]), true);
  assert.equal(recordsOverlapDrug(drug, ["unrelated cough syrup"]), false);
});

test("pickFeaturedSnapshotDrugs prefers a seed match over store-brand noise", () => {
  const snapshot = buildFdaSnapshot({
    ingestedAt: "2026-12-12T12:00:00.000Z",
    seedQueries: ["metformin", "atorvastatin"],
    drugs: [
      {
        id: "fda-store",
        brandNames: ["Pain Reliever Extra Strength"],
        genericNames: ["acetaminophen"],
        substanceNames: [],
        manufacturerNames: [],
        productNdcs: [],
        routes: [],
        dosageForms: [],
        applicationNumbers: [],
        productType: "HUMAN OTC DRUG",
      },
      {
        id: "fda-met",
        brandNames: ["Glucophage"],
        genericNames: ["metformin hydrochloride"],
        substanceNames: [],
        manufacturerNames: [],
        productNdcs: ["0087-6060"],
        routes: [],
        dosageForms: [],
        applicationNumbers: [],
        productType: "HUMAN PRESCRIPTION DRUG",
      },
      {
        id: "fda-lip",
        brandNames: ["Lipitor"],
        genericNames: ["atorvastatin calcium"],
        substanceNames: [],
        manufacturerNames: [],
        productNdcs: ["0071-0155"],
        routes: [],
        dosageForms: [],
        applicationNumbers: [],
        productType: "HUMAN PRESCRIPTION DRUG",
      },
    ],
    shortages: [],
    recalls: [],
  });
  const featured = pickFeaturedSnapshotDrugs(snapshot, 2);
  assert.deepEqual(
    featured.map((drug) => drug.id),
    ["fda-met", "fda-lip"],
  );
});

test("truncateDrugFields shortens oversized label text", () => {
  const long = "word ".repeat(2000);
  const truncated = truncateDrugFields({
    id: "fda-x",
    brandNames: [],
    genericNames: [],
    substanceNames: [],
    manufacturerNames: [],
    productNdcs: [],
    routes: [],
    dosageForms: [],
    applicationNumbers: [],
    indications: long,
  });
  assert.ok((truncated.indications?.length ?? 0) <= 4001);
  assert.ok(truncated.indications?.endsWith("…"));
});
