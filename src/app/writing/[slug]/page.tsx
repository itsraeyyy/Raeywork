import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { MarkdownContent } from "@/components/markdown-content";
import { PrivatePostGate } from "@/components/private-post-gate";
import { LockPrivatePostButton } from "@/components/lock-private-post-button";
import { Monogram } from "@/components/monogram";
import { ReadingProgress } from "@/components/reading-progress";
import { TableOfContents } from "@/components/table-of-contents";
import {
  formatArticleDate,
  formatShortDate,
  shouldShowTableOfContents,
} from "@/lib/cms";
import { cn } from "@/lib/utils";
import { getReaderArticle, getRelatedArticles } from "@/lib/writing";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getReaderArticle(slug);
  if (!result) notFound();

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
  const hasTableOfContents = shouldShowTableOfContents(article);
  const showReadingProgress = article.readingTimeMinutes >= 4;

  return (
    <div className="bg-background">
      {showReadingProgress && <ReadingProgress targetId="article-reading" />}

      <div
        className={cn(
          "mx-auto px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20",
          hasTableOfContents ? "max-w-5xl" : "max-w-3xl",
        )}
      >
        <div
          className={cn(
            "grid grid-cols-1 gap-10",
            hasTableOfContents &&
              "xl:grid-cols-[minmax(0,40rem)_13rem] xl:justify-center xl:gap-14",
          )}
        >
          <article
            id="article-reading"
            className={cn(
              "min-w-0 w-full",
              hasTableOfContents && "mx-auto max-w-3xl xl:mx-0 xl:max-w-none",
            )}
          >
            <Link
              href="/writing"
              className="inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Writing</span>
            </Link>

            <header className="mt-8">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-muted-foreground">
                <span className="font-medium text-accent">{article.category}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={article.date}>{formatArticleDate(article.date)}</time>
                <span aria-hidden="true">·</span>
                <span>{article.readingTimeMinutes} min read</span>
              </div>

              <h1 className="mt-4 max-w-[24ch] text-[2.05rem] font-semibold leading-[1.12] tracking-[-0.035em] text-foreground text-balance sm:text-[2.7rem]">
                {article.title}
              </h1>
              {article.description && (
                <p className="mt-5 max-w-[62ch] text-[16.5px] leading-[1.7] text-muted-foreground text-pretty sm:text-[18px]">
                  {article.description}
                </p>
              )}

              {isPrivate && (
                <div className="mt-6 flex flex-wrap items-center gap-2.5 rounded-lg border border-border bg-surface/50 px-3.5 py-2.5">
                  <LockKeyhole
                    className="size-3.5 shrink-0 text-muted-foreground"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="text-xs leading-relaxed text-muted-foreground">
                    Private — unlocked on this device.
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
                  className="mt-9 aspect-[16/9] w-full rounded-xl border border-border object-cover"
                />
              )}
            </header>

            {hasTableOfContents && (
              <TableOfContents headings={article.headings} variant="inline" />
            )}

            <div
              className={cn(
                "max-w-[68ch]",
                hasTableOfContents ? "mt-8" : "mt-10",
              )}
            >
              {article.content.trim() ? (
                <MarkdownContent markdown={article.content} />
              ) : (
                <p className="text-base italic text-muted-foreground">
                  This post is empty.
                </p>
              )}
            </div>

            <footer className="mt-14 border-t border-border pt-6">
              {article.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="mr-1">Filed under</span>
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-border bg-surface/50 px-2 py-0.5"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div
                className={cn(
                  "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
                  article.tags.length > 0 && "mt-6",
                )}
              >
                <Link
                  href="/about"
                  className="group inline-flex items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  <Monogram size={28} className="text-foreground" />
                  <span>
                    <span className="block text-sm font-medium text-foreground transition-colors group-hover:text-accent">
                      Raey Tesfaye
                    </span>
                    <span className="block text-xs leading-relaxed text-muted-foreground">
                      Founder and software builder in Addis Ababa.
                    </span>
                  </span>
                </Link>
                <Link
                  href="/writing"
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span>All writing</span>
                  <ArrowRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                </Link>
              </div>
            </footer>

            {related.length > 0 && (
              <section
                aria-labelledby="related-writing"
                className="mt-14 border-t border-border pt-8"
              >
                <h2
                  id="related-writing"
                  className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
                >
                  More writing
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {related.map((rel) => (
                    <Link
                      key={rel.slug}
                      href={`/writing/${rel.slug}`}
                      className="group rounded-lg border border-border bg-surface/30 p-4 transition-colors hover:border-border-strong hover:bg-surface/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                        <span className="font-medium text-accent">{rel.category}</span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={rel.date}>{formatShortDate(rel.date)}</time>
                      </div>
                      <h3 className="mt-2 text-[15.5px] font-medium leading-snug tracking-[-0.01em] text-foreground transition-colors group-hover:text-accent">
                        {rel.title}
                      </h3>
                      {rel.description && (
                        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground text-pretty">
                          {rel.description}
                        </p>
                      )}
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </article>

          {hasTableOfContents && (
            <TableOfContents headings={article.headings} variant="sidebar" />
          )}
        </div>
      </div>
    </div>
  );
}
