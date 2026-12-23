"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import PostBody from "@/components/ui/PostBody";
import { parseBody } from "@/lib/content/body";
import { slugify } from "./schemas";
import { api } from "./api";

interface Post {
  slug: string; title: string; date: string; category: string; tags: string[];
  excerpt: string; body: string; published: boolean; placeholder: boolean;
}
type Row = Post & { source: "built-in" | "saved" };

const today = () => new Date().toISOString().slice(0, 10);
const blank = (): Post => ({ slug: "", title: "", date: today(), category: "Projects", tags: [], excerpt: "", body: "## The idea\n\nWrite here. Leave a blank line between paragraphs.\n", published: true, placeholder: false });

export default function BlogAdmin({ dbConfigured }: { dbConfigured: boolean }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [builtInSlugs, setBuiltInSlugs] = useState<Set<string>>(new Set());
  const [loadErr, setLoadErr] = useState("");
  const [editing, setEditing] = useState<{ post: Post; isNew: boolean; source: Row["source"] | null } | null>(null);

  const load = useCallback(async () => {
    const r = await api("/api/admin/posts", "GET");
    if (!r.ok) return setLoadErr(r.error);
    const saved: Post[] = r.data.saved;
    const map = new Map<string, Row>();
    for (const p of r.data.builtIn as Post[]) map.set(p.slug, { ...p, source: "built-in" });
    for (const p of saved) map.set(p.slug, { ...p, source: "saved" });
    setBuiltInSlugs(new Set((r.data.builtIn as Post[]).map((p) => p.slug)));
    setRows([...map.values()].sort((a, b) => (a.date < b.date ? 1 : -1)));
  }, []);
  useEffect(() => { load(); }, [load]);

  if (loadErr) return <div className="notice err">{loadErr}</div>;
  if (!rows) return <p className="muted">Loading posts…</p>;

  if (editing)
    return (
      <PostEditor
        initial={editing.post}
        isNew={editing.isNew}
        source={editing.source}
        isBuiltIn={builtInSlugs.has(editing.post.slug)}
        dbConfigured={dbConfigured}
        onClose={() => { setEditing(null); load(); }}
      />
    );

  return (
    <div className="adm-section">
      <p className="muted">Write posts in simple markdown. Published posts appear on /blog right away and KERNEL can answer questions about them.</p>
      <button className="btn solid" onClick={() => setEditing({ post: blank(), isNew: true, source: null })}>+ New post</button>
      <ul className="adm-list">
        {rows.map((p) => (
          <li key={p.slug}>
            <div>
              <strong>{p.title}</strong>
              <div className="muted adm-meta">
                {p.date} · /blog/{p.slug} · {p.source === "built-in" ? "built-in" : "edited"} {!p.published && "· hidden"}
              </div>
            </div>
            <button className="btn" onClick={() => setEditing({ post: p, isNew: false, source: p.source })}>Edit</button>
          </li>
        ))}
        {rows.length === 0 && <li className="muted">No posts yet.</li>}
      </ul>
    </div>
  );
}

function PostEditor({ initial, isNew, source, isBuiltIn, dbConfigured, onClose }: {
  initial: Post; isNew: boolean; source: Row["source"] | null; isBuiltIn: boolean; dbConfigured: boolean; onClose: () => void;
}) {
  const [p, setP] = useState<Post>(initial);
  const [tags, setTags] = useState(initial.tags.join(", "));
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [preview, setPreview] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const set = <K extends keyof Post>(k: K, v: Post[K]) => setP((x) => ({ ...x, [k]: v }));
  const blocks = useMemo(() => parseBody(p.body), [p.body]);
  const words = p.body.split(/\s+/).filter(Boolean).length;

  const save = async () => {
    setBusy(true);
    setMsg(null);
    const payload = { ...p, slug: p.slug || slugify(p.title), tags: tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean) };
    const r = await api("/api/admin/posts", "PUT", payload);
    setBusy(false);
    if (r.ok) {
      setP(payload);
      setMsg({ ok: true, text: p.published ? "Saved and live." : "Saved as hidden. Visitors cannot see it." });
    } else setMsg({ ok: false, text: r.error });
  };
  const remove = async () => {
    setBusy(true);
    const r = await api(`/api/admin/posts?slug=${encodeURIComponent(p.slug)}`, "DELETE");
    setBusy(false);
    if (r.ok) onClose();
    else setMsg({ ok: false, text: r.error });
  };

  return (
    <div className="adm-section">
      <button className="adm-link" onClick={onClose}>← All posts</button>
      {!dbConfigured && <div className="notice err">DATABASE_URL is not set, so saving is disabled.</div>}
      <div className="adm-field"><label htmlFor="pt">Title</label>
        <input id="pt" className="adm-in" value={p.title} onChange={(e) => { set("title", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} /></div>
      <div className="adm-row">
        <div className="adm-field"><label htmlFor="ps">URL slug</label>
          <input id="ps" className="adm-in" value={p.slug} disabled={!isNew} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} />
          <small>{isNew ? "Becomes /blog/your-slug. Cannot be changed later." : "Fixed after the first save."}</small></div>
        <div className="adm-field"><label htmlFor="pd">Date</label>
          <input id="pd" className="adm-in" type="date" value={p.date} onChange={(e) => set("date", e.target.value)} /></div>
        <div className="adm-field"><label htmlFor="pc">Category</label>
          <input id="pc" className="adm-in" value={p.category} onChange={(e) => set("category", e.target.value)} /></div>
      </div>
      <div className="adm-field"><label htmlFor="pg">Tags</label>
        <input id="pg" className="adm-in" value={tags} onChange={(e) => setTags(e.target.value)} />
        <small>Comma separated, e.g. backend, nextjs, ai</small></div>
      <div className="adm-field"><label htmlFor="pe">Excerpt</label>
        <textarea id="pe" className="adm-in" rows={2} value={p.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
        <small>One or two sentences shown on the blog list.</small></div>

      <div className="adm-field">
        <div className="adm-tabs-sm">
          <label htmlFor="pb">Body ({words} words)</label>
          <span>
            <button type="button" className={!preview ? "on" : ""} onClick={() => setPreview(false)}>Write</button>
            <button type="button" className={preview ? "on" : ""} onClick={() => setPreview(true)}>Preview</button>
          </span>
        </div>
        {preview ? (
          <div className="prose adm-preview"><PostBody blocks={blocks} /></div>
        ) : (
          <textarea id="pb" className="adm-in adm-mono" rows={22} value={p.body} onChange={(e) => set("body", e.target.value)} />
        )}
        <small>
          ## Heading · ### Smaller heading · - list item · **bold** · `code` · [link text](https://…) · three backticks to fence a code block.
        </small>
      </div>

      <label className="adm-check"><input type="checkbox" checked={p.published} onChange={(e) => set("published", e.target.checked)} /><span>Published</span><small>Untick to hide it from the site without deleting.</small></label>
      <label className="adm-check"><input type="checkbox" checked={p.placeholder} onChange={(e) => set("placeholder", e.target.checked)} /><span>Mark as placeholder template</span></label>

      <div className="adm-bar">
        <button className="btn solid" disabled={busy || !dbConfigured || !p.title || !p.excerpt} onClick={save}>{busy ? "Saving…" : "Save post"}</button>
        {p.published && p.slug && !isNew && <a className="btn" href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer">View live ↗</a>}
        {source === "saved" &&
          (confirmDel ? (
            <span className="adm-confirm">
              {isBuiltIn ? "Discard your edits and restore the original?" : "Delete this post permanently?"}{" "}
              <button className="adm-link" onClick={remove}>Yes</button> <button className="adm-link" onClick={() => setConfirmDel(false)}>Cancel</button>
            </span>
          ) : (
            <button className="adm-link" onClick={() => setConfirmDel(true)}>{isBuiltIn ? "Restore original" : "Delete post"}</button>
          ))}
        {msg && <span role="status" className={msg.ok ? "adm-ok" : "adm-err"}>{msg.text}</span>}
      </div>
    </div>
  );
}
