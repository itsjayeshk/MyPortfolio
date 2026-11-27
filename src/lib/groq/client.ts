import { findLeak, OFF_TOPIC_MESSAGE } from "@/lib/security/scope";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
/** Fallback only. Set GROQ_MODEL in your environment to the model you want. */
const DEFAULT_MODEL = "llama-3.3-70b-versatile";

export const isGroqConfigured = () => Boolean(process.env.GROQ_API_KEY);

export async function openGroqStream(messages: { role: string; content: string }[], signal?: AbortSignal) {
  return fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || DEFAULT_MODEL,
      messages,
      stream: true,
      temperature: 0.2,
      max_tokens: 500,
    }),
    signal,
  });
}

const HOLDBACK = 40;

/**
 * Converts Groq's server-sent events into a plain text stream and validates the output:
 * if the text looks like a leaked key or internal prompt, the stream is cut and replaced.
 * The last HOLDBACK characters are held back so a leak cannot be shown before it is detected.
 */
export function toValidatedTextStream(upstream: Response): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = upstream.body!.getReader();

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = "";
      let full = "";
      let emitted = 0;
      let done = false;

      const emitSafe = (final: boolean) => {
        const target = final ? full.length : Math.max(emitted, full.length - HOLDBACK);
        if (target > emitted) {
          controller.enqueue(encoder.encode(full.slice(emitted, target)));
          emitted = target;
        }
      };

      try {
        while (!done) {
          const { value, done: d } = await reader.read();
          if (d) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const data = trimmed.slice(5).trim();
            if (data === "[DONE]") {
              done = true;
              break;
            }
            try {
              const json = JSON.parse(data);
              const delta: string | undefined = json.choices?.[0]?.delta?.content;
              if (delta) {
                full += delta;
                if (findLeak(full)) {
                  controller.enqueue(encoder.encode(`\n\n${OFF_TOPIC_MESSAGE}`));
                  await reader.cancel();
                  controller.close();
                  return;
                }
                emitSafe(false);
              }
            } catch {
              // Ignore malformed keep-alive lines.
            }
          }
        }
        emitSafe(true);
        controller.close();
      } catch {
        controller.enqueue(encoder.encode("\n\n[The response was interrupted. Please try again.]"));
        controller.close();
      }
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  });
}
