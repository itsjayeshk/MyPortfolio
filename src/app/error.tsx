"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="wrap boot">
      <span className="lbl">Error</span>
      <h1 className="dm" style={{ fontSize: "clamp(40px, 9vw, 96px)", margin: 0 }}>
        SOMETHING BROKE
      </h1>
      <p className="muted" style={{ maxWidth: 480, textAlign: "center" }}>
        This page hit an unexpected error. You can try again or head back home.
      </p>
      <div className="cta">
        <button type="button" className="btn solid" onClick={reset}>
          Try again
        </button>
        <Link href="/" className="btn">
          Home
        </Link>
      </div>
    </div>
  );
}
