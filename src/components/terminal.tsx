"use client";
import { FormEvent, useState } from "react";
import { profile, skillGroups } from "@/data/profile";
import { projects } from "@/data/projects";
import { timeline } from "@/data/experience";
import { useRouter } from "next/navigation";

export function InteractiveTerminal() {
  const [value, setValue] = useState("");
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyPosition, setHistoryPosition] = useState(0);
  const [history, setHistory] = useState<Array<{ input?: string; output: string }>>([{ output: "KERNEL TERMINAL / Type help to see available commands. This terminal only displays configured portfolio information." }]);
  const router = useRouter();
  function submit(event: FormEvent) {
    event.preventDefault(); const command = value.trim().toLowerCase(); if (!command) return;
    let output = "Command not found. Type help for the available commands.";
    if (command === "clear") { setHistory([]); setValue(""); return; }
    if (command === "help") output = "help · about · projects · skills · experience · github · leetcode · resume · contact · clear";
  if (command === "about") output = `${profile.name} — ${profile.role}. ${profile.summary}`;
    if (command === "projects") {
  output = projects
    .map((item, index) => `${index + 1}. ${item.name} [${item.status}]`)
    .join("\n");
}
    if (command === "skills") output = skillGroups.map((group) => `${group.name}: ${group.items.join(", ")}`).join("\n");
   if (command === "experience") {
  output = timeline
    .map((item) => `${item.title} — ${item.org} (${item.when})`)
    .join("\n");
}
    if (command === "github") {
  output = `GitHub profile: https://github.com/${profile.handle}`;
}
    if (command === "leetcode") output = `${profile.leetcodeSolved} problems solved (resume snapshot). Contest rating and ranking are not confirmed.`;
    const routes: Record<string, string> = { resume: "/resume", contact: "/contact", projects: "/projects", experience: "/experience", about: "/about" };
    if (routes[command] && command !== "projects" && command !== "experience" && command !== "about") { router.push(routes[command]); output = `Opening ${routes[command]}…`; }
    setHistory((current) => [...current, { input: command, output }]);
    setCommandHistory((current) => [...current, command]); setHistoryPosition(commandHistory.length + 1); setValue("");
  }
  return <section className="terminal-shell"><div className="terminal-title"><div className="terminal-lights"><i/><i/><i/></div><span>JAYESH@PORTFOLIO — INTERACTIVE TERMINAL</span><span>LOCAL / READ-ONLY</span></div><div className="terminal-body" aria-live="polite">{history.map((item, index) => <div key={index} className="terminal-line">{item.input && <p><b>visitor@jayeshk.dev:~$</b> {item.input}</p>}<pre>{item.output}</pre></div>)}<form onSubmit={submit} className="terminal-input"><label htmlFor="terminal-command">visitor@jayeshk.dev:~$</label><input id="terminal-command" value={value} onChange={(event) => setValue(event.target.value)} onKeyDown={(event) => {
      if (event.key === "ArrowUp") { event.preventDefault(); const next = Math.max(0, historyPosition - 1); setHistoryPosition(next); setValue(commandHistory[next] || ""); }
      if (event.key === "ArrowDown") { event.preventDefault(); const next = Math.min(commandHistory.length, historyPosition + 1); setHistoryPosition(next); setValue(commandHistory[next] || ""); }
      if (event.key === "Tab") { event.preventDefault(); const commands = ["help", "about", "projects", "skills", "experience", "github", "leetcode", "resume", "contact", "clear"]; const match = commands.find((item) => item.startsWith(value.toLowerCase())); if (match) setValue(match); }
    }} autoComplete="off" spellCheck={false} aria-label="Terminal command"/></form></div></section>;
}
