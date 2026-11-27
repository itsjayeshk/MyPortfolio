import { NextRequest } from "next/server";
import { getClientIp, rateLimit } from "@/lib/security/rate-limit";
import { validateContact } from "@/lib/security/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const isConfigured = () =>
  Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL && process.env.CONTACT_FROM_EMAIL);

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const rl = rateLimit(`contact:${ip}`, 3, 60 * 60_000);
  if (!rl.ok) {
    return Response.json({ error: "Too many messages. Please try again later." }, { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = validateContact(body);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });

  // Be honest when email delivery is not set up: never report a send that did not happen.
  if (!isConfigured()) {
    return Response.json(
      { error: "not_configured", message: "The contact form is not connected to email yet. Please email me directly." },
      { status: 503 },
    );
  }

  const { name, email, message } = parsed.value;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL,
        to: [process.env.CONTACT_TO_EMAIL],
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(String(res.status));
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Your message could not be sent. Please email me directly." }, { status: 502 });
  }
}
