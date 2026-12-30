import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { shouldRedirectHttpToHttps } from "./https-redirect";

describe("shouldRedirectHttpToHttps", () => {
  it("redirects public http hosts", () => {
    assert.equal(
      shouldRedirectHttpToHttps("drugintel-usa.example.workers.dev", "http"),
      true,
    );
  });

  it("leaves https and local dev alone", () => {
    assert.equal(
      shouldRedirectHttpToHttps("drugintel-usa.example.workers.dev", "https"),
      false,
    );
    assert.equal(shouldRedirectHttpToHttps("localhost:3000", "http"), false);
    assert.equal(shouldRedirectHttpToHttps("127.0.0.1:3000", "http"), false);
  });
});
