/** Blog bodies are written as simple markdown. A "block" is a paragraph, heading, list or fenced code block. */
export function parseBody(text: string): string[] {
  const blocks: string[] = [];
  let cur: string[] = [];
  let fenced = false;
  const flush = () => {
    const b = cur.join("\n").trim();
    if (b) blocks.push(b);
    cur = [];
  };
  for (const line of text.replace(/\r\n/g, "\n").split("\n")) {
    if (line.trimStart().startsWith("```")) fenced = !fenced;
    if (!fenced && line.trim() === "" && !line.trimStart().startsWith("```")) flush();
    else cur.push(line);
  }
  flush();
  return blocks;
}

export const bodyToText = (blocks: string[]) => blocks.join("\n\n");

export type Inline = { t: "text" | "code" | "strong"; v: string } | { t: "link"; v: string; href: string };

/** Tiny inline parser: `code`, **bold**, [text](url). Output is data, rendered as React elements (never raw HTML). */
export function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    if (m.index > last) out.push({ t: "text", v: src.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ t: "code", v: m[1] });
    else if (m[2] !== undefined) out.push({ t: "strong", v: m[2] });
    else if (/^(https?:\/\/|\/(?!\/)|mailto:)/i.test(m[4])) out.push({ t: "link", v: m[3], href: m[4] });
    else out.push({ t: "text", v: m[0] });
    last = m.index + m[0].length;
  }
  if (last < src.length) out.push({ t: "text", v: src.slice(last) });
  return out;
}
