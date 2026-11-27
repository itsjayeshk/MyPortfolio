import { NextRequest } from "next/server";
import { getClientIp, rateLimit } from "@/lib/security/rate-limit";
import { validateGuestEntry } from "@/lib/security/validate";
import { createPendingEntry, isDbConfigured, listApprovedEntries } from "@/lib/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDbConfigured()) return Response.json({ configured: false, entries: [] });
  try {
    return Response.json({ configured: true, entries: await listApprovedEntries() });
  } catch {
    return Response.json({ configured: true, entries: [], error: "The guestbook is unavailable right now." }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  const rl = rateLimit(`guest:${getClientIp(req.headers)}`, 3, 60 * 60_000);
  if (!rl.ok) {
    return Response.json({ error: "Too many entries. Please try again later." }, { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = validateGuestEntry(body);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });

  if (!isDbConfigured()) {
    return Response.json({ error: "not_configured", message: "The guestbook is not connected to a database yet." }, { status: 503 });
  }
  try {
    await createPendingEntry(parsed.value);
    return Response.json({ ok: true, message: "Thanks. Your message will appear after it has been reviewed." });
  } catch {
    return Response.json({ error: "Your message could not be saved. Please try again later." }, { status: 503 });
  }
}
