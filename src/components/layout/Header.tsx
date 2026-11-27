"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, Search, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const links = [
  { href: "/about", label: "about" },
  { href: "/projects", label: "projects" },
  { href: "/experience", label: "experience" },
  { href: "/activity", label: "activity" },
  { href: "/blog", label: "blog" },
  { href: "/contact", label: "contact" },
  { href: "/ask", label: "kernel" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="wrap">
      <div className="nav">
        <Link href="/" className="mono" style={{ fontSize: 14, letterSpacing: ".04em" }}>
          jayesh khandelwal<span style={{ color: "var(--acc)" }}>_</span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
          <button
            type="button"
            className="pill"
            onClick={() => window.dispatchEvent(new Event("open-palette"))}
            aria-label="Open command palette"
          >
            <Search size={14} aria-hidden />
            <span>Ctrl K</span>
          </button>
          <ThemeToggle />
        </nav>
        <div className="menu-btn" style={{ gap: 8 }}>
          <ThemeToggle />
          <button
            type="button"
            className="pill"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X size={16} aria-hidden /> : <Menu size={16} aria-hidden />}
          </button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.nav
            id="mobile-menu"
            className="mobile-menu"
            aria-label="Mobile"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {links.map((l) => (
              <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? "page" : undefined}>
                <span>{l.label}</span>
                <span aria-hidden style={{ color: isActive(l.href) ? "var(--acc)" : "var(--mut)" }}>
                  {isActive(l.href) ? "●" : "→"}
                </span>
              </Link>
            ))}
            <button
              type="button"
              className="pill"
              style={{ margin: "16px 0" }}
              onClick={() => {
                setOpen(false);
                window.dispatchEvent(new Event("open-palette"));
              }}
            >
              <Search size={14} aria-hidden /> Search
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
