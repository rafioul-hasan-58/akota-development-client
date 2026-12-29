import test from "node:test";
import assert from "node:assert/strict";
import { parseProfileNumber, validProfile, profilePatch } from "../src/lib/profile.ts";
test("parses whole Bengali and English share counts", () => {
  assert.equal(parseProfileNumber("১২"), 12); assert.equal(parseProfileNumber("0"), 0); assert.equal(parseProfileNumber(""), null);
  for (const value of ["-1", "1.5", "1e3", "Infinity", "2147483648"]) assert.throws(() => parseProfileNumber(value));
});
test("requires name, email and a non-null integer share count", () => {
  const profile = { name: "Member", email: "member@example.com", shares: 1 };
  assert.equal(validProfile(profile), true);
  for (const change of [{ name: " " }, { email: "invalid" }, { shares: null }, { shares: -1 }, { shares: 0.5 }]) assert.equal(validProfile({ ...profile, ...change }), false);
});
test("profile edits use renamed fields and protect membership number", () => {
  const form = new FormData(); form.set("address", "Dhaka"); form.set("nomineePhone", "+8801712345678"); form.set("membershipNumber", "changed"); form.set("shares", "2");
  assert.deepEqual(profilePatch(form, {}, true), { address: "Dhaka", nomineePhone: "+8801712345678", shares: 2 });
  assert.deepEqual(profilePatch(form, {}, false), { address: "Dhaka", nomineePhone: "+8801712345678" });
  form.set("shares", ""); assert.throws(() => profilePatch(form, {}, true));
});
