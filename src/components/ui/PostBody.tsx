import { Fragment } from "react";
import { parseInline } from "@/lib/content/body";

function Inline({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((n, i) => {
        if (n.t === "code") return <code key={i}>{n.v}</code>;
        if (n.t === "strong") return <strong key={i}>{n.v}</strong>;
        if (n.t === "link") {
          const external = /^https?:/i.test(n.href);
          return (
            <a key={i} href={n.href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {n.v}
            </a>
          );
        }
        return <Fragment key={i}>{n.v}</Fragment>;
      })}
    </>
  );
}

/** Renders blog blocks: ## / ### headings, "- " lists, fenced code, paragraphs. Never injects raw HTML. */
export default function PostBody({ blocks }: { blocks: string[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        if (b.startsWith("```")) {
          const code = b.replace(/^```[^\n]*\n?/, "").replace(/\n?```\s*$/, "");
          return (
            <pre key={i} style={{ overflowX: "auto" }}>
              <code>{code}</code>
            </pre>
          );
        }
        if (b.startsWith("### ")) return <h3 key={i}><Inline text={b.slice(4)} /></h3>;
        if (b.startsWith("## ")) return <h2 key={i}><Inline text={b.slice(3)} /></h2>;
        const rows = b.split("\n");
        if (rows.every((r) => /^[-*] /.test(r))) {
          return (
            <ul key={i}>
              {rows.map((r, j) => (
                <li key={j}><Inline text={r.slice(2)} /></li>
              ))}
            </ul>
          );
        }
        return <p key={i}><Inline text={b.replace(/\n/g, " ")} /></p>;
      })}
    </>
  );
}
