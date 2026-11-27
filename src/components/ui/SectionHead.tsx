import Link from "next/link";

export default function SectionHead({ label, href, linkLabel }: { label: string; href?: string; linkLabel?: string }) {
  return (
    <div className="sec-h">
      <span className="lbl">{label}</span>
      {href && (
        <Link href={href} className="mono" style={{ fontSize: 13, color: "var(--mut)" }}>
          {linkLabel ?? "all"} &rarr;
        </Link>
      )}
    </div>
  );
}
