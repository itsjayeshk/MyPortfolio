import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const baseUrl = process.env.QDRANT_URL?.replace(/\/$/, "");
const apiKey = process.env.QDRANT_API_KEY;
const collection = process.env.QDRANT_COLLECTION || "jayesh-public-knowledge";
const embeddingKey = process.env.EMBEDDING_API_KEY;
const embeddingModel = process.env.EMBEDDING_MODEL || "gemini-embedding-001";
const vectorSize = 768;

if (!baseUrl || !apiKey || !embeddingKey) {
  throw new Error("Set QDRANT_URL, QDRANT_API_KEY and EMBEDDING_API_KEY before running npm run ingest.");
}
const headers = { "Content-Type": "application/json", "api-key": apiKey };

async function qdrant(pathname: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${pathname}`, { ...init, headers: { ...headers, ...(init?.headers as Record<string, string> | undefined) }, signal: AbortSignal.timeout(30_000) });
  if (!response.ok && response.status !== 404) throw new Error(`Qdrant ${pathname} failed: ${response.status} ${await response.text()}`);
  return response;
}

async function embed(text: string): Promise<number[]> {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${embeddingModel}:embedContent?key=${embeddingKey}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: { parts: [{ text }] }, embedContentConfig: { outputDimensionality: vectorSize, taskType: "RETRIEVAL_DOCUMENT" } }), signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`Embedding request failed: ${response.status} ${await response.text()}`);
  const result = await response.json() as { embedding?: { values?: number[] } };
  if (!result.embedding?.values?.length) throw new Error("Embedding provider returned no vector.");
  const values = result.embedding.values;
  const norm = Math.sqrt(values.reduce((sum, value) => sum + value * value, 0));
  return norm > 0 ? values.map((value) => value / norm) : values;
}

function chunks(text: string, maxChars = 1100, overlap = 140): string[] {
  const normalized = text.replace(/\r/g, "").replace(/[ \t]+/g, " ").trim();
  const paragraphs = normalized.split(/\n\s*\n/).filter(Boolean);
  const out: string[] = [];
  let current = "";
  for (const paragraph of paragraphs) {
    if (paragraph.length > maxChars) {
      if (current) { out.push(current); current = ""; }
      for (let start = 0; start < paragraph.length; start += maxChars - overlap) out.push(paragraph.slice(start, start + maxChars));
      continue;
    }
    if ((current + "\n\n" + paragraph).length > maxChars && current) {
      out.push(current);
      current = current.slice(-overlap) + "\n\n" + paragraph;
    } else current = current ? `${current}\n\n${paragraph}` : paragraph;
  }
  if (current) out.push(current);
  return out;
}
function stableUuid(value: string) {
  const hash = createHash("sha256").update(value).digest("hex").slice(0, 32);
  return `${hash.slice(0,8)}-${hash.slice(8,12)}-5${hash.slice(13,16)}-a${hash.slice(17,20)}-${hash.slice(20,32)}`;
}

async function main() {
  const collectionResponse = await qdrant(`/collections/${collection}`);
  if (collectionResponse.status === 404) {
    const create = await qdrant(`/collections/${collection}`, { method: "PUT", body: JSON.stringify({ vectors: { size: vectorSize, distance: "Cosine" } }) });
    if (!create.ok) throw new Error("Could not create Qdrant collection.");
  }
  const directory = path.join(process.cwd(), "knowledge-base", "public");
  const names = (await readdir(directory)).filter((name) => name.endsWith(".md")).sort();
  if (!names.length) throw new Error("No approved .md documents found in knowledge-base/public.");
  let count = 0;
  for (const name of names) {
    const content = await readFile(path.join(directory, name), "utf8");
    const pieces = chunks(content);
    const points = [];
    for (let index = 0; index < pieces.length; index += 1) {
      const text = pieces[index];
      const vector = await embed(text);
      const id = stableUuid(`${name}:${index}:${text}`);
      points.push({ id, vector, payload: { text, source: name, section: `chunk-${index + 1}`, classification: "public", version: createHash("sha256").update(content).digest("hex").slice(0, 12) } });
    }
    // Remove previous points from this named source, then write the current deterministic chunks.
    await qdrant(`/collections/${collection}/points/delete?wait=true`, { method: "POST", body: JSON.stringify({ filter: { must: [{ key: "source", match: { value: name } }] } }) });
    await qdrant(`/collections/${collection}/points?wait=true`, { method: "PUT", body: JSON.stringify({ points }) });
    count += points.length;
    process.stdout.write(`Indexed ${name}: ${points.length} chunks\n`);
  }
  process.stdout.write(`Done. ${count} public chunks are indexed in ${collection}.\n`);
}

main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : "Ingestion failed."); process.exitCode = 1; });
