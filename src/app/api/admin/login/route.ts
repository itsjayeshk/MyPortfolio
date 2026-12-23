import { NextResponse } from "next/server";
import { getClientIp, rateLimit } from "@/lib/security/rate-limit";
import { adminPassword, passwordMatches, sameOrigin } from "@/lib/admin/session";
import { startSession } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return NextResponse.json({ error: "Bad request." }, { status: 403 });
  const password = adminPassword();
  if (!password) {
    return NextResponse.json(
      { error: "Admin is not set up. Add an ADMIN_PASSWORD (10+ characters) environment variable and redeploy." },
      { status: 503 },
    );
  }
  const ip = getClientIp(req.headers);
  const rl = rateLimit(`admin-login:${ip}`, 6, 15 * 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: `Too many attempts. Try again in ${Math.ceil(rl.retryAfterSeconds / 60)} min.` }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const given = typeof (body as { password?: unknown })?.password === "string" ? (body as { password: string }).password : "";
  if (given.length > 200 || !passwordMatches(given, password)) {
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }
  await startSession();
  return NextResponse.json({ ok: true });
}
