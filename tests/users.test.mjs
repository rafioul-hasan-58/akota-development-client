import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import { createRequire } from "node:module";
import { isAllowedRequestOrigin } from "../src/lib/request-origin.ts";

const requireDependency = createRequire(import.meta.url);
function load(path, dependencies) {
  const code = ts.transpileModule(fs.readFileSync(path, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const compiled = { exports: {} };
  new Function("require", "module", "exports", code)(name => dependencies[name], compiled, compiled.exports);
  return compiled.exports;
}
test("users list exhausts pagination before share/date filtering and hides deactivated cards", async () => {
  const records = [
    { id: "1", name: "Older", email: "one@example.com", purchasedShareCount: 2, createdAt: "2024-01-01", deletedAt: null },
    { id: "2", name: "Newer", email: "two@example.com", purchasedShareCount: 2, createdAt: "2025-01-01", deletedAt: null },
    { id: "3", name: "Deleted", email: "three@example.com", purchasedShareCount: 2, createdAt: "2026-01-01", deletedAt: "2026-02-01" },
  ];
  const calls = [];
  const { usersApi, filterUsers } = load("src/lib/users.ts", { "./api": { api: async path => { calls.push(path); const page = Number(new URL(path, "https://example.test").searchParams.get("page")); return { data: { items: [records[page - 1]], totalPages: 3 } }; } } });
  const users = await usersApi.listAll();
  assert.equal(calls.length, 3);
  assert.equal(users.length, 3);
  assert.deepEqual(filterUsers(users, "", "2", true).map(user => user.id), ["2", "1"]);
  assert.deepEqual(filterUsers(users, "", "2", false).map(user => user.id), ["1", "2"]);
  assert.deepEqual(filterUsers(users, "two@", "2", true).map(user => user.id), ["2"]);
  assert.equal(filterUsers(users, "", "1", true).length, 0);
  assert.equal(filterUsers([{ ...records[0], purchasedShareCount: null }], "", "0", true).length, 0);
});

test("user proxy forwards pagination and supports authenticated bodyless soft delete", async t => {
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
  const deleted = await route.DELETE(new next.NextRequest(`https://client.example.test/api/backend/users/${id}`, { method: "DELETE", headers }), { params: Promise.resolve({ path: ["users", id] }) });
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
  const badOrigin = await route.DELETE(new next.NextRequest(`https://client.example.test/api/backend/users/${id}`, { method: "DELETE", headers: { ...headers, origin: "https://untrusted.example.test" } }), { params: Promise.resolve({ path: ["users", id] }) });
  assert.equal(badOrigin.status, 403);
  const invalid = await route.DELETE(new next.NextRequest("https://client.example.test/api/backend/users/all", { method: "DELETE", headers }), { params: Promise.resolve({ path: ["users", "all"] }) });
  assert.equal(invalid.status, 404);
  assert.equal(fetchMock.mock.callCount(), 3);
});

test("access permissions hide self, super admins and deleted users", () => {
  const { canManageUserAccess } = load("src/lib/users.ts", { "./api": {} });
  const member = { id: "member", role: "USER", deletedAt: null, status: "ACTIVE" };
  const admin = { id: "admin", role: "ADMIN" };
  const superAdmin = { id: "super", role: "SUPER_ADMIN" };
  assert.equal(canManageUserAccess(admin, member), true);
  assert.equal(canManageUserAccess(admin, { ...member, status: "TERMINATED" }), true);
  assert.equal(canManageUserAccess(admin, { ...member, role: "ADMIN" }), false);
  assert.equal(canManageUserAccess(superAdmin, { ...member, role: "ADMIN" }), true);
  for (const actor of [admin, superAdmin]) {
    assert.equal(canManageUserAccess(actor, { ...member, id: actor.id }), false);
    assert.equal(canManageUserAccess(actor, { ...member, role: "SUPER_ADMIN" }), false);
    assert.equal(canManageUserAccess(actor, { ...member, deletedAt: "2026-12-29" }), false);
  }
  assert.equal(canManageUserAccess(null, member), false);
  assert.equal(canManageUserAccess({ id: "another", role: "USER" }, member), false);
});

test("status changes use PATCH with explicit status; deletion has no body", async () => {
  const calls = [];
  const { usersApi } = load("src/lib/users.ts", { "./api": { api: async (...args) => { calls.push(args); return { data: {} }; } } });
  await usersApi.setStatus("target", "TERMINATED");
  await usersApi.setStatus("target", "ACTIVE");
  await usersApi.delete("target");
  assert.deepEqual(calls, [
    ["/users/target/status", "PATCH", { status: "TERMINATED" }],
    ["/users/target/status", "PATCH", { status: "ACTIVE" }],
    ["/users/target", "DELETE"],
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
