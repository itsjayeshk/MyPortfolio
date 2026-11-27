import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/data/projects";
import PageHead from "@/components/ui/PageHead";
import Chips from "@/components/ui/Chips";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.summary,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { title: p.name, description: p.summary, url: `/projects/${p.slug}` },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  return (
    <div className="wrap">
      <PageHead label={`Case study / ${p.status}`} title={p.name.toUpperCase()} lead={p.summary} />

      <div className="linkrow" style={{ marginBottom: 48 }}>
        {p.repoUrl ? (
          <a href={p.repoUrl} target="_blank" rel="noopener noreferrer">GitHub repository &#8599;</a>
        ) : (
          <span className="ph">[GitHub repo URL not set]</span>
        )}
        {p.liveUrl ? (
          <a href={p.liveUrl} target="_blank" rel="noopener noreferrer">Live deployment &#8599;</a>
        ) : (
          <span className="ph">[Live URL not set]</span>
        )}
      </div>

      <section className="sec">
        <span className="lbl">Overview</span>
        <div className="prose" style={{ marginTop: 24 }}><p>{p.overview}</p></div>
      </section>

      <section className="sec">
        <span className="lbl">Features</span>
        <ul className="list" style={{ marginTop: 24, fontSize: 17, maxWidth: 680 }}>
          {p.features.map((f) => <li key={f}>{f}</li>)}
        </ul>
      </section>

      <section className="sec">
        <span className="lbl">Technology stack</span>
        <div style={{ marginTop: 24 }}><Chips items={p.stack} /></div>
      </section>
      {p.screenshots.length > 0 && (
  <section className="sec">
    <span className="lbl">Screenshots</span>
    <div className="cards" style={{ marginTop: 24 }}>
      {p.screenshots.map((s) => (
        <figure key={s.src} className="card" style={{ margin: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.src} alt={s.alt} style={{ width: "100%", height: "auto", display: "block" }} />
          <figcaption className="ph" style={{ padding: 12 }}>{s.alt}</figcaption>
        </figure>
      ))}
    </div>
  </section>
)}

      <section className="sec">
        <span className="lbl">Data flow</span>
        <ol className="list" style={{ marginTop: 24, fontSize: 17, maxWidth: 680 }}>
          {p.dataFlow.map((s) => <li key={s}>{s}</li>)}
        </ol>
        <p className="ph" style={{ marginTop: 16 }}>Derived from the project description on the resume. A detailed architecture diagram is pending.</p>
      </section>

      <section className="sec">
        <span className="lbl">Still to write</span>
        <p className="muted" style={{ marginTop: 24, maxWidth: 640 }}>
          These sections need Jayesh&apos;s own words and are intentionally left empty instead of invented.
        </p>
        <div className="chips" style={{ marginTop: 16 }}>
          {p.pending.map((s) => <span key={s} className="chip">[{s}]</span>)}
        </div>
      </section>

      <div style={{ paddingBottom: 72 }}>
        <Link href="/projects" className="btn">&larr; All projects</Link>
      </div>
    </div>
  );
}
