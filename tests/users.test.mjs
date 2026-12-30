import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import { createRequire } from "node:module";
import { isAllowedRequestOrigin } from "../src/lib/request-origin.ts";

const requireDependency = createRequire(import.meta.url);

test("recent deposits proxy forwards pagination and requires authentication", async t => {
  const next = requireDependency("next/server");
  const route = load("src/app/api/backend/[...path]/route.ts", { "next/server": next, "@/lib/request-origin": { isAllowedRequestOrigin } });
  const originalBase = process.env.API_BASE_URL;
  process.env.API_BASE_URL = "https://backend.example.test/api/v1";
  t.after(() => { if (originalBase === undefined) delete process.env.API_BASE_URL; else process.env.API_BASE_URL = originalBase; });
  const payload = { success: true, statusCode: 200, data: { items: [], total: 0, page: 2, limit: 20, totalPages: 0 } };
  const fetchMock = t.mock.method(globalThis, "fetch", async () => Response.json(payload));
  const url = "https://client.example.test/api/backend/payments/recent?year=2027&page=2&limit=20&ignored=true";
  const context = { params: Promise.resolve({ path: ["payments", "recent"] }) };
  const denied = await route.GET(new next.NextRequest(url), context);
  assert.equal(denied.status, 401);
  assert.equal(fetchMock.mock.callCount(), 0);
  const response = await route.GET(new next.NextRequest(url, { headers: { cookie: "akota_access_token=test-token" } }), context);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), payload);
  const [upstream, options] = fetchMock.mock.calls[0].arguments;
  assert.equal(String(upstream), "https://backend.example.test/api/v1/payments/recent?year=2027&page=2&limit=20");
  assert.equal(options.headers.Authorization, "Bearer test-token");
  assert.equal(options.cache, "no-store");
});

function load(path, dependencies) {
  const code = ts.transpileModule(fs.readFileSync(path, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const compiled = { exports: {} };
  new Function("require", "module", "exports", code)(name => dependencies[name], compiled, compiled.exports);
  return compiled.exports;
}

test("only super admins can change another non-super-admin role", () => {
  const { canManageUserRole } = load("src/lib/users.ts", { "./api": {} });
  const target = { id: "member", role: "USER" };
  assert.equal(canManageUserRole(null, target), false);
  assert.equal(canManageUserRole({ id: "admin", role: "ADMIN" }, target), false);
  assert.equal(canManageUserRole({ id: "user", role: "USER" }, target), false);
  assert.equal(canManageUserRole({ id: "super", role: "SUPER_ADMIN" }, target), true);
  assert.equal(canManageUserRole({ id: "super", role: "SUPER_ADMIN" }, { ...target, role: "ADMIN" }), true);
  assert.equal(canManageUserRole({ id: "super", role: "SUPER_ADMIN" }, { ...target, role: "SUPER_ADMIN" }), false);
  assert.equal(canManageUserRole({ id: "member", role: "SUPER_ADMIN" }, target), false);
});

test("role updates send only role to the authenticated role endpoint", async t => {
  const calls = [];
  const { usersApi } = load("src/lib/users.ts", { "./api": { api: async (...args) => { calls.push(args); return { data: {} }; } } });
  const id = "0123456789abcdef01234567";
  await usersApi.setRole(id, "ADMIN");
  assert.deepEqual(calls, [[`/users/${id}/role`, "PATCH", { role: "ADMIN" }]]);
  const next = requireDependency("next/server");
  const route = load("src/app/api/backend/[...path]/route.ts", { "next/server": next, "@/lib/request-origin": { isAllowedRequestOrigin } });
  const originalBase = process.env.API_BASE_URL;
  process.env.API_BASE_URL = "https://backend.example.test/api/v1";
  t.after(() => { if (originalBase === undefined) delete process.env.API_BASE_URL; else process.env.API_BASE_URL = originalBase; });
  const fetchMock = t.mock.method(globalThis, "fetch", async () => Response.json({ success: true, statusCode: 200, data: { id, role: "ADMIN" } }));
  const response = await route.PATCH(new next.NextRequest(`https://client.example.test/api/backend/users/${id}/role`, { method: "PATCH", headers: { cookie: "akota_access_token=test-token", origin: "https://client.example.test", "Content-Type": "application/json" }, body: JSON.stringify({ role: "ADMIN" }) }), { params: Promise.resolve({ path: ["users", id, "role"] }) });
  assert.equal(response.status, 200);
  const [url, options] = fetchMock.mock.calls[0].arguments;
  assert.equal(String(url), `https://backend.example.test/api/v1/users/${id}/role`);
  assert.equal(options.headers.Authorization, "Bearer test-token");
  assert.deepEqual(JSON.parse(options.body), { role: "ADMIN" });
});
test("users list exhausts pagination before share/date filtering and includes terminated accounts", async () => {
  const records = [
    { id: "1", name: "Older", email: "one@example.com", shares: 2, createdAt: "2024-01-01", status: "ACTIVE" },
    { id: "2", name: "Newer", email: "two@example.com", shares: 2, createdAt: "2025-01-01", status: "ACTIVE" },
    { id: "3", name: "Deleted", email: "three@example.com", shares: 2, createdAt: "2026-01-01", status: "TERMINATED" },
  ];
  const calls = [];
  const { usersApi, filterUsers } = load("src/lib/users.ts", { "./api": { api: async path => { calls.push(path); const page = Number(new URL(path, "https://example.test").searchParams.get("page")); return { data: { items: [records[page - 1]], totalPages: 3 } }; } } });
  const users = await usersApi.listAll();
  assert.equal(calls.length, 3);
  assert.equal(users.length, 3);
  assert.deepEqual(filterUsers(users, "", "2", true).map(user => user.id), ["3", "2", "1"]);
  assert.deepEqual(filterUsers(users, "", "2", false).map(user => user.id), ["1", "2", "3"]);
  assert.deepEqual(filterUsers(users, "two@", "2", true).map(user => user.id), ["2"]);
  assert.equal(filterUsers(users, "", "1", true).length, 0);
  assert.equal(filterUsers([{ ...records[0], shares: null }], "", "0", true).length, 0);
});

test("user proxy forwards pagination and supports authenticated payment deletion", async t => {
  const next = requireDependency("next/server");
  const route = load("src/app/api/backend/[...path]/route.ts", { "next/server": next, "@/lib/request-origin": { isAllowedRequestOrigin } });
  const originalBase = process.env.API_BASE_URL;
  process.env.API_BASE_URL = "https://backend.example.test/api";
  t.after(() => { if (originalBase === undefined) delete process.env.API_BASE_URL; else process.env.API_BASE_URL = originalBase; });
  const fetchMock = t.mock.method(globalThis, "fetch", async () => new Response(JSON.stringify({ success: true, data: {}, statusCode: 200 }), { status: 200, headers: { "Content-Type": "application/json" } }));
  const headers = { cookie: "akota_access_token=test-token", origin: "https://client.example.test" };
  const list = await route.GET(new next.NextRequest("https://client.example.test/api/backend/users?status=ALL&page=2&limit=100&unexpected=ignored", { headers }), { params: Promise.resolve({ path: ["users"] }) });
  assert.equal(list.status, 200);
  const forwarded = new URL(fetchMock.mock.calls[0].arguments[0]);
  assert.equal(forwarded.searchParams.get("page"), "2");
  assert.equal(forwarded.searchParams.get("status"), "ALL");
  assert.equal(forwarded.searchParams.has("unexpected"), false);
  const id = "0123456789abcdef01234567";
  const deleted = await route.DELETE(new next.NextRequest(`https://client.example.test/api/backend/payments/${id}`, { method: "DELETE", headers }), { params: Promise.resolve({ path: ["payments", id] }) });
  assert.equal(deleted.status, 200);
  assert.equal(fetchMock.mock.calls[1].arguments[1].body, undefined);
  assert.equal(fetchMock.mock.calls[1].arguments[1].headers.Authorization, "Bearer test-token");
  const status = await route.PATCH(new next.NextRequest(`https://client.example.test/api/backend/users/${id}/status`, { method: "PATCH", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ status: "TERMINATED" }) }), { params: Promise.resolve({ path: ["users", id, "status"] }) });
  assert.equal(status.status, 200);
  assert.equal(new URL(fetchMock.mock.calls[2].arguments[0]).pathname, `/api/users/${id}/status`);
  assert.deepEqual(JSON.parse(fetchMock.mock.calls[2].arguments[1].body), { status: "TERMINATED" });
  assert.equal(fetchMock.mock.calls[2].arguments[1].headers["Content-Type"], "application/json");
  assert.equal(fetchMock.mock.calls[2].arguments[1].headers.Authorization, "Bearer test-token");
  const wrongMethod = await route.DELETE(new next.NextRequest(`https://client.example.test/api/backend/users/${id}/status`, { method: "DELETE", headers }), { params: Promise.resolve({ path: ["users", id, "status"] }) });
  assert.equal(wrongMethod.status, 404);
  const noSession = await route.GET(new next.NextRequest("https://client.example.test/api/backend/users"), { params: Promise.resolve({ path: ["users"] }) });
  assert.equal(noSession.status, 401);
  const badOrigin = await route.DELETE(new next.NextRequest(`https://client.example.test/api/backend/payments/${id}`, { method: "DELETE", headers: { ...headers, origin: "https://untrusted.example.test" } }), { params: Promise.resolve({ path: ["payments", id] }) });
  assert.equal(badOrigin.status, 403);
  const invalid = await route.DELETE(new next.NextRequest("https://client.example.test/api/backend/users/all", { method: "DELETE", headers }), { params: Promise.resolve({ path: ["users", "all"] }) });
  assert.equal(invalid.status, 404);
  assert.equal(fetchMock.mock.callCount(), 3);
});

test("access permissions hide self and super admins", () => {
  const { canManageUserAccess } = load("src/lib/users.ts", { "./api": {} });
  const member = { id: "member", role: "USER", status: "ACTIVE" };
  const admin = { id: "admin", role: "ADMIN" };
  const superAdmin = { id: "super", role: "SUPER_ADMIN" };
  assert.equal(canManageUserAccess(admin, member), true);
  assert.equal(canManageUserAccess(admin, { ...member, status: "TERMINATED" }), true);
  assert.equal(canManageUserAccess(admin, { ...member, role: "ADMIN" }), false);
  assert.equal(canManageUserAccess(superAdmin, { ...member, role: "ADMIN" }), true);
  for (const actor of [admin, superAdmin]) {
    assert.equal(canManageUserAccess(actor, { ...member, id: actor.id }), false);
    assert.equal(canManageUserAccess(actor, { ...member, role: "SUPER_ADMIN" }), false);
  }
  assert.equal(canManageUserAccess(null, member), false);
  assert.equal(canManageUserAccess({ id: "another", role: "USER" }, member), false);
});

test("status changes use PATCH with explicit status", async () => {
  const calls = [];
  const { usersApi } = load("src/lib/users.ts", { "./api": { api: async (...args) => { calls.push(args); return { data: {} }; } } });
  await usersApi.setStatus("target", "TERMINATED");
  await usersApi.setStatus("target", "ACTIVE");
  assert.deepEqual(calls, [
    ["/users/target/status", "PATCH", { status: "TERMINATED" }],
    ["/users/target/status", "PATCH", { status: "ACTIVE" }],
  ]);
});

test("known user-action failures give distinct recovery messages", () => {
  class ApiError extends Error { constructor(status) { super("Backend error"); this.status = status; } }
  const { userActionError } = load("src/lib/users.ts", { "./api": { ApiError, errorMessage: error => error.message } });
  const messages = [400, 401, 403, 404, 409].map(status => userActionError(new ApiError(status)));
  assert.equal(new Set(messages).size, 5);
  assert.ok(messages.every(message => message !== "Backend error"));
  assert.equal(userActionError(new Error("Network unavailable")), "Network unavailable");
});

test("payment proxy forwards year, authenticated JSON and bodyless corrections", async t => {
  const next = requireDependency("next/server");
  const route = load("src/app/api/backend/[...path]/route.ts", { "next/server": next, "@/lib/request-origin": { isAllowedRequestOrigin } });
  const original = process.env.API_BASE_URL;
  process.env.API_BASE_URL = "https://backend.example.test/api/v1";
  t.after(() => { if (original === undefined) delete process.env.API_BASE_URL; else process.env.API_BASE_URL = original; });
  const upstream = t.mock.method(globalThis, "fetch", async () => new Response(JSON.stringify({ success: true, data: {}, statusCode: 200 }), { status: 200 }));
  const headers = { cookie: "akota_access_token=token", origin: "https://client.example.test", "Content-Type": "application/json" };
  const response = await route.GET(new next.NextRequest("https://client.example.test/api/backend/payments/me?year=2026&ignored=1", { headers }), { params: Promise.resolve({ path: ["payments", "me"] }) });
  assert.equal(response.status, 200);
  const url = new URL(upstream.mock.calls[0].arguments[0]);
  assert.equal(url.searchParams.get("year"), "2026"); assert.equal(url.searchParams.has("ignored"), false);
  const body = { userId: "0123456789abcdef01234567", year: 2026, months: [1, 2], method: "CASH", paidOn: "2026-01-01T00:00:00Z" };
  await route.POST(new next.NextRequest("https://client.example.test/api/backend/payments", { method: "POST", headers, body: JSON.stringify(body) }), { params: Promise.resolve({ path: ["payments"] }) });
  assert.deepEqual(JSON.parse(upstream.mock.calls[1].arguments[1].body), body);
  assert.equal(upstream.mock.calls[1].arguments[1].headers.Authorization, "Bearer token");
  const denied = await route.POST(new next.NextRequest("https://client.example.test/api/backend/payments", { method: "POST", headers: { ...headers, origin: "https://attacker.example" }, body: JSON.stringify(body) }), { params: Promise.resolve({ path: ["payments"] }) });
  assert.equal(denied.status, 403); assert.equal(upstream.mock.callCount(), 2);
});

test("logout clears the HttpOnly cookie without contacting the backend", async t => {
  const next = requireDependency("next/server");
  const route = load("src/app/api/backend/[...path]/route.ts", { "next/server": next, "@/lib/request-origin": { isAllowedRequestOrigin } });
  const upstream = t.mock.method(globalThis, "fetch", async () => { throw new Error("Backend unavailable"); });
  const result = await route.POST(new next.NextRequest("https://client.example.test/api/backend/auth/logout", { method: "POST", headers: { origin: "https://client.example.test", cookie: "akota_access_token=token" } }), { params: Promise.resolve({ path: ["auth", "logout"] }) });
  assert.equal(result.status, 200); assert.match(result.headers.get("set-cookie"), /akota_access_token=;.*Max-Age=0/i);
  assert.match(result.headers.get("set-cookie"), /HttpOnly/i); assert.equal(upstream.mock.callCount(), 0);
});
