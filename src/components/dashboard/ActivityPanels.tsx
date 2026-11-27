import type { GithubData } from "@/lib/github";
import type { LeetCodeData } from "@/lib/leetcode";

export function SolvedDots({ total }: { total: number }) {
  return (
    <div className="dots" role="img" aria-label={`${total} dots, one for each LeetCode problem solved`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i === total - 1 ? "d last" : "d"} />
      ))}
    </div>
  );
}

export function LeetCodePanel({ data }: { data: LeetCodeData }) {
  return (
    <div className="act-l">
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "8px 16px" }}>
        <span className="dm" style={{ fontSize: "clamp(56px, 9vw, 96px)" }}>
          {data.total}
        </span>
        <span className="lbl" style={{ margin: 0 }}>
          problems solved on LeetCode
        </span>
      </div>
      <SolvedDots total={data.total} />
      <div className="chips" style={{ marginTop: 20 }}>
        {data.easy !== null && <span className="chip">Easy {data.easy}</span>}
        {data.medium !== null && <span className="chip">Medium {data.medium}</span>}
        {data.hard !== null && <span className="chip">Hard {data.hard}</span>}
        {data.rating !== null && <span className="chip">Contest rating {data.rating}</span>}
        {data.globalRanking !== null && <span className="chip">Global rank {data.globalRanking.toLocaleString("en-US")}</span>}
      </div>
      {data.note && (
        <p className="ph" style={{ marginTop: 16, marginBottom: 0 }}>
          {data.note}
        </p>
      )}
    </div>
  );
}

export function ContributionGraph({ data }: { data: GithubData }) {
  if (!data.contributions) {
    return <div className="notice">Contribution graph is unavailable right now. The data source did not respond.</div>;
  }
  // Pad the first week so rows line up with weekdays (Sunday first).
  const first = new Date(data.contributions[0].date + "T00:00:00Z").getUTCDay();
  const cells: ({ date: string; count: number; level: number } | null)[] = [...Array(first).fill(null), ...data.contributions];
  return (
    <div>
      <div className="contrib-wrap">
        <div className="contrib" role="img" aria-label={`GitHub contributions over the last year: ${data.totalContributions ?? "unknown"} total`}>
          {cells.map((c, i) =>
            c ? <i key={c.date} className={c.level ? `l${c.level}` : ""} title={`${c.count} on ${c.date}`} /> : <i key={`pad-${i}`} style={{ background: "transparent" }} />,
          )}
        </div>
      </div>
      <p className="ph" style={{ marginBottom: 0 }}>
        {data.totalContributions ?? "?"} contributions in the last year. Source: github-contributions-api.jogruber.de (third party).
      </p>
    </div>
  );
}

export function RepoGrid({ data }: { data: GithubData }) {
  if (!data.ok) {
    return (
      <div className="notice">
        GitHub data could not be loaded right now. You can still visit{" "}
        <a href={data.profileUrl} style={{ color: "var(--acc)" }} target="_blank" rel="noopener noreferrer">
          {data.profileUrl}
        </a>
        .
      </div>
    );
  }
  if (data.repos.length === 0) return <div className="notice">No public repositories to show yet.</div>;
  return (
    <div className="repo-grid">
      {data.repos.map((r) => (
        <a key={r.name} className="repo" href={r.url} target="_blank" rel="noopener noreferrer">
          <span className="mono" style={{ fontSize: 14 }}>
            {r.name} &#8599;
          </span>
          <span className="muted" style={{ fontSize: 14 }}>
            {r.description ?? "No description."}
          </span>
          <span className="ph" style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            {r.language && <span>{r.language}</span>}
            <span>{r.stars} stars</span>
            <span>{r.forks} forks</span>
          </span>
        </a>
      ))}
    </div>
  );
}
