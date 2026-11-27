"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Copy, RotateCcw } from "lucide-react";
import { track } from "@/lib/analytics";

interface Source {
  title: string;
  href: string;
}
interface Msg {
  id: number;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  error?: boolean;
}

export const SUGGESTED_PROMPTS = [
  "Who is Jayesh?",
  "What projects has he built?",
  "Explain ContestX.",
  "What is his experience with RAG?",
  "What technologies does he use?",
  "Where can I find his resume?",
  "How can I contact him?",
];

const WELCOME =
  "I'm KERNEL, Jayesh's personal AI assistant. Ask me about his background, projects, skills, experience and professional journey.";

export default function ChatPanel() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);
  const nextId = useRef(1);
  const abortRef = useRef<AbortController | null>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    setInput("");

    const userMsg: Msg = { id: nextId.current++, role: "user", content };
    const botId = nextId.current++;
    const history = [...messages.filter((m) => !m.error), userMsg];
    setMessages([...messages, userMsg, { id: botId, role: "assistant", content: "" }]);
    setBusy(true);
    track("kernel_message");

    const controller = new AbortController();
    abortRef.current = controller;
    const patch = (p: Partial<Msg>) => setMessages((prev) => prev.map((m) => (m.id === botId ? { ...m, ...p } : m)));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: history.slice(-8).map((m) => ({ role: m.role, content: m.content.slice(0, 600) })),
        }),
      });

      if (!res.ok) {
        let message = "Something went wrong. Please try again.";
        try {
          const j = (await res.json()) as { error?: string };
          if (j.error === "not_configured") message = "KERNEL is not connected to its language model yet. The site owner needs to add a Groq API key.";
          else if (j.error) message = j.error;
        } catch {
          /* keep default message */
        }
        patch({ content: message, error: true });
        return;
      }

      const header = res.headers.get("X-Kernel-Sources");
      let sources: Source[] | undefined;
      if (header) {
        try {
          sources = JSON.parse(decodeURIComponent(header)) as Source[];
        } catch {
          sources = undefined;
        }
      }

      const reader = res.body?.getReader();
      if (!reader) {
        patch({ content: await res.text(), sources });
        return;
      }
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        patch({ content: acc });
      }
      patch({ content: acc || "I cannot confirm this from Jayesh's available information.", sources });
    } catch (e) {
      if ((e as Error).name !== "AbortError") patch({ content: "Connection lost. Please try again.", error: true });
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    abortRef.current?.abort();
    setMessages([]);
    setInput("");
    setBusy(false);
  };

  const copy = async (m: Msg) => {
    try {
      await navigator.clipboard.writeText(m.content);
      setCopied(m.id);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      /* clipboard may be blocked; nothing else to do */
    }
  };

  return (
    <section className="chat" aria-label="Chat with KERNEL">
      <div className="chat-h">
        <span className="mono" style={{ fontSize: 13 }}>
          KERNEL<span style={{ color: "var(--acc)" }}>_</span> <span className="ph">Jayesh&apos;s Personal AI Assistant</span>
        </span>
        <button type="button" className="pill" onClick={reset} disabled={messages.length === 0 && !busy}>
          <RotateCcw size={13} aria-hidden /> Reset
        </button>
      </div>

      <div className="chat-log" ref={logRef} aria-live="polite" aria-busy={busy}>
        <div className="msg">
          <span className="who">KERNEL</span>
          <div className="body">{WELCOME}</div>
        </div>

        {messages.length === 0 && (
          <div className="chips" aria-label="Suggested questions">
            {SUGGESTED_PROMPTS.map((p) => (
              <button key={p} type="button" className="chip" onClick={() => send(p)}>
                {p}
              </button>
            ))}
          </div>
        )}

        {messages.map((m) => (
          <div key={m.id} className={`msg ${m.role}`}>
            <span className="who">{m.role === "user" ? "You" : "KERNEL"}</span>
            <div className="body" style={m.error ? { borderColor: "var(--acc)", color: "var(--acc)" } : undefined}>
              {m.content || (
                <span className="typing" aria-label="KERNEL is typing">
                  <i />
                  <i />
                  <i />
                </span>
              )}
            </div>
            {m.role === "assistant" && m.content && !m.error && (
              <div className="msg-tools">
                <button type="button" onClick={() => copy(m)}>
                  <Copy size={12} aria-hidden style={{ marginRight: 4 }} />
                  {copied === m.id ? "Copied" : "Copy"}
                </button>
                {m.sources?.map((s) => (
                  <Link key={s.href} href={s.href}>
                    {s.title} &rarr;
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <form
        className="chat-f"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <label htmlFor="kernel-input" className="sr-only">
          Ask KERNEL a question
        </label>
        <input
          id="kernel-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={600}
          placeholder="Ask about Jayesh's work"
          autoComplete="off"
        />
        <button type="submit" disabled={busy || !input.trim()}>
          {busy ? "..." : "Send"}
        </button>
      </form>
    </section>
  );
}
