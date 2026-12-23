/* eslint-disable @typescript-eslint/no-explicit-any */
export async function api(url: string, method: "GET" | "PUT" | "PATCH" | "DELETE" | "POST", body?: unknown): Promise<{ ok: true; data: any } | { ok: false; error: string; status: number }> {
  try {
    const res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      // DELETE carries no body but the server still wants the JSON content type for the CSRF check.
      ...(method === "DELETE" ? { headers: { "Content-Type": "application/json" } } : {}),
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error ?? `Request failed (${res.status}).`, status: res.status };
    return { ok: true, data };
  } catch {
    return { ok: false, error: "Network error. Check your connection and try again.", status: 0 };
  }
}
