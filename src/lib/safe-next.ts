// Only same site paths may be used as a redirect destination.
// Rejects protocol relative forms ("//x", "/\x") and control characters,
// which browsers strip before resolving ("/\t/evil.com" becomes "//evil.com").
export function safeNext(v: unknown, fallback = "/account"): string {
  const s = typeof v === "string" ? v : "";
  if (!s.startsWith("/") || s.length > 512) return fallback;
  if (/[\\\u0000-\u001f\u007f]/.test(s)) return fallback;
  try {
    const base = "https://exjet.invalid";
    const u = new URL(s, base);
    if (u.origin !== base) return fallback;
    return u.pathname + u.search + u.hash;
  } catch {
    return fallback;
  }
}
