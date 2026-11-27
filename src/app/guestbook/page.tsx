import type { Metadata } from "next";
import PageHead from "@/components/ui/PageHead";
import GuestbookForm from "@/components/contact/GuestbookForm";
import { isDbConfigured, listApprovedEntries, type GuestEntry } from "@/lib/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Guestbook",
  description: "Leave a message for Jayesh Khandelwal. Messages are reviewed before they appear.",
  alternates: { canonical: "/guestbook" },
};

export default async function GuestbookPage() {
  const configured = isDbConfigured();
  let entries: GuestEntry[] = [];
  let failed = false;
  if (configured) {
    try {
      entries = await listApprovedEntries();
    } catch {
      failed = true;
    }
  }

  return (
    <div className="wrap">
      <PageHead label="Guestbook" title="GUESTBOOK" lead="Leave a note. Every message is reviewed before it is shown." />

      {!configured && (
        <div className="notice" style={{ marginBottom: 32 }}>
          The guestbook is not connected to a database yet, so submissions are disabled. Set DATABASE_URL to turn it on.
        </div>
      )}
      {failed && <div className="notice err" style={{ marginBottom: 32 }}>Messages could not be loaded right now.</div>}

      <GuestbookForm disabled={!configured} />

      <section className="sec" style={{ marginTop: 56, paddingBottom: 72 }}>
        <span className="lbl">Messages</span>
        <div style={{ marginTop: 24 }}>
          {entries.length === 0 ? (
            <div className="notice">No approved messages yet.</div>
          ) : (
            entries.map((e) => (
              <div key={e.id} className="tl-r">
                <div className="tl-d">{new Date(e.createdAt).toISOString().slice(0, 10)}</div>
                <div className="tl-m">
                  <b>{e.name}</b>
                  <span style={{ color: "var(--fg)", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{e.message}</span>
                  {e.website && (
                    <a href={e.website} target="_blank" rel="nofollow ugc noopener noreferrer" className="mono" style={{ color: "var(--acc)", fontSize: 12 }}>
                      {e.website} &#8599;
                    </a>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
