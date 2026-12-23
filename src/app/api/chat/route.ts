import { NextRequest } from "next/server";
import { getClientIp, rateLimit } from "@/lib/security/rate-limit";
import { LIMITS, validateChatBody } from "@/lib/security/validate";
import { classifyScope, OFF_TOPIC_MESSAGE, UNSUPPORTED_MESSAGE } from "@/lib/security/scope";
import { retrieve } from "@/lib/rag/retrieve";
import { buildKnowledge } from "@/lib/rag/knowledge";
import { getContent } from "@/lib/content";
import { buildMessages } from "@/lib/rag/prompt";
import { isGroqConfigured, openGroqStream, toValidatedTextStream } from "@/lib/groq/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const textResponse = (text: string, extra: Record<string, string> = {}) =>
  new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", ...extra },
  });

const jsonError = (error: string, status: number, headers: Record<string, string> = {}) =>
  Response.json({ error }, { status, headers });

export async function POST(req: NextRequest) {
  // 1. Size limit before reading the body.
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > LIMITS.chatBodyBytes) return jsonError("Request too large.", 413);

  // 2. Rate limits: per visitor and global.
  const ip = getClientIp(req.headers);
  const perIp = rateLimit(`chat:${ip}`, 15, 10 * 60_000);
  if (!perIp.ok) {
    return jsonError("You are sending messages too quickly. Please wait a moment.", 429, {
      "Retry-After": String(perIp.retryAfterSeconds),
    });
  }
  if (!rateLimit("chat:global", 400, 60 * 60_000).ok) {
    return jsonError("KERNEL is busy right now. Please try again later.", 429);
  }

  // 3. Parse and validate.
  let raw: unknown;
  try {
    const text = await req.text();
    if (text.length > LIMITS.chatBodyBytes) return jsonError("Request too large.", 413);
    raw = JSON.parse(text);
  } catch {
    return jsonError("Invalid request.", 400);
  }
  const parsed = validateChatBody(raw);
  if (!parsed.ok) return jsonError(parsed.error, 400);
  const messages = parsed.value;
  const last = messages[messages.length - 1].content;

  // 4. Retrieval (also used for the scope check). Use the last two user turns so follow-ups still match.
  const userTurns = messages.filter((m) => m.role === "user");
  const query = userTurns.slice(-2).map((m) => m.content).join(" ");
  const knowledge = buildKnowledge(await getContent());
  const hits = retrieve(query, 5, knowledge);

  // 5. Scope classification before any model call.
  const scope = classifyScope(last, { priorTurns: messages.length - 1, retrievalHit: hits.length > 0 });
  if (scope === "injection" || scope === "off_topic") {
    return textResponse(OFF_TOPIC_MESSAGE, { "X-Kernel-Mode": "refusal" });
  }

  // 6. Retrieval relevance check: no supporting context means no model call.
  let chunks = hits.map((h) => h.chunk);
  if (scope === "greeting") chunks = knowledge.filter((c) => c.id === "profile");
  if (chunks.length === 0) return textResponse(UNSUPPORTED_MESSAGE, { "X-Kernel-Mode": "unsupported" });

  // 7. Model call.
  if (!isGroqConfigured()) return jsonError("not_configured", 503);

  let upstream: Response;
  try {
    upstream = await openGroqStream(buildMessages(messages, chunks), req.signal);
  } catch {
    return jsonError("KERNEL could not reach its language model. Please try again.", 502);
  }
  if (!upstream.ok || !upstream.body) {
    // Never forward provider error bodies: they can contain internal details.
    return jsonError("KERNEL is unavailable right now. Please try again shortly.", 502);
  }

  const sources = chunks.map((c) => ({ title: c.title, href: c.href }));
  const unique = Array.from(new Map(sources.map((s) => [s.href, s])).values());
  return new Response(toValidatedTextStream(upstream), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Kernel-Sources": encodeURIComponent(JSON.stringify(unique)),
    },
  });
}
