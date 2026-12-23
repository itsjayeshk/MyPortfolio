import Link from "next/link";
import { getContent } from "@/lib/content";

export default async function Footer() {
  const { profile } = await getContent();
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
