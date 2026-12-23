import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { MarkdownContent } from "@/components/markdown-content";
import { PrivatePostGate } from "@/components/private-post-gate";
import { LockPrivatePostButton } from "@/components/lock-private-post-button";
import { formatArticleDate, formatShortDate } from "@/lib/cms";
import { getReaderArticle, getRelatedArticles } from "@/lib/writing";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getReaderArticle(slug);
  if (!result) return { title: "Article Not Found" };

  if (result.state === "locked") {
    return {
      title: `${result.preview.title} — Private`,
      description: "A private, password-protected entry.",
      robots: { index: false, follow: false, nocache: true },
    };
  }

  const { article } = result;
  const isPrivate = result.state === "unlocked";

  return {
    title: article.title,
    description: article.description || undefined,
    robots: isPrivate ? { index: false, follow: false, nocache: true } : undefined,
    openGraph: {
      type: "article",
      title: article.title,
      description: article.description || undefined,
      publishedTime: article.date,
      images: article.coverImage ? [{ url: article.coverImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.description || undefined,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getReaderArticle(slug);
  if (!result) notFound();

  if (result.state === "locked") {
    return <PrivatePostGate preview={result.preview} />;
  }

  const { article } = result;
  const isPrivate = result.state === "unlocked";
  const related = await getRelatedArticles(article.slug);

  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <Link
        href="/writing"
        className="mb-8 inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
        <span>Back to writing</span>
      </Link>

      <header className="mb-10 border-b border-border pb-8">
        <div className="mb-4 flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums text-muted-foreground">
          <span className="uppercase tracking-[0.06em] text-accent">{article.category}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={article.date}>{formatArticleDate(article.date)}</time>
          <span aria-hidden="true">·</span>
          <span>{article.readingTimeMinutes} min read</span>
        </div>

        <h1 className="font-serif text-4xl leading-[1.08] tracking-[-0.02em] text-foreground sm:text-5xl">
          {article.title}
        </h1>
        {article.description && (
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground text-pretty">
            {article.description}
          </p>
        )}

        {isPrivate && (
          <div className="mt-5 flex flex-wrap items-center gap-2.5 rounded-md border border-border bg-surface/70 px-3 py-2">
            <LockKeyhole className="size-3.5 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
            <span className="text-xs leading-relaxed text-muted-foreground">
              Private entry — unlocked on this device.
            </span>
            <LockPrivatePostButton slug={article.slug} />
          </div>
        )}

        {article.coverImage && (
          // Covers can reference arbitrary https URLs, so a native img avoids
          // maintaining a next/image remotePatterns allow-list.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={article.coverImage}
            alt=""
            className="mt-8 aspect-[16/9] w-full rounded-md border border-border object-cover"
          />
        )}
      </header>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        {article.headings.length > 0 && (
          <aside className="lg:order-2 lg:col-span-4">
            <div className="sticky top-24 rounded-sm border border-border bg-surface/40 p-4">
              <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                On this page
              </div>
              <nav aria-label="Table of contents" className="space-y-1.5 text-xs">
                {article.headings.map((heading) => (
                  <a
                    key={heading.id}
                    href={`#${heading.id}`}
                    className={
                      heading.level === 3
                        ? "block pl-3 text-muted-foreground transition-colors hover:text-foreground"
                        : "block text-foreground transition-colors hover:text-accent"
                    }
                  >
                    {heading.text}
                  </a>
                ))}
              </nav>
            </div>
          </aside>
        )}

        <div className="editorial-measure lg:order-1 lg:col-span-8">
          {article.content.trim() ? (
            <MarkdownContent markdown={article.content} />
          ) : (
            <p className="text-sm italic text-muted-foreground">This post is empty.</p>
          )}

          {article.tags.length > 0 && (
            <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-border pt-6">
              <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                Filed under
              </span>
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-sm border border-border bg-surface px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-border pt-10">
          <h2 className="mb-4 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
            More writing
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {related.map((rel) => (
              <Link
                key={rel.slug}
                href={`/writing/${rel.slug}`}
                className="group rounded-sm border border-border bg-surface/40 p-4 transition-colors hover:border-border-strong"
              >
                <div className="font-mono text-[10px] text-muted-foreground tabular-nums">
                  {formatShortDate(rel.date)}
                </div>
                <div className="mt-1 text-sm font-medium text-foreground transition-colors group-hover:text-accent">
                  {rel.title}
                </div>
                {rel.description && (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {rel.description}
                  </p>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
