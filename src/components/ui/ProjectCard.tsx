import type { Project } from "@/types";
import TrackedLink from "./TrackedLink";
import Chips from "./Chips";

export default function ProjectCard({ project: p, detailed = false }: { project: Project; detailed?: boolean }) {
  return (
    <article className="proj">
      <div className="proj-shot" style={p.screenshots.length ? { padding: 0 } : undefined} aria-hidden={p.screenshots.length === 0}>
  {p.screenshots.length ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={p.screenshots[0].src}
      alt={p.screenshots[0].alt}
      style={{ width: "100%", height: "100%", minHeight: 260, objectFit: "cover", objectPosition: "top", display: "block" }}
    />
  ) : (
    <span className="ph">[SCREENSHOT PENDING]</span>
  )}
</div>
      <div className="proj-b">
        <div className="proj-t">
          <h3 className="proj-n">
            <TrackedLink href={`/projects/${p.slug}`} event="project_click" props={{ project: p.slug }}>
              {p.name}
            </TrackedLink>
          </h3>
          <span className="tag">{p.status}</span>
        </div>
        <p className="muted" style={{ margin: 0 }}>
          {p.summary}
        </p>
        {detailed && (
          <ul>
            {p.features.slice(0, 4).map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        )}
        <Chips items={p.stack} />
        <div className="linkrow">
          <TrackedLink href={`/projects/${p.slug}`} event="project_click" props={{ project: p.slug }}>
            Case study &rarr;
          </TrackedLink>
          {p.repoUrl ? (
            <a href={p.repoUrl} target="_blank" rel="noopener noreferrer">
              GitHub &#8599;
            </a>
          ) : (
            <span className="ph">[GitHub repo URL not set]</span>
          )}
          {p.liveUrl ? (
            <a href={p.liveUrl} target="_blank" rel="noopener noreferrer">
              Live &#8599;
            </a>
          ) : (
            <span className="ph">[Live URL not set]</span>
          )}
        </div>
      </div>
    </article>
  );
}
