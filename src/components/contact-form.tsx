"use client";
import { FormEvent, useState } from "react";
import { Send } from "./icons";
export function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setState("sending"); setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form.entries())) });
      const data = await response.json() as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error || "Message could not be sent.");
      setState("success"); setMessage(data.message || "Message sent."); formElement.reset();
    } catch (error) { setState("error"); setMessage(error instanceof Error ? error.message : "Message could not be sent."); }
  }
  return <form className="contact-form" onSubmit={submit}>
    <div className="form-row"><label>YOUR NAME<input name="name" placeholder="Name" required minLength={2} maxLength={80}/></label><label>EMAIL ADDRESS<input name="email" type="email" placeholder="you@example.com" required maxLength={160}/></label></div>
    <label>SUBJECT<input name="subject" placeholder="What would you like to discuss?" required minLength={3} maxLength={120}/></label>
    <label>MESSAGE<textarea name="message" placeholder="Tell me a little about it…" rows={5} required minLength={10} maxLength={3000}/></label>
    <label className="honeypot" aria-hidden="true">Leave this empty<input name="website" tabIndex={-1} autoComplete="off"/></label>
    <button className="button button-dark" type="submit" disabled={state === "sending"} data-umami-event="Contact Form Submit">{state === "sending" ? "SENDING…" : "SEND MESSAGE"}<Send size={15}/></button>
    {message && <p className={state === "success" ? "form-feedback success" : "form-feedback error"} role="status">{message}</p>}
    <p className="form-note">The form sends email only after the email provider has been configured. Otherwise it displays a setup error instead of claiming delivery.</p>
  </form>;
}
