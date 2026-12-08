import assert from "node:assert/strict";
import { test } from "node:test";
import { escapeLucene, mapLabel } from "./openfda";

test("escapeLucene escapes query operators", () => {
  assert.equal(escapeLucene("lipitor:xr"), "lipitor\\:xr");
  assert.equal(escapeLucene("a+b"), "a\\+b");
});

test("mapLabel builds an fda- prefixed id", () => {
  const drug = mapLabel({
    set_id: "set-9",
    openfda: { brand_name: ["Zestril"], generic_name: ["lisinopril"] },
    warnings: ["Monitor potassium"],
  });
  assert.equal(drug.id, "fda-set-9");
  assert.equal(drug.genericNames[0], "lisinopril");
  assert.equal(drug.warnings, "Monitor potassium");
});
