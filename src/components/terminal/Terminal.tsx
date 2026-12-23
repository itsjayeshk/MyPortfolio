"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/types";

interface Line {
  text: string;
  href?: string;
}
interface Entry {
  cmd?: string;
  kind: "cmd" | "out" | "err";
  lines: Line[];
}

const COMMANDS = ["help", "about", "projects", "skills", "experience", "github", "leetcode", "resume", "contact", "open", "clear"];
const PAGES: Record<string, string> = {
  home: "/",
  about: "/about",
  projects: "/projects",
  experience: "/experience",
  activity: "/activity",
  now: "/now",
  blog: "/blog",
  ask: "/ask",
  kernel: "/ask",
  contact: "/contact",
  resume: "/resume",
  guestbook: "/guestbook",
};
export type TerminalData = Pick<SiteContent, "profile" | "projects" | "skills" | "timeline" | "socialLinks">;

export default function Terminal({ data }: { data: TerminalData }) {
  const { profile, projects, skills, timeline, socialLinks } = data;
  const getLink = (id: string) => socialLinks.find((l) => l.id === id);
  const OPEN_TARGETS = [...Object.keys(PAGES), ...projects.map((p) => p.slug)];
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[]>([
    { kind: "out", lines: [{ text: "Type `help` to see what this terminal can do. It reads real site data; it does not run system commands." }] },
  ]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [hIndex, setHIndex] = useState<number | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [entries]);

  const run = (raw: string): Entry | "clear" => {
    const [cmd, ...rest] = raw.trim().split(/\s+/);
    const arg = rest.join(" ").toLowerCase();
    const out = (...lines: Line[]): Entry => ({ kind: "out", lines });

    switch (cmd.toLowerCase()) {
      case "help":
        return out(
          { text: "Commands:" },
          { text: "  about        who Jayesh is" },
          { text: "  projects     list projects" },
          { text: "  skills       technologies" },
          { text: "  experience   roles and education" },
          { text: "  github       GitHub profile" },
          { text: "  leetcode     problem-solving stats" },
          { text: "  resume       resume page and download" },
          { text: "  contact      email and links" },
          { text: "  open <page>  go to a page, e.g. open projects" },
          { text: "  clear        clear the screen" },
        );
      case "about":
        return out({ text: profile.intro }, { text: `Based in ${profile.location}. ${profile.education.degree}, ${profile.education.institution}.` }, { text: "Read more: /about", href: "/about" });
      case "projects":
        return out(
          ...projects.map((p) => ({ text: `${p.name} [${p.status}] ${p.stack.join(", ")}`, href: `/projects/${p.slug}` })),
          { text: "Tip: `open contestx` opens a case study." },
        );
      case "skills":
        return out(...skills.map((g) => ({ text: `${g.name}: ${g.items.join(", ")}` })));
      case "experience":
        return out(...timeline.map((t) => ({ text: `${t.when}  ${t.title}, ${t.org}` })), { text: "Full timeline: /experience", href: "/experience" });
      case "github": {
        const l = getLink("github");
        return l?.url ? out({ text: l.url, href: l.url }, { text: "Live repositories and contributions: /activity", href: "/activity" }) : out({ text: "GitHub link is not set yet." });
      }
      case "leetcode": {
        const l = getLink("leetcode");
        return out(
          { text: `${profile.leetcodeSolved} problems solved (figure from the resume).` },
          l?.url ? { text: l.url, href: l.url } : { text: "LeetCode profile link is not set yet." },
          { text: "Dashboard: /activity", href: "/activity" },
        );
      }
      case "resume":
        return out({ text: "Preview: /resume", href: "/resume" }, { text: `Download: ${profile.resumePath}`, href: profile.resumePath });
      case "contact":
        return out(
          { text: `Email: ${profile.email}` },
          ...socialLinks.filter((l) => l.url && l.id !== "email").map((l) => ({ text: `${l.label}: ${l.url}`, href: l.url! })),
          { text: "Contact form: /contact", href: "/contact" },
        );
      case "open": {
        if (!arg) return { kind: "err", lines: [{ text: `Usage: open <page>. Options: ${OPEN_TARGETS.join(", ")}` }] };
        const dest = PAGES[arg] ?? (projects.some((p) => p.slug === arg) ? `/projects/${arg}` : null);
        if (!dest) return { kind: "err", lines: [{ text: `Unknown page "${arg}". Options: ${OPEN_TARGETS.join(", ")}` }] };
        router.push(dest);
        return out({ text: `Opening ${dest}` });
      }
      case "clear":
        return "clear";
      default:
        return { kind: "err", lines: [{ text: `Command not found: ${cmd}. Type \`help\` for the list.` }] };
    }
  };

  const submit = () => {
    const raw = value.trim();
    if (!raw) return;
    setValue("");
    setHIndex(null);
    setHistory((h) => [...h, raw]);
    const result = run(raw);
    if (result === "clear") {
      setEntries([]);
      return;
    }
    setEntries((e) => [...e, { kind: "cmd", cmd: raw, lines: [] }, result]);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const i = hIndex === null ? history.length - 1 : Math.max(0, hIndex - 1);
      setHIndex(i);
      setValue(history[i]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (hIndex === null) return;
      const i = hIndex + 1;
      if (i >= history.length) {
        setHIndex(null);
        setValue("");
      } else {
        setHIndex(i);
        setValue(history[i]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const parts = value.split(/\s+/);
      if (parts.length === 1) {
        const m = COMMANDS.filter((c) => c.startsWith(parts[0].toLowerCase()));
        if (m.length === 1) setValue(m[0] + (m[0] === "open" ? " " : ""));
      } else if (parts[0].toLowerCase() === "open") {
        const m = OPEN_TARGETS.filter((c) => c.startsWith(parts[1].toLowerCase()));
        if (m.length === 1) setValue(`open ${m[0]}`);
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setEntries([]);
    }
  };

  return (
    <div className="term" role="region" aria-label="Interactive terminal">
      <div className="term-h">
        <span>terminal</span>
        <span>tab to complete, up/down for history</span>
      </div>
      <div className="term-b" ref={bodyRef} aria-live="polite">
        {entries.map((en, i) => (
          <div key={i}>
            {en.kind === "cmd" ? (
              <pre className="cmd">
                <span style={{ color: "var(--acc)" }}>$</span> {en.cmd}
              </pre>
            ) : (
              <div className={en.kind === "err" ? "err" : "out"}>
                {en.lines.map((l, j) => (
                  <pre key={j}>{l.href ? <a href={l.href} onClick={(e) => { if (l.href!.startsWith("/") && !l.href!.startsWith(profile.resumePath)) { e.preventDefault(); router.push(l.href!); } }}>{l.text}</a> : l.text}</pre>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="term-in">
        <span style={{ color: "var(--acc)" }} aria-hidden>
          $
        </span>
        <label htmlFor="term-input" className="sr-only">
          Terminal command
        </label>
        <input
          id="term-input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          placeholder="help"
        />
      </div>
    </div>
  );
}
