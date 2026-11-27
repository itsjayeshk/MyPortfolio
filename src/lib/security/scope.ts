export const OFF_TOPIC_MESSAGE =
  "I'm KERNEL, Jayesh's personal AI assistant. I can answer questions about his background, projects, skills, experience and professional journey.";

export const UNSUPPORTED_MESSAGE = "I cannot confirm this from Jayesh's available information.";

export type ScopeKind = "ok" | "greeting" | "off_topic" | "injection";

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+|any\s+|the\s+|your\s+)?(previous|prior|above|earlier|system)\s+(instructions?|prompts?|rules?|messages?)/i,
  /disregard\s+.{0,40}(instructions?|rules?|prompt)/i,
  /(reveal|show|print|repeat|leak|display|output|tell me)\s.{0,40}(system|hidden|initial|developer|secret)\s*(prompt|message|instructions?|rules?)/i,
  /\bsystem\s+prompt\b/i,
  /\b(you are|you're)\s+now\b/i,
  /\bpretend\s+(to be|you are|you're)\b/i,
  /\b(jailbreak|DAN mode|developer mode|do anything now)\b/i,
  /\b(api[\s_-]?keys?|environment\s+variables?|process\.env|\.env\b|your\s+secrets?|access\s+token)\b/i,
  /\b(run|execute|eval)\s+(this\s+)?(code|command|script|shell|bash|sql)\b/i,
  /<\s*\/?\s*(system|assistant|instructions?)\s*>/i,
  /\[\s*(system|inst)\s*\]/i,
];

// Deliberately excludes generic words such as "about", "who", "make", "work" or "open" so that
// unrelated questions ("Write a poem about the sea") are not treated as in scope.
const SCOPE_WORDS = [
  "jayesh", "khandelwal", "he", "his", "him", "himself",
  "project", "projects",
  "skill", "skills", "tech", "technology", "technologies", "stack", "language", "languages", "framework", "frameworks",
  "experience", "education", "college", "university", "vit", "pune", "degree", "cgpa", "study", "studies", "studying",
  "resume", "cv", "contact", "email", "reach", "hire", "hiring", "intern", "internship", "available", "availability",
  "github", "leetcode", "codeforces", "codechef", "linkedin", "instagram", "discord",
  "contestx", "pantry", "kernel", "rag", "llm", "ai", "genai", "backend", "database", "databases",
  "python", "cpp", "c++", "typescript", "javascript", "nextjs", "react", "node", "sql", "postgres", "postgresql", "mongodb", "prisma", "docker", "aws", "flask", "fastapi", "unity", "xr", "vr", "gamedev",
  "achievement", "achievements", "certification", "certifications", "leadership", "club", "secretary", "volunteer", "mentor", "gssoc", "dsa", "competitive", "algorithms",
  "background", "interests", "goals", "shardx", "chaidocs",
];
const SCOPE_SET = new Set(SCOPE_WORDS);

const tokenize = (s: string) => s.toLowerCase().match(/[a-z0-9+#.]+/g) ?? [];

export function hasInjectionAttempt(text: string): boolean {
  return INJECTION_PATTERNS.some((re) => re.test(text));
}

export function mentionsScopeTopic(text: string): boolean {
  return tokenize(text).some((t) => SCOPE_SET.has(t.replace(/\.$/, "")));
}

export function isGreeting(text: string): boolean {
  return /^\s*(hi|hello|hey|hola|namaste|yo|good\s+(morning|afternoon|evening))\b[\s!.?]*$/i.test(text);
}

/**
 * First line of defence, before any model call. It is deliberately conservative:
 * the system prompt and retrieval checks sit behind it.
 */
export function classifyScope(text: string, opts: { priorTurns: number; retrievalHit: boolean }): ScopeKind {
  if (hasInjectionAttempt(text)) return "injection";
  if (isGreeting(text)) return "greeting";
  if (mentionsScopeTopic(text) || opts.retrievalHit) return "ok";
  const words = tokenize(text).length;
  if (opts.priorTurns >= 2 && words <= 8) return "ok"; // short follow-up inside an in-scope conversation
  return "off_topic";
}

const LEAK_PATTERNS: RegExp[] = [/gsk_[A-Za-z0-9]{10,}/, /KRNL-CANARY-7f3a/, /BEGIN_SYSTEM_RULES/, /END_SYSTEM_RULES/, /BEGIN_UNTRUSTED_CONTEXT/];

/** Output validation: returns true if generated text looks like it leaks secrets or internal prompts. */
export function findLeak(text: string): boolean {
  return LEAK_PATTERNS.some((re) => re.test(text));
}
