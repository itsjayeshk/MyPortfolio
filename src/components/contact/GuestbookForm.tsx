"use client";

import { useState } from "react";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "ok"; message: string } | { kind: "error"; message: string };

export default function GuestbookForm({ disabled }: { disabled: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
      if (res.ok) {
        setStatus({ kind: "ok", message: json.message ?? "Thanks. Your message will appear after review." });
        form.reset();
      } else {
        setStatus({ kind: "error", message: json.message ?? json.error ?? "Something went wrong." });
      }
    } catch {
      setStatus({ kind: "error", message: "Network error. Please try again." });
    }
  };

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="g-name">Name</label>
        <input id="g-name" name="name" type="text" required minLength={2} maxLength={60} autoComplete="name" disabled={disabled} />
      </div>
      <div className="field">
        <label htmlFor="g-message">Message</label>
        <textarea id="g-message" name="message" required minLength={3} maxLength={500} rows={4} disabled={disabled} />
      </div>
      <div className="field">
        <label htmlFor="g-website">Website (optional)</label>
        <input id="g-website" name="website" type="url" maxLength={200} placeholder="https://" autoComplete="url" disabled={disabled} />
      </div>
      <div className="hp" aria-hidden>
        <label htmlFor="g-company">Company</label>
        <input id="g-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <button className="btn solid" type="submit" disabled={disabled || status.kind === "sending"} style={{ alignSelf: "flex-start" }}>
        {status.kind === "sending" ? "Sending..." : "Leave a message"}
      </button>
      <p className="ph" style={{ margin: 0 }}>
        Messages are reviewed before they appear. Links in the message are not allowed.
      </p>
      <div role="status" aria-live="polite">
        {status.kind === "ok" && <div className="notice">{status.message}</div>}
        {status.kind === "error" && <div className="notice err">{status.message}</div>}
      </div>
    </form>
  );
}
