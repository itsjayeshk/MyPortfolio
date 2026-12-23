import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/** Pure helpers for the admin session. No Next.js imports so they can be unit tested. */

export const SESSION_COOKIE = "admin_session";
export const SESSION_MAX_AGE_S = 60 * 60 * 24 * 7;
export const MIN_PASSWORD_LENGTH = 10;

export function adminPassword(env: NodeJS.ProcessEnv = process.env): string | null {
  const p = env.ADMIN_PASSWORD;
  return p && p.length >= MIN_PASSWORD_LENGTH ? p : null;
}

/** Explicit secret wins. Otherwise derive one from the password, so changing the password signs everyone out. */
export function sessionSecret(env: NodeJS.ProcessEnv = process.env): string | null {
  const explicit = env.ADMIN_SESSION_SECRET;
  if (explicit && explicit.length >= 16) return explicit;
  const p = adminPassword(env);
  return p ? createHash("sha256").update(`admin-session:${p}`).digest("hex") : null;
}

const sign = (payload: string, secret: string) => createHmac("sha256", secret).update(payload).digest("base64url");

export function createToken(secret: string, now = Date.now(), maxAgeS = SESSION_MAX_AGE_S): string {
  const payload = `${now + maxAgeS * 1000}.${randomBytes(12).toString("base64url")}`;
  return `${payload}.${sign(payload, secret)}`;
}

export function verifyToken(token: string | undefined, secret: string | null, now = Date.now()): boolean {
  if (!token || !secret) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const payload = `${parts[0]}.${parts[1]}`;
  const expected = Buffer.from(sign(payload, secret));
  const given = Buffer.from(parts[2]);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  const exp = Number(parts[0]);
  return Number.isFinite(exp) && exp > now;
}

/** Constant-time comparison that does not leak the password length. */
export function passwordMatches(input: string, actual: string | null): boolean {
  if (!actual) return false;
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(actual).digest();
  return timingSafeEqual(a, b);
}

/** CSRF guard for state-changing requests: JSON only, and the Origin (when sent) must match the Host. */
export function sameOrigin(headers: { get(name: string): string | null }): boolean {
  if (!(headers.get("content-type") ?? "").toLowerCase().includes("application/json")) return false;
  const origin = headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === (headers.get("x-forwarded-host") ?? headers.get("host"));
  } catch {
    return false;
  }
}
