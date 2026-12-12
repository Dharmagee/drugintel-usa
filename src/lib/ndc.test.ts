import assert from "node:assert/strict";
import { test } from "node:test";
import { formatNdc, ndcQueryVariants, ndcSearchKeys } from "./ndc";
import { sampleHits } from "./sample-data";

test("Glucophage 4-4 product NDC pads to 5-4 / 000876060", () => {
  const formatted = formatNdc("0087-6060");
  assert.ok(formatted);
  assert.equal(formatted.digits, "000876060");
  assert.equal(formatted.productDigits, "000876060");
  assert.equal(formatted.hyphenatedPadded, "00087-6060");
  assert.equal(formatted.hasPackage, false);
  assert.equal(formatted.original, "0087-6060");
});

test("Glucophage 4-4-2 package pads to 11-digit 5-4-2", () => {
  const formatted = formatNdc("0087-6060-05");
  assert.ok(formatted);
  assert.equal(formatted.digits, "00087606005");
  assert.equal(formatted.productDigits, "000876060");
  assert.equal(formatted.hyphenatedPadded, "00087-6060-05");
  assert.equal(formatted.hasPackage, true);
});

test("5-3-2 package pads the product segment", () => {
  const formatted = formatNdc("12345-678-90");
  assert.ok(formatted);
  assert.equal(formatted.digits, "12345067890");
  assert.equal(formatted.hyphenatedPadded, "12345-0678-90");
});

test("5-4-1 package pads the package segment", () => {
  const formatted = formatNdc("12345-6789-0");
  assert.ok(formatted);
  assert.equal(formatted.digits, "12345678900");
  assert.equal(formatted.hyphenatedPadded, "12345-6789-00");
});

test("5-4-2 already 11 digits stays 11 digits", () => {
  const formatted = formatNdc("00087-6060-05");
  assert.ok(formatted);
  assert.equal(formatted.digits, "00087606005");
});

test("5-3 product pads to 5-4", () => {
  const formatted = formatNdc("50580-449");
  assert.ok(formatted);
  assert.equal(formatted.digits, "505800449");
  assert.equal(formatted.hyphenatedPadded, "50580-0449");
});

test("sample search finds Glucophage by 11-digit product NDC", () => {
  const hits = sampleHits("000876060");
  assert.equal(
    hits.some((hit) => hit.id === "sample-metformin"),
    true,
  );
  const metformin = hits.find((hit) => hit.id === "sample-metformin");
  assert.ok(metformin?.productNdcs.includes("0087-6060"));
});

test("ndc query variants include openFDA 4-4 form for Glucophage", () => {
  const variants = ndcQueryVariants("000876060");
  assert.equal(variants.includes("0087-6060"), true);
  assert.equal(variants.includes("00087-6060"), true);
});

test("search keys include original and padded digits", () => {
  const keys = ndcSearchKeys("0087-6060");
  assert.equal(keys.includes("0087-6060"), true);
  assert.equal(keys.includes("000876060"), true);
});
