export type RetrievedChunk = { text: string; source?: string; score: number };

async function embed(text: string) {
  const key = process.env.EMBEDDING_API_KEY;
  if (!key) return null;
  const model = process.env.EMBEDDING_MODEL || "gemini-embedding-001";
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:embedContent?key=${key}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: { parts: [{ text }] }, embedContentConfig: { outputDimensionality: 768, taskType: "RETRIEVAL_QUERY" } }), signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`Embedding provider returned ${response.status}`);
  const data = await response.json() as { embedding?: { values?: number[] } };
  const values = data.embedding?.values;
  if (!values?.length) return null;
  const norm = Math.sqrt(values.reduce((sum, value) => sum + value * value, 0));
  return norm > 0 ? values.map((value) => value / norm) : values;
}

export async function retrieveKnowledge(query: string): Promise<RetrievedChunk[]> {
  const base = process.env.QDRANT_URL;
  const apiKey = process.env.QDRANT_API_KEY;
  const collection = process.env.QDRANT_COLLECTION || "jayesh-public-knowledge";
  if (!base || !apiKey || !process.env.EMBEDDING_API_KEY) return [];
  const vector = await embed(query);
  if (!vector) return [];
  const response = await fetch(`${base.replace(/\/$/, "")}/collections/${collection}/points/search`, {
    method: "POST", headers: { "Content-Type": "application/json", "api-key": apiKey },
    body: JSON.stringify({ vector, limit: 5, with_payload: true, score_threshold: 0.38 }),
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`Qdrant returned ${response.status}`);
  const data = await response.json() as { result?: Array<{ score?: number; payload?: { text?: string; source?: string } }> };
  return (data.result ?? []).flatMap((point) => point.payload?.text ? [{ text: point.payload.text, source: point.payload.source, score: point.score ?? 0 }] : []);
}
