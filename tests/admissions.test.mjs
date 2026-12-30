import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import { createRequire } from "node:module";
import { isAllowedRequestOrigin } from "../src/lib/request-origin.ts";

const requireDependency = createRequire(import.meta.url);
function load(path, dependencies = {}) {
  const code = ts.transpileModule(fs.readFileSync(path, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const compiled = { exports: {} };
  new Function("require", "module", "exports", code)(name => dependencies[name], compiled, compiled.exports);
  return compiled.exports;
}
const calculation = load("src/lib/payment-calculation.ts");
const moduleWith = api => load("src/lib/admissions.ts", { "./api": { api }, "./payment-calculation": calculation });
const payment = { id: "abcdef0123456789abcdef01", amount: 5000, method: "CASH", paidOn: "2026-12-30T04:00:37.123Z", receivedBy: "admin", receiver: { id: "admin", name: "Cashier" } };

test("admission amounts accept Bengali digits and enforce whole positive amounts and remaining balance", () => {
  const { admissionInput } = moduleWith();
  assert.deepEqual(admissionInput("৫০০০", "CASH", "", 29500), { amount: 5000, method: "CASH" });
  assert.deepEqual(admissionInput("29500", "BANK", "", 29500), { amount: 29500, method: "BANK" });
  for (const invalid of ["", "0", "-1", "1.5", "1e3", "Infinity", "5001"]) {
    assert.throws(() => admissionInput(invalid, "CASH", "", 5000));
  }
  assert.throws(() => admissionInput("29501", "CASH", "", 50000));
  assert.throws(() => admissionInput("1", "INVALID", "", 100));
  assert.throws(() => admissionInput("1", "CASH", "", 0));
});

test("admission corrections send changed fields only and retain unchanged timestamp precision and receiver", () => {
  const { admissionInput, admissionLocalTime } = moduleWith();
  assert.equal(admissionLocalTime(payment.paidOn), "2026-12-30T10:00");
  assert.deepEqual(admissionInput("5000", "CASH", "2026-12-30T10:00", 24500, payment), {});
  assert.deepEqual(admissionInput("4000", "BKASH", "2026-12-30T10:00", 24500, payment), { amount: 4000, method: "BKASH" });
  assert.deepEqual(admissionInput("6000", "CASH", "2026-12-30T10:00", 1000, payment), { amount: 6000 });
  assert.throws(() => admissionInput("6001", "CASH", "2026-12-30T10:00", 1000, payment));
  assert.throws(() => admissionInput("5000", "CASH", "", 24500, payment));
  assert.deepEqual(admissionInput("5000", "CASH", "2026-12-31T10:00", 24500, payment), { paidOn: "2026-12-31T04:00:00.000Z" });
  assert.throws(() => admissionInput("1", "CASH", "2026-02-30T10:00", 29500));
});

test("admissions API uses history IDs for corrections and sends bodyless deletes", async () => {
  const calls = [];
  const { admissionsApi } = moduleWith(async (...args) => { calls.push(args); return { data: {} }; });
  await admissionsApi.own();
  await admissionsApi.member("member");
  await admissionsApi.create("member", { amount: 5000, method: "CASH" });
  await admissionsApi.update("member", payment.id, { amount: 4000 });
  await admissionsApi.delete("member", payment.id);
  assert.deepEqual(calls, [
    ["/admissions/me"],
    ["/admissions/members/member"],
    ["/admissions/members/member/history", "POST", { amount: 5000, method: "CASH" }],
    [`/admissions/members/member/history/${payment.id}`, "PATCH", { amount: 4000 }],
    [`/admissions/members/member/history/${payment.id}`, "DELETE"],
  ]);
});

test("recent admissions bounds concurrency, includes backdated new entries, and exposes partial failures", async () => {
  let running = 0, peak = 0;
  const members = Array.from({ length: 9 }, (_, index) => ({ id: String(index), name: `Member ${index}` }));
  const { recentAdmissions } = moduleWith(async path => {
    running++; peak = Math.max(peak, running);
    await new Promise(resolve => setTimeout(resolve, 2));
    running--;
    const id = path.split("/").at(-1);
    if (id === "3") throw new Error("unavailable");
    return { data: { history: [{ ...payment, id: id.padStart(24, "0"), paidOn: id === "8" ? "2025-01-01" : "2026-12-30" }] } };
  });
  const result = await recentAdmissions(members);
  assert.ok(peak <= 4);
  assert.equal(result.items.length, 8);
  assert.equal(result.items[0].member.id, "8");
  assert.deepEqual(result.failed, ["Member 3"]);
  assert.deepEqual(await recentAdmissions(members, () => true), { items: [], failed: [] });
});

test("admission proxy forwards all supported routes with JWT, preserves conflicts, and rejects invalid routes", async t => {
  const next = requireDependency("next/server");
  const route = load("src/app/api/backend/[...path]/route.ts", { "next/server": next, "@/lib/request-origin": { isAllowedRequestOrigin } });
  const originalBase = process.env.API_BASE_URL;
  process.env.API_BASE_URL = "https://backend.example.test/api/v1";
  t.after(() => { if (originalBase === undefined) delete process.env.API_BASE_URL; else process.env.API_BASE_URL = originalBase; });
  let status = 200;
  const fetchMock = t.mock.method(globalThis, "fetch", async () => Response.json({ success: status === 200, statusCode: status, data: { remainingAmount: 24500, history: [payment] }, message: "Admission data changed" }, { status }));
  const member = "0123456789abcdef01234567";
  const headers = { cookie: "akota_access_token=test-token", origin: "https://client.example.test", "Content-Type": "application/json" };
  async function call(method, path, body, extraHeaders = headers) {
    const request = new next.NextRequest(`https://client.example.test/api/backend/${path}`, { method, headers: extraHeaders, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    return route[method](request, { params: Promise.resolve({ path: path.split("/") }) });
  }
  const cases = [
    ["GET", "admissions/me"],
    ["GET", `admissions/members/${member}`],
    ["POST", `admissions/members/${member}/history`, { amount: 5000, method: "CASH" }],
    ["PATCH", `admissions/members/${member}/history/${payment.id}`, { amount: 4000 }],
    ["DELETE", `admissions/members/${member}/history/${payment.id}`],
  ];
  for (const [method, path, body] of cases) {
    assert.equal((await call(method, path, body)).status, 200);
    const [url, options] = fetchMock.mock.calls.at(-1).arguments;
    assert.equal(String(url), `https://backend.example.test/api/v1/${path}`);
    assert.equal(options.headers.Authorization, "Bearer test-token");
    assert.equal(options.headers["Content-Type"], "application/json");
    assert.equal(options.body, body === undefined ? undefined : JSON.stringify(body));
  }
  assert.equal((await call("GET", "admissions/me", undefined, {})).status, 401);
  assert.equal((await call("POST", `admissions/members/${member}/history`, { amount: 1 }, { ...headers, origin: "https://untrusted.test" })).status, 403);
  assert.equal((await call("DELETE", "admissions/me")).status, 404);
  assert.equal((await call("PATCH", `admissions/members/${member}/history/not-an-id`, { amount: 1 })).status, 404);
  assert.equal(fetchMock.mock.callCount(), cases.length);
  status = 409;
  const conflict = await call("PATCH", `admissions/members/${member}/history/${payment.id}`, { amount: 5000 });
  assert.equal(conflict.status, 409);
  assert.equal((await conflict.json()).message, "Admission data changed");
  status = 401;
  const expired = await call("GET", "admissions/me");
  assert.equal(expired.status, 401);
  assert.match(expired.headers.get("set-cookie"), /akota_access_token=;/);
});
