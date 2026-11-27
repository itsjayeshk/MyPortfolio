export const LIMITS = {
  chatBodyBytes: 8_000,
  chatMessages: 12,
  chatMessageChars: 600,
  contactName: 80,
  contactMessage: 2000,
  guestName: 60,
  guestMessage: 500,
} as const;

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

type Result<T> = { ok: true; value: T } | { ok: false; error: string };

const stripControl = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");

export function validateChatBody(body: unknown): Result<ChatMessage[]> {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request." };
  const raw = (body as { messages?: unknown }).messages;
  if (!Array.isArray(raw) || raw.length === 0) return { ok: false, error: "No messages provided." };
  if (raw.length > LIMITS.chatMessages) return { ok: false, error: "Conversation is too long. Reset and try again." };

  const messages: ChatMessage[] = [];
  for (const m of raw) {
    if (!m || typeof m !== "object") return { ok: false, error: "Invalid message." };
    const { role, content } = m as { role?: unknown; content?: unknown };
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") {
      return { ok: false, error: "Invalid message." };
    }
    const clean = stripControl(content).trim();
    if (!clean) return { ok: false, error: "Empty message." };
    if (clean.length > LIMITS.chatMessageChars) {
      return { ok: false, error: `Messages are limited to ${LIMITS.chatMessageChars} characters.` };
    }
    messages.push({ role, content: clean });
  }
  if (messages[messages.length - 1].role !== "user") return { ok: false, error: "Last message must be from the user." };
  return { ok: true, value: messages };
}

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length <= 254;

export function isHttpUrl(s: string): boolean {
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export interface ContactInput {
  name: string;
  email: string;
  message: string;
}

export function validateContact(body: unknown): Result<ContactInput> {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request." };
  const b = body as Record<string, unknown>;
  // Honeypot: real visitors never fill this field.
  if (typeof b.company === "string" && b.company.trim() !== "") return { ok: false, error: "Rejected." };
  const name = typeof b.name === "string" ? stripControl(b.name).trim() : "";
  const email = typeof b.email === "string" ? b.email.trim() : "";
  const message = typeof b.message === "string" ? stripControl(b.message).trim() : "";
  if (name.length < 2 || name.length > LIMITS.contactName) return { ok: false, error: "Enter your name (2 to 80 characters)." };
  if (!isEmail(email)) return { ok: false, error: "Enter a valid email address." };
  if (message.length < 10 || message.length > LIMITS.contactMessage) {
    return { ok: false, error: "Message must be 10 to 2000 characters." };
  }
  return { ok: true, value: { name, email, message } };
}

export interface GuestInput {
  name: string;
  message: string;
  website: string | null;
}

export function validateGuestEntry(body: unknown): Result<GuestInput> {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request." };
  const b = body as Record<string, unknown>;
  if (typeof b.company === "string" && b.company.trim() !== "") return { ok: false, error: "Rejected." };
  const name = typeof b.name === "string" ? stripControl(b.name).trim() : "";
  const message = typeof b.message === "string" ? stripControl(b.message).trim() : "";
  const websiteRaw = typeof b.website === "string" ? b.website.trim() : "";
  if (name.length < 2 || name.length > LIMITS.guestName) return { ok: false, error: "Enter your name (2 to 60 characters)." };
  if (message.length < 3 || message.length > LIMITS.guestMessage) return { ok: false, error: "Message must be 3 to 500 characters." };
  if (websiteRaw && (!isHttpUrl(websiteRaw) || websiteRaw.length > 200)) return { ok: false, error: "Website must be a full http(s) URL." };
  if (/https?:\/\//i.test(message)) return { ok: false, error: "Please leave links out of the message." };
  return { ok: true, value: { name, message, website: websiteRaw || null } };
}
