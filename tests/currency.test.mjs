import test from "node:test";
import assert from "node:assert/strict";
import { formatBDT } from "../src/lib/mock-data.ts";

test("missing and non-finite amounts display unavailable without crashing", () => {
  for (const amount of [undefined, null, NaN, Infinity, -Infinity]) {
    assert.equal(formatBDT(amount), "দেওয়া হয়নি");
  }
});

test("zero remains distinct from missing money and decimals are preserved", () => {
  assert.equal(formatBDT(0), "৳ ০");
  assert.equal(formatBDT(400000 / 100), "৳ ৪,০০০");
  assert.equal(formatBDT(29 / 100), "৳ ০.২৯");
});
