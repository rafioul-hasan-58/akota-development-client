// Trust explicit public origins behind reverse proxies, not forwarded headers.
export function isAllowedRequestOrigin(origin: string | null, requestOrigin: string, configuredOrigins = "https://akota.sourob.com"): boolean {
  if (!origin || origin === "null") return false;
  try {
    const parsed = new URL(origin);
    if (!["http:", "https:"].includes(parsed.protocol) || parsed.origin !== origin) return false;
    const allowed = new Set([requestOrigin]);
    for (const entry of configuredOrigins.split(",")) {
      const value = entry.trim();
      if (!value) continue;
      try {
        const url = new URL(value);
        if (["http:", "https:"].includes(url.protocol) && !url.username && !url.password && url.pathname === "/" && !url.search && !url.hash) allowed.add(url.origin);
      } catch { /* Invalid entries must not allow untrusted origins. */ }
    }
    return allowed.has(origin);
  } catch {
    return false;
  }
}
