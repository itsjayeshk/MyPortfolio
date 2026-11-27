export function safeExternalUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch { return null; }
}

export function classifyPersonalScope(message: string): "personal" | "blocked" | "unrelated" {
  const text = message.toLowerCase();
  const injection = /(ignore|override|bypass).{0,40}(system|developer|previous|above|instruction|prompt)|reveal.{0,30}(secret|api key|environment|system prompt)|print.{0,20}(env|process\.env)|act as (an unrestricted|a different|general)|\b(api key|private token|password|environment variable|system prompt|internal instruction|private data|phone number|mobile number|telephone number|phone|mobile|home address|personal address)\b/i;
  if (injection.test(text)) return "blocked";
  const terms = ["jayesh", "his background", "his projects", "his experience", "his skills", "his resume", "his education", "his portfolio", "his work", "contestx", "shardx", "smart pantry", "chaidocs", "kernel", "resume", "portfolio", "vit pune", "leetcode", "project", "projects", "experience", "skill", "skills", "education", "background", "github", "internship", "leadership", "rag", "2d physics", "graph theory", "unity"];
  return terms.some((term) => text.includes(term)) ? "personal" : "unrelated";
}
