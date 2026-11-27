"use client";
import { FormEvent, useState } from "react";
import { Copy, RotateCcw, Send, Sparkles } from "./icons";
type Message = { role: "user" | "assistant"; content: string };
const suggestions = ["Who is Jayesh?", "What has he built with ContestX?", "Tell me about his experience with RAG.", "What technologies does he work with?"];

export function KernelChat({ compact = false }: { compact?: boolean }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function send(text = input) {
    const clean = text.trim(); if (!clean || busy) return;
    const updated: Message[] = [...messages, { role: "user", content: clean }];
    setMessages(updated); setInput(""); setError(""); setBusy(true);
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: updated.slice(-8) }) });
      if (!response.ok) { const data = await response.json() as { error?: string }; throw new Error(data.error || "KERNEL is not configured yet."); }
      if (!response.body) throw new Error("KERNEL returned an empty response.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      setMessages((current) => [...current, { role: "assistant", content: "" }]);
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setMessages((current) => current.map((item, index) => index === current.length - 1 ? { ...item, content: answer } : item));
      }
      if (!answer.trim()) throw new Error("KERNEL did not return an answer. Please try again.");
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  function submit(event: FormEvent) { event.preventDefault(); void send(); }
  return <div className={compact ? "kernel-chat compact" : "kernel-chat"}>
    <div className="kernel-chat-head"><div className="kernel-avatar"><Sparkles size={19}/></div><div><strong>KERNEL</strong><span>JAYESH’S PERSONAL AI ASSISTANT</span></div><span className="kernel-online"><i/> PERSONAL KNOWLEDGE</span></div>
    <div className="kernel-messages" aria-live="polite">
      {messages.length === 0 && <div className="kernel-welcome"><span className="eyebrow">HELLO / I’M KERNEL</span><h2>Ask me about<br/>Jayesh<span>.</span></h2><p>I can answer questions about his background, projects, skills, education and professional journey. I won’t guess when the available information doesn’t support an answer.</p><div className="suggested-questions">{suggestions.map((question) => <button key={question} onClick={() => void send(question)}>{question}<span>↗</span></button>)}</div></div>}
      {messages.map((message, index) => <article key={index} className={`chat-message ${message.role}`}><span>{message.role === "user" ? "YOU" : "KERNEL"}</span><p>{message.content}</p>{message.role === "assistant" && <button className="copy-answer" onClick={() => void navigator.clipboard?.writeText(message.content)} aria-label="Copy answer"><Copy size={13}/> COPY</button>}</article>)}
      {busy && <div className="chat-message assistant"><span>KERNEL</span><p className="typing-dots">Thinking<span>.</span><span>.</span><span>.</span></p></div>}
    </div>
    {error && <div className="kernel-error" role="alert">{error} <span>Check the server configuration in .env.local.</span></div>}
    <form onSubmit={submit} className="kernel-input"><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about Jayesh’s work…" maxLength={1200} disabled={busy}/><button type="submit" disabled={busy || !input.trim()} aria-label="Send message" data-umami-event="KERNEL Message"><Send size={17}/></button></form>
    <div className="kernel-chat-foot"><span>ANSWERS GROUNDED IN APPROVED PUBLIC INFORMATION</span><button onClick={() => { setMessages([]); setError(""); }}><RotateCcw size={12}/> RESET</button></div>
  </div>;
}
