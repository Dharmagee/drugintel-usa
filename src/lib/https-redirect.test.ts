import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  shouldRedirectHttpToHttps,
  shouldSkipSessionRefresh,
} from "./https-redirect";

describe("shouldRedirectHttpToHttps", () => {
  it("redirects public http hosts", () => {
    assert.equal(
      shouldRedirectHttpToHttps("drugintel-usa.example.workers.dev", "http"),
      true,
    );
    assert.equal(shouldRedirectHttpToHttps("dharmaraj.net", "http"), true);
    assert.equal(shouldRedirectHttpToHttps("www.dharmaraj.net", "http"), true);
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

describe("shouldSkipSessionRefresh", () => {
  it("skips Next static assets so HTTP→HTTPS still runs on CSS/JS", () => {
    assert.equal(
      shouldSkipSessionRefresh("/_next/static/css/95f8a8c1a4274ec0.css"),
      true,
    );
    assert.equal(shouldSkipSessionRefresh("/"), false);
  });
});
