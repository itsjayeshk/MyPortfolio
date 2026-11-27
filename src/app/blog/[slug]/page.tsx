import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, posts, readingTime, relatedPosts } from "@/data/blog";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    robots: post.placeholder ? { index: false, follow: true } : undefined,
    openGraph: { type: "article", title: post.title, description: post.excerpt, publishedTime: post.date },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const related = relatedPosts(post);

  return (
    <div className="wrap">
      <article className="page-head">
        <span className="lbl">{post.category}</span>
        <h1 style={{ fontSize: "clamp(32px, 6vw, 64px)", fontWeight: 500, letterSpacing: "-.02em", lineHeight: 1.05, margin: "24px 0 16px", maxWidth: 820 }}>
          {post.title}
        </h1>
        <p className="ph">
          <time dateTime={post.date}>{post.date}</time> &middot; {readingTime(post)} min read &middot; {post.tags.map((t) => `#${t}`).join(" ")}
        </p>
        {post.placeholder && (
          <div className="notice" style={{ margin: "24px 0", maxWidth: 680 }}>
            Placeholder template. This is not a real article and contains no personal experience.
          </div>
        )}
        <div className="prose" style={{ marginTop: 32 }}>
          {post.body.map((b, i) => (b.startsWith("## ") ? <h2 key={i}>{b.slice(3)}</h2> : <p key={i}>{b}</p>))}
        </div>
      </article>

      {related.length > 0 && (
        <section className="sec">
          <span className="lbl">Related articles</span>
          <div className="cards" style={{ marginTop: 24 }}>
            {related.map((r) => (
              <Link key={r.slug} href={`/blog/${r.slug}`} className="post">
                <h3>{r.title}</h3>
                <span className="ph">{r.date}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
      <div style={{ paddingBottom: 72 }}>
        <Link href="/blog" className="btn">&larr; All articles</Link>
      </div>
    </div>
  );
}
