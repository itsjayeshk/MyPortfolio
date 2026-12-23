import type { Metadata } from "next";
import PageHead from "@/components/ui/PageHead";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Now",
  description: "What Jayesh Khandelwal is currently building and learning.",
  alternates: { canonical: "/now" },
};

const Block = ({ label, items }: { label: string; items: string[] }) => (
  <section className="sec">
    <span className="lbl">{label}</span>
    <div style={{ marginTop: 24 }}>
      {items.length ? (
        <ul className="list" style={{ fontSize: 17 }}>
          {items.map((i) => <li key={i}>{i}</li>)}
        </ul>
      ) : (
        <div className="notice">Nothing listed yet. Edit src/data/now.ts.</div>
      )}
    </div>
  </section>
);

export default async function NowPage() {
  const { now } = await getContent();
  return (
    <div className="wrap">
      <PageHead
        label="Now"
        title="NOW"
        lead={now.updatedAt ? `Last updated ${now.updatedAt}.` : "This page has not been updated yet, so it only shows ongoing roles from the resume."}
      />
      <Block label="Ongoing roles (from resume)" items={now.ongoing} />
      <Block label="Currently building" items={now.building} />
      <Block label="Currently learning" items={now.learning} />
      <Block label="Exploring" items={now.exploring} />
      <Block label="Recent milestones" items={now.milestones} />
    </div>
  );
}
