"use client";
import { useState } from "react";
import { Fields } from "./FormFields";
import { slugify, type Section } from "./schemas";
import { api } from "./api";

type Obj = Record<string, unknown>;

export default function SectionEditor({
  section,
  initial,
  overridden,
  dbConfigured,
  hiddenItems = [],
  onSaved,
}: {
  section: Section;
  initial: unknown;
  overridden: boolean;
  dbConfigured: boolean;
  /** List items kept out of the form but written back on save (the derived email link). */
  hiddenItems?: Obj[];
  onSaved: () => void;
}) {
  const [value, setValue] = useState<unknown>(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const dirty = JSON.stringify(value) !== saved;
  const items = (section.shape === "list" ? value : []) as Obj[];

  const save = async () => {
    setBusy(true);
    setMsg(null);
    let out = value;
    if (section.shape === "list") {
      out = (value as Obj[]).map((it) => {
        const n = { ...it };
        if (section.key === "projects" && !n.slug) n.slug = slugify(String(n.name ?? ""));
        return n;
      });
    }
    const r = await api("/api/admin/content", "PUT", { key: section.key, value: section.shape === "list" ? [...(out as Obj[]), ...hiddenItems] : out });
    setBusy(false);
    if (r.ok) {
      setValue(out);
      setSaved(JSON.stringify(out));
      setMsg({ ok: true, text: "Saved. The live site is updated." });
      onSaved();
    } else setMsg({ ok: false, text: r.error });
  };

  const reset = async () => {
    setBusy(true);
    const r = await api(`/api/admin/content?key=${section.key}`, "DELETE");
    setBusy(false);
    setConfirmReset(false);
    if (r.ok) {
      setMsg({ ok: true, text: "Reset to the built-in content. Reloading." });
      onSaved();
      setTimeout(() => window.location.reload(), 700);
    } else setMsg({ ok: false, text: r.error });
  };

  const move = (i: number, d: number) => {
    const a = [...items];
    const j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    setValue(a);
  };

  return (
    <div className="adm-section">
      <p className="muted">{section.intro}</p>
      {!dbConfigured && <div className="notice err">DATABASE_URL is not set, so saving is disabled. Add it in Render and redeploy.</div>}

      {section.shape === "object" ? (
        <Fields fields={section.fields} value={value as Obj} onChange={setValue} />
      ) : (
        <>
          {items.map((it, i) => (
            <details key={i} className="adm-item" open={items.length <= 2 || undefined}>
              <summary>
                <span>{String(it[section.titleKey ?? "name"] || `New ${section.noun ?? "item"}`)}</span>
                {!section.fixed && (
                  <span className="adm-ctl">
                    <button type="button" aria-label="Move up" onClick={(e) => { e.preventDefault(); move(i, -1); }}>↑</button>
                    <button type="button" aria-label="Move down" onClick={(e) => { e.preventDefault(); move(i, 1); }}>↓</button>
                  </span>
                )}
              </summary>
              <div className="adm-body">
                <Fields fields={section.fields} value={it} onChange={(n) => setValue(items.map((x, j) => (j === i ? n : x)))} />
                {!section.fixed && (
                  <button type="button" className="adm-link" onClick={() => setValue(items.filter((_, j) => j !== i))}>
                    Remove this {section.noun}
                  </button>
                )}
              </div>
            </details>
          ))}
          {!section.fixed && section.blank && (
            <button type="button" className="btn" onClick={() => setValue([...items, section.blank!()])}>
              + Add {section.noun}
            </button>
          )}
        </>
      )}

      <div className="adm-bar">
        <button type="button" className="btn solid" disabled={busy || !dirty || !dbConfigured} onClick={save}>
          {busy ? "Saving…" : dirty ? "Save changes" : "Saved"}
        </button>
        {overridden &&
          (confirmReset ? (
            <span className="adm-confirm">
              Discard all your edits to {section.tab}?{" "}
              <button type="button" className="adm-link" onClick={reset}>Yes, reset</button>{" "}
              <button type="button" className="adm-link" onClick={() => setConfirmReset(false)}>Cancel</button>
            </span>
          ) : (
            <button type="button" className="adm-link" onClick={() => setConfirmReset(true)}>Reset to built-in</button>
          ))}
        {msg && <span role="status" className={msg.ok ? "adm-ok" : "adm-err"}>{msg.text}</span>}
      </div>
    </div>
  );
}
