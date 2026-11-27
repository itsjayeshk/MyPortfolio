import type { Metadata } from "next";
import Link from "next/link";
import { posts, readingTime } from "@/data/blog";
import PageHead from "@/components/ui/PageHead";

export const metadata: Metadata = {
  title: "Blog",
  description: "Technical articles by Jayesh Khandelwal.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  const tags = Array.from(new Set(posts.flatMap((p) => p.tags))).sort();
  return (
    <div className="wrap">
      <PageHead label="Blog" title="BLOG" lead="Technical writing. The two articles below are labelled placeholder templates until real posts replace them." />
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
