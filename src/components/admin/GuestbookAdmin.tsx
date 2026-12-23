"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

interface Entry { id: number; name: string; message: string; website: string | null; approved: boolean; createdAt: string }

export default function GuestbookAdmin() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    const r = await api("/api/admin/guestbook", "GET");
    if (!r.ok) return setErr(r.error);
    if (r.data.dbConfigured === false) return setErr("DATABASE_URL is not set.");
    setErr("");
    setEntries(r.data.entries);
  }, []);
  useEffect(() => { load(); }, [load]);

  const act = async (fn: () => ReturnType<typeof api>) => {
    const r = await fn();
    if (!r.ok) setErr(r.error);
    else load();
  };
  if (err) return <div className="notice err">{err}</div>;
  if (!entries) return <p className="muted">Loading messages…</p>;
  const pending = entries.filter((e) => !e.approved);
  const live = entries.filter((e) => e.approved);

  const Item = ({ e }: { e: Entry }) => (
    <li>
      <div>
        <strong>{e.name}</strong> <span className="muted adm-meta">{new Date(e.createdAt).toLocaleString()}</span>
        <p style={{ margin: "6px 0" }}>{e.message}</p>
        {e.website && <span className="muted adm-meta">{e.website}</span>}
      </div>
      <div className="adm-actions">
        {e.approved ? (
          <button className="btn" onClick={() => act(() => api("/api/admin/guestbook", "PATCH", { id: e.id, approved: false }))}>Hide</button>
        ) : (
          <button className="btn solid" onClick={() => act(() => api("/api/admin/guestbook", "PATCH", { id: e.id, approved: true }))}>Approve</button>
        )}
        <button className="btn" onClick={() => act(() => api(`/api/admin/guestbook?id=${e.id}`, "DELETE"))}>Delete</button>
      </div>
    </li>
  );

  return (
    <div className="adm-section">
      <span className="lbl">Waiting for review ({pending.length})</span>
      <ul className="adm-list">{pending.map((e) => <Item key={e.id} e={e} />)}{pending.length === 0 && <li className="muted">Nothing waiting.</li>}</ul>
      <span className="lbl">Shown on the site ({live.length})</span>
      <ul className="adm-list">{live.map((e) => <Item key={e.id} e={e} />)}{live.length === 0 && <li className="muted">No approved messages yet.</li>}</ul>
    </div>
  );
}
