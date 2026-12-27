import test from "node:test";
import assert from "node:assert/strict";
import { parseProfileNumber, validProfile } from "../src/lib/profile.ts";

test("stores exact paisa for Bengali and English decimal input", () => {
  assert.equal(parseProfileNumber("২০০০.৫০", true), 200050);
  assert.equal(parseProfileNumber("0.29", true), 29);
  assert.equal(parseProfileNumber(" 12.3 ", true), 1230);
  assert.equal(parseProfileNumber("০", true), 0);
});

test("optional numeric fields retain null and shares require whole numbers", () => {
  assert.equal(parseProfileNumber(""), null);
  assert.equal(parseProfileNumber(" ", true), null);
  assert.equal(parseProfileNumber("১২"), 12);
  for (const value of ["-1", "1.5", "1e3", "abc", "Infinity"]) {
    assert.throws(() => parseProfileNumber(value));
  }
});

test("rejects excess precision and enforces Prisma Int boundaries", () => {
  assert.equal(parseProfileNumber("21474836.47", true), 2147483647);
  for (const value of ["21474836.48", "1.001", "-0.01", "1e2"]) {
    assert.throws(() => parseProfileNumber(value, true));
  }
  assert.throws(() => parseProfileNumber("2147483648"));
});

test("requires name and valid email without requiring optional fields", () => {
  const profile = { name: "Example Member", email: "member@example.com", purchasedShareCount: null, monthlyInstallmentAmountPaisa: null };
  assert.equal(validProfile(profile), true);
  assert.equal(validProfile({ ...profile, name: " " }), false);
  assert.equal(validProfile({ ...profile, email: "invalid" }), false);
  assert.equal(validProfile({ ...profile, monthlyInstallmentAmountPaisa: 0.5 }), false);
  assert.equal(validProfile({ ...profile, purchasedShareCount: -1 }), false);
});
