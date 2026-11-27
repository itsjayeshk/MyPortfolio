import Link from "next/link";
import { profile } from "@/data/profile";

export default function Footer() {
  return (
    <footer className="wrap">
      <div className="foot">
        <span>&copy; {new Date().getFullYear()} {profile.name}</span>
        <span>{profile.location}</span>
        <span style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <Link href="/now">now</Link>
          <Link href="/guestbook">guestbook</Link>
          <Link href="/resume">resume</Link>
          <a href="/sitemap.xml">sitemap</a>
        </span>
      </div>
    </footer>
  );
}
