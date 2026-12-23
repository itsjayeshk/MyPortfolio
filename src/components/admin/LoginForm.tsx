"use client";
import { useState } from "react";
import { api } from "./api";

export default function LoginForm({ configured }: { configured: boolean }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const r = await api("/api/admin/login", "POST", { password: pw });
    if (r.ok) window.location.reload();
    else {
      setErr(r.error);
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="adm-login">
      {!configured && (
        <div className="notice err">
          Admin is not set up yet. In Render, add an environment variable <code>ADMIN_PASSWORD</code> (at least 10 characters) and redeploy.
        </div>
      )}
      <div className="adm-field">
        <label htmlFor="admin-pw">Password</label>
        <input id="admin-pw" className="adm-in" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} disabled={!configured} />
      </div>
      <button className="btn solid" disabled={busy || !configured || !pw}>{busy ? "Checking…" : "Sign in"}</button>
      {err && <p role="alert" className="adm-err">{err}</p>}
    </form>
  );
}
