import type { KnowledgeChunk } from "@/types";
import { knowledge } from "./knowledge";

const STOP = new Set([
  "the", "a", "an", "is", "are", "was", "were", "of", "to", "in", "on", "for", "and", "or", "with", "what", "which", "who", "how", "does", "do", "did",
  "tell", "me", "about", "can", "you", "his", "he", "him", "has", "have", "i", "it", "this", "that", "any", "some", "where", "when", "why", "please", "explain",
]);

/** Very light stemmer applied to both queries and chunks so "studies" matches "study" and "projects" matches "project". */
const stem = (t: string) => {
  if (t.length > 4 && t.endsWith("ies")) return `${t.slice(0, -3)}y`;
  if (t.length > 3 && t.endsWith("s") && !t.endsWith("ss")) return t.slice(0, -1);
  return t;
};

const tokens = (s: string) =>
  (s.toLowerCase().match(/[a-z0-9+#.]+/g) ?? [])
    .map((t) => t.replace(/\.$/, ""))
    .filter((t) => t && !STOP.has(t))
    .map(stem);

export interface Scored {
  chunk: KnowledgeChunk;
  score: number;
}

/** Keyword retrieval over the local knowledge base. Chunks with score 0 are never returned. */
export function retrieve(query: string, k = 5, chunks: KnowledgeChunk[] = knowledge): Scored[] {
  const q = new Set(tokens(query));
  if (q.size === 0) return [];
  const scored = chunks.map((chunk) => {
    const body = new Set(tokens(chunk.text));
    const title = new Set(tokens(`${chunk.title} ${chunk.section}`));
    let score = 0;
    for (const t of q) {
      if (body.has(t)) score += 1;
      if (title.has(t)) score += 2;
    }
    return { chunk, score };
  });
  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
