import test from "node:test";
import assert from "node:assert/strict";
import { isAllowedRequestOrigin } from "../src/lib/request-origin.ts";

test("allows the live frontend behind an internal reverse proxy URL", () => {
  assert.equal(isAllowedRequestOrigin("https://akota.sourob.com", "http://localhost:3000"), true);
});

test("preserves direct same-origin development requests", () => {
  assert.equal(isAllowedRequestOrigin("http://localhost:3000", "http://localhost:3000"), true);
});

test("rejects missing, malformed, and untrusted origins", () => {
  for (const origin of [null, "null", "", "https://evil.example", "https://akota.sourob.com.evil.example", "http://akota.sourob.com", "https://akota.sourob.com/path", "https://evil.example@akota.sourob.com"]) {
    assert.equal(isAllowedRequestOrigin(origin, "http://localhost:3000"), false);
  }
});

test("uses explicit configured origins without accepting wildcards", () => {
  const config = "https://preview.example/, *, invalid, https://bad.example/path";
  assert.equal(isAllowedRequestOrigin("https://preview.example", "http://localhost:3000", config), true);
  assert.equal(isAllowedRequestOrigin("https://bad.example", "http://localhost:3000", config), false);
  assert.equal(isAllowedRequestOrigin("https://akota.sourob.com", "http://localhost:3000", config), false);
});
