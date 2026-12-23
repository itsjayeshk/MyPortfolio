"use client";
import { useCallback, useEffect, useState } from "react";
import { SECTIONS } from "./schemas";
import SectionEditor from "./SectionEditor";
import BlogAdmin from "./BlogAdmin";
import GuestbookAdmin from "./GuestbookAdmin";
import { api } from "./api";

type Tab = (typeof SECTIONS)[number]["key"] | "blog" | "guestbook";
interface Loaded { dbConfigured: boolean; overridden: string[]; current: Record<string, unknown> }

export default function AdminApp() {
  const [tab, setTab] = useState<Tab>("blog");
  const [data, setData] = useState<Loaded | null>(null);
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    const r = await api("/api/admin/content", "GET");
    if (r.ok) setData(r.data);
    else setErr(r.error);
  }, []);
  useEffect(() => { load(); }, [load]);

  const logout = async () => {
    await api("/api/admin/logout", "POST", {});
    window.location.reload();
  };
  const tabs: { key: Tab; label: string }[] = [
    { key: "blog", label: "Blog" },
    ...SECTIONS.map((s) => ({ key: s.key as Tab, label: s.tab })),
    { key: "guestbook", label: "Guestbook" },
  ];
  const section = SECTIONS.find((s) => s.key === tab);

  return (
    <div>
      <div className="adm-top">
        <nav className="adm-tabs" aria-label="Admin sections">
          {tabs.map((t) => (
            <button key={t.key} className={tab === t.key ? "on" : ""} aria-current={tab === t.key} onClick={() => setTab(t.key)}>{t.label}</button>
          ))}
        </nav>
        <button className="adm-link" onClick={logout}>Sign out</button>
      </div>
      {err && <div className="notice err">{err}</div>}
      {!data && !err && <p className="muted">Loading…</p>}
      {data && tab === "blog" && <BlogAdmin dbConfigured={data.dbConfigured} />}
      {data && tab === "guestbook" && <GuestbookAdmin />}
      {data && section && (
        <SectionEditor
          key={section.key}
          section={section}
          initial={
            section.key === "socialLinks"
              ? (data.current.socialLinks as { id: string }[]).filter((l) => l.id !== "email")
              : data.current[section.key]
          }
          hiddenItems={section.key === "socialLinks" ? (data.current.socialLinks as { id: string }[]).filter((l) => l.id === "email") as never : []}
          overridden={data.overridden.includes(section.key)}
          dbConfigured={data.dbConfigured}
          onSaved={load}
        />
      )}
    </div>
  );
}
