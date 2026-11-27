import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap boot">
      <span className="lbl">Error 404</span>
      <h1 className="dm" style={{ fontSize: "clamp(72px, 20vw, 220px)", margin: 0 }}>
        404
      </h1>
      <p className="muted" style={{ maxWidth: 480, textAlign: "center" }}>
        This page does not exist. Try the command palette (Ctrl K) or go back to a page that does.
      </p>
      <div className="cta">
        <Link href="/" className="btn solid">
          Home
        </Link>
        <Link href="/projects" className="btn">
          Projects
        </Link>
        <Link href="/ask" className="btn">
          Ask KERNEL
        </Link>
      </div>
    </div>
  );
}
