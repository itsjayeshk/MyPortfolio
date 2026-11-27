"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUp, ArrowUpRight, Command, Menu, Moon, Sun, X } from "./icons";
import { profile, socialLinks } from "@/data/profile";
import { projects } from "@/data/projects";

const nav = [{ href: "/about", label: "About" }, { href: "/projects", label: "Work" }, { href: "/experience", label: "Experience" }, { href: "/activity", label: "Activity" }, { href: "/blog", label: "Writing" }];
const commands = [
  { label: "Home", href: "/" }, { label: "About Jayesh", href: "/about" }, { label: "All projects", href: "/projects" },
  ...projects.map((project) => ({ label: `Project: ${project.name}`, href: `/projects/${project.slug}` })),
  { label: "Experience", href: "/experience" }, { label: "Developer activity", href: "/activity" }, { label: "Now", href: "/now" },
  { label: "Technical writing", href: "/blog" }, { label: "Ask KERNEL", href: "/ask" }, { label: "Contact", href: "/contact" },
  { label: "Resume", href: "/resume" }, { label: "Guestbook", href: "/guestbook" }, { label: "GitHub profile", href: `https://github.com/${profile.handle}` },
  ...socialLinks.filter((item) => item.label !== "Email" && item.label !== "GitHub").map((item) => ({ label: `${item.label} profile`, href: item.href })),
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [theme, setTheme] = useState("light");
  const router = useRouter();
  useEffect(() => {
    const saved = localStorage.getItem("jayesh-theme") || "light";
    setTheme(saved); document.documentElement.dataset.theme = saved;
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setPaletteOpen((v) => !v); }
      if (event.key === "Escape") { setPaletteOpen(false); setMobileOpen(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const filtered = useMemo(() => commands.filter((item) => item.label.toLowerCase().includes(query.toLowerCase())), [query]);
  function openCommand(item: { label: string; href: string }) {
    if (item.href.startsWith("https://")) window.open(item.href, "_blank", "noopener,noreferrer");
    else router.push(item.href);
    setPaletteOpen(false); setQuery(""); setActiveIndex(0);
  }
  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next); document.documentElement.dataset.theme = next; localStorage.setItem("jayesh-theme", next);
  }
  return <>
    <a className="skip-link" href="#main-content">SKIP TO CONTENT</a>
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="wordmark" aria-label="Jayesh Khandelwal home">jayeshk<span className="wordmark-dot">.</span>dev</Link>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {nav.map((item) => <Link key={item.href} href={item.href} className={pathname === item.href || pathname.startsWith(`${item.href}/`) ? "nav-link active" : "nav-link"}>{item.label}</Link>)}
          <Link href="/contact" className="nav-link">Contact</Link>
        </nav>
        <div className="header-actions">
          <button className="icon-button command-trigger" onClick={() => setPaletteOpen(true)} aria-label="Open command palette"><Command size={16}/><span>⌘ K</span></button>
          <button className="icon-button theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}>{theme === "light" ? <Moon size={17}/> : <Sun size={17}/>}</button>
          <Link href="/ask" className="kernel-nav">KERNEL <span className="status-led"/></Link>
          <button className="icon-button mobile-menu-trigger" onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? "Close navigation" : "Open navigation"}>{mobileOpen ? <X/> : <Menu/>}</button>
        </div>
      </div>
      {mobileOpen && <div className="mobile-nav">{[...nav, { href: "/contact", label: "Contact" }, { href: "/now", label: "Now" }, { href: "/guestbook", label: "Guestbook" }].map((item) => <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}>{item.label}<ArrowUpRight size={15}/></Link>)}<button onClick={toggleTheme}>Switch theme {theme === "light" ? <Moon size={15}/> : <Sun size={15}/>}</button></div>}
    </header>
    {paletteOpen && <div className="palette-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPaletteOpen(false); }}><section className="command-palette" role="dialog" aria-modal="true" aria-label="Command palette"><div className="palette-search"><Command size={17}/><input autoFocus placeholder="Search pages and actions…" value={query} onChange={(event) => { setQuery(event.target.value); setActiveIndex(0); }} onKeyDown={(event) => { if (event.key === "ArrowDown") { event.preventDefault(); setActiveIndex((current) => Math.min(current + 1, filtered.length - 1)); } if (event.key === "ArrowUp") { event.preventDefault(); setActiveIndex((current) => Math.max(0, current - 1)); } if (event.key === "Enter" && filtered[activeIndex]) openCommand(filtered[activeIndex]); }}/><kbd>ESC</kbd></div><div className="palette-results">{filtered.map((item) => <button className={filtered.indexOf(item) === activeIndex ? "selected" : ""} key={item.href} onMouseEnter={() => setActiveIndex(filtered.indexOf(item))} onClick={() => openCommand(item)}><span>{item.label}</span><ArrowUpRight size={15}/></button>)}{filtered.length === 0 && <p>No matching destinations.</p>}</div><div className="palette-footer"><span>JAYESHK.DEV / COMMAND</span><span>↑ ↓ SELECT · ENTER OPEN</span></div></section></div>}
  </>;
}

export function SiteFooter() {
  return <footer className="site-footer"><div className="footer-top"><div><span className="eyebrow">END OF TRANSMISSION</span><h2>Have an idea?<br/><span>Let’s build it.</span></h2></div><Link href="/contact" className="footer-cta">START A CONVERSATION <ArrowUpRight size={18}/></Link></div><div className="footer-matrix" aria-hidden="true">JAYESHK.DEV</div><div className="footer-bottom"><span>© {new Date().getFullYear()} JAYESH KHANDELWAL</span><div><Link href="/about">ABOUT</Link><Link href="/projects">WORK</Link><Link href="/ask">KERNEL</Link><Link href="/guestbook">GUESTBOOK</Link></div><span>DESIGNED / ENGINEERED WITH INTENT</span></div></footer>;
}

export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  return <button className="text-link" style={{ background: "transparent", color: "var(--text)", borderTop: 0, borderLeft: 0, borderRight: 0 }} onClick={async () => { try { await navigator.clipboard.writeText(email); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { setCopied(false); } }}>{copied ? "COPIED ✓" : "COPY EMAIL ↗"}</button>;
}

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const update = () => setVisible(window.scrollY > 600);
    update(); window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  if (!visible) return null;
  return <button className="back-to-top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}><ArrowUp size={17}/><span>TOP</span></button>;
}
