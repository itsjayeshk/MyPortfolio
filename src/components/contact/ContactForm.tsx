"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "ok" } | { kind: "error"; message: string };

export default function ContactForm({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
      if (res.ok) {
        track("contact_submit");
        setStatus({ kind: "ok" });
        form.reset();
      } else if (json.error === "not_configured") {
        setStatus({ kind: "error", message: `${json.message ?? "The form is not connected yet."} (${email})` });
      } else {
        setStatus({ kind: "error", message: json.error ?? "Something went wrong. Please try again." });
      }
    } catch {
      setStatus({ kind: "error", message: "Network error. Please try again or email me directly." });
    }
  };

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="c-name">Name</label>
        <input id="c-name" name="name" type="text" required minLength={2} maxLength={80} autoComplete="name" />
      </div>
      <div className="field">
        <label htmlFor="c-email">Email</label>
        <input id="c-email" name="email" type="email" required maxLength={254} autoComplete="email" />
      </div>
      <div className="field">
        <label htmlFor="c-message">Message</label>
        <textarea id="c-message" name="message" required minLength={10} maxLength={2000} rows={6} />
      </div>
      <div className="hp" aria-hidden>
        <label htmlFor="c-company">Company</label>
        <input id="c-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <button className="btn solid" type="submit" disabled={status.kind === "sending"} style={{ alignSelf: "flex-start" }}>
        {status.kind === "sending" ? "Sending..." : "Send message"}
      </button>
      <div role="status" aria-live="polite">
        {status.kind === "ok" && <div className="notice">Message sent. Thank you, I will reply by email.</div>}
        {status.kind === "error" && <div className="notice err">{status.message}</div>}
      </div>
    </form>
  );
}
