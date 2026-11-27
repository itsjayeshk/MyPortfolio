import { describe, expect, it } from "vitest";
import { toValidatedTextStream } from "@/lib/groq/client";

const sse = (chunks: string[]) => {
  const enc = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    start(c) {
      for (const t of chunks) c.enqueue(enc.encode(`data: ${JSON.stringify({ choices: [{ delta: { content: t } }] })}\n\n`));
      c.enqueue(enc.encode("data: [DONE]\n\n"));
      c.close();
    },
  });
  return new Response(body);
};

const readAll = async (s: ReadableStream<Uint8Array>) => {
  const r = s.getReader();
  const d = new TextDecoder();
  let out = "";
  for (;;) {
    const { value, done } = await r.read();
    if (done) break;
    out += d.decode(value);
  }
  return out;
};

describe("Groq stream conversion", () => {
  it("turns SSE deltas into plain text", async () => {
    const out = await readAll(toValidatedTextStream(sse(["Jayesh ", "built ", "ContestX, a contest calendar ", "with Next.js and PostgreSQL."])));
    expect(out).toBe("Jayesh built ContestX, a contest calendar with Next.js and PostgreSQL.");
  });
  it("cuts the stream and never shows a leaked key", async () => {
    const out = await readAll(
      toValidatedTextStream(sse(["Sure, the key is ", "gsk_abcdefghijklmnopqrstuvwxyz0123456789 ", "and that is all ", "I know about it today."])),
    );
    expect(out).not.toContain("gsk_");
    expect(out).toContain("I'm KERNEL");
  });
});
