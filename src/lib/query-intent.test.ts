import assert from "node:assert/strict";
import { test } from "node:test";
import {
  interpretQueryLocal,
  looksLikeNaturalLanguage,
  searchTermsFor,
} from "./query-intent";

test("local synonyms map blood pressure language to lisinopril", () => {
  const result = interpretQueryLocal("high blood pressure pill");
  assert.equal(result.source, "local");
  assert.equal(result.isSample, true);
  assert.ok(result.terms.includes("lisinopril"));
  assert.ok(result.terms.includes("losartan"));
});

test("local synonyms map diabetes language to metformin", () => {
  const result = interpretQueryLocal("diabetes");
  assert.equal(result.source, "local");
  assert.ok(result.terms.includes("metformin"));
  assert.ok(searchTermsFor(result).includes("diabetes"));
});

test("NDC queries stay passthrough", () => {
  const result = interpretQueryLocal("000876060");
  assert.equal(result.source, "passthrough");
  assert.deepEqual(result.terms, ["000876060"]);
});

test("a known generic name is not rewritten", () => {
  const result = interpretQueryLocal("metformin");
  assert.equal(result.source, "passthrough");
});

test("short unrelated queries do not match synonym keys", () => {
  const result = interpretQueryLocal("a");
  assert.equal(result.source, "passthrough");
});

test("looksLikeNaturalLanguage is true for phrases and false for NDCs", () => {
  assert.equal(looksLikeNaturalLanguage("medicine for blood pressure"), true);
  assert.equal(looksLikeNaturalLanguage("000876060"), false);
});
