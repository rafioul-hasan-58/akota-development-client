import { NextRequest, NextResponse } from "next/server";

import { isAllowedRequestOrigin } from "@/lib/request-origin";

const COOKIE = "akota_access_token";
const PUBLIC = new Set(["register", "login", "forgot-password", "send-otp", "verify-otp", "reset-password"]);
const POST_ACTIONS = new Set([...PUBLIC, "change-password", "logout"]);
const cookieOptions = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/" };
const failure = (status: number, message: string) => NextResponse.json({ success: false, statusCode: status, message }, { status, headers: { "Cache-Control": "no-store" } });

async function proxy(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const action = path[1];
  const adminProfile = path.length === 4 && path[1] === "users" && /^[a-f\d]{24}$/i.test(path[2]) && path[3] === "profile";
  const usersRoute = path[0] === "users" && (
    (path.length === 1 && request.method === "GET") ||
    (path.length === 2 && /^[a-f\d]{24}$/i.test(path[1]) && ["GET", "PATCH"].includes(request.method)) ||
    (path.length === 3 && /^[a-f\d]{24}$/i.test(path[1]) && ["status", "role"].includes(path[2]) && request.method === "PATCH")
  );
  const paymentsRoute = path[0] === "payments" && (
    (path.length === 1 && request.method === "POST") ||
    (path.length === 2 && path[1] === "preview" && request.method === "POST") ||
    (path.length === 2 && ["me", "recent"].includes(path[1]) && request.method === "GET") ||
    (path.length === 3 && path[1] === "members" && /^[a-f\d]{24}$/i.test(path[2]) && request.method === "GET") ||
    (path.length === 2 && /^[a-f\d]{24}$/i.test(path[1]) && request.method === "DELETE")
  );
  const admissionsRoute = path[0] === "admissions" && (
    (path.length === 2 && path[1] === "me" && request.method === "GET") ||
    (path[1] === "members" && /^[a-f\d]{24}$/i.test(path[2] ?? "") && (
      (path.length === 3 && request.method === "GET") ||
      (path.length === 4 && path[3] === "history" && request.method === "POST") ||
      (path.length === 5 && path[3] === "history" && /^[a-f\d]{24}$/i.test(path[4]) && ["PATCH", "DELETE"].includes(request.method))
    ))
  );
  const allowed = admissionsRoute || paymentsRoute || usersRoute || path[0] === "auth" && (
    (path.length === 2 && ((request.method === "POST" && POST_ACTIONS.has(action)) || (request.method === "GET" && action === "me") || (request.method === "PATCH" && action === "profile"))) ||
    (request.method === "PATCH" && adminProfile)
  );
  if (!allowed) return failure(404, "এই API পাওয়া যায়নি।");
  // The browser calls this same-origin proxy; cookies never reach arbitrary hosts.
  if (request.method !== "GET") {
    const origin = request.headers.get("origin");
    if (!isAllowedRequestOrigin(origin, request.nextUrl.origin, process.env.APP_ALLOWED_ORIGINS)) return failure(403, "অনুমোদিত উৎস থেকে অনুরোধ করুন।");
  }
  if (path[0] === "auth" && action === "logout") {
    const response = NextResponse.json({ success: true, statusCode: 200, message: "Signed out", data: null });
    response.cookies.set(COOKIE, "", { ...cookieOptions, maxAge: 0 });
    response.headers.set("Cache-Control", "no-store");
    return response;
  }
  const token = request.cookies.get(COOKIE)?.value;
  if (!PUBLIC.has(action) && !token) return failure(401, "আবার লগইন করুন।");
  const base = process.env.API_BASE_URL?.trim().replace(/\/+$/, "");
  if (!base) return failure(503, "API সংযোগ এখনো প্রস্তুত নয়। পরে আবার চেষ্টা করুন।");
  try {
    const url = new URL(`${base}/${path.join("/")}`);
    if (paymentsRoute && request.method === "GET") {
      for (const key of action === "recent" ? ["year", "page", "limit"] : ["year"]) {
        const value = request.nextUrl.searchParams.get(key);
        if (value !== null) url.searchParams.set(key, value);
      }
    }
    if (usersRoute && path.length === 1) {
      for (const key of ["search", "role", "status", "page", "limit"]) {
        const value = request.nextUrl.searchParams.get(key);
        if (value !== null) url.searchParams.set(key, value);
      }
    }
    if (!["https:", "http:"].includes(url.protocol)) return failure(503, "API সংযোগের ঠিকানা সঠিক নয়।");
    let body: string | undefined;
    if (["POST", "PATCH"].includes(request.method) && action !== "logout") {
      if (!request.headers.get("content-type")?.includes("application/json")) return failure(400, "JSON তথ্য পাঠান।");
      try { body = JSON.stringify(await request.json()); } catch { return failure(400, "অনুরোধের তথ্য সঠিক নয়।"); }
    }
    const upstream = await fetch(url, {
      method: request.method,
      headers: { "Content-Type": "application/json", ...(!PUBLIC.has(action) && token ? { Authorization: `Bearer ${token}` } : {}) },
      body, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15000),
    });
    const payload = await upstream.json().catch(() => null);
    if (!payload || typeof payload.success !== "boolean") return failure(502, "সার্ভার থেকে সঠিক উত্তর পাওয়া যায়নি।");
    let newToken: string | undefined;
    if (upstream.ok && payload.success && action === "login") {
      newToken = payload.data?.accessToken;
      if (!newToken || typeof newToken !== "string") return failure(502, "লগইনের উত্তর সঠিক নয়।");
      payload.data = { user: payload.data.user };
    }
    const response = NextResponse.json(payload, { status: upstream.status, headers: { "Cache-Control": "no-store" } });
    const retryAfter = upstream.headers.get("retry-after");
    if (retryAfter) response.headers.set("Retry-After", retryAfter);
    if (newToken) response.cookies.set(COOKIE, newToken, cookieOptions);
    if ((upstream.ok && payload.success && ["logout", "change-password", "reset-password"].includes(action)) || (upstream.status === 401 && (admissionsRoute || paymentsRoute || usersRoute || action === "me" || action === "profile" || action === "users" || action === "logout"))) {
      response.cookies.set(COOKIE, "", { ...cookieOptions, maxAge: 0 });
    }
    return response;
  } catch {
    return failure(503, "সার্ভারে সংযোগ করা যাচ্ছে না। কিছুক্ষণ পরে চেষ্টা করুন।");
  }
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
