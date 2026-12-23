import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/ui/PageHead";
import { getContent, readingTime } from "@/lib/content";

export const metadata: Metadata = {
  title: "Blog",
  description: "Technical articles by Jayesh Khandelwal.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const { posts } = await getContent();
  const tags = Array.from(new Set(posts.flatMap((p) => p.tags))).sort();
  return (
    <div className="wrap">
      <PageHead label="Blog" title="BLOG" lead="Technical writing about what I build and learn." />
      <div className="chips" style={{ marginBottom: 32 }} aria-label="Tags">
        {tags.map((t) => <span key={t} className="chip">#{t}</span>)}
      </div>
      {posts.length === 0 ? (
        <div className="notice">No articles yet.</div>
      ) : (
        <div className="cards" style={{ paddingBottom: 72 }}>
          {posts.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="post">
              <span className="tag">{p.placeholder ? "Placeholder template" : p.category}</span>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 500 }}>{p.title}</h2>
              <span className="muted" style={{ fontSize: 15 }}>{p.excerpt}</span>
              <span className="ph">{p.date} &middot; {readingTime(p)} min read &middot; {p.category}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
