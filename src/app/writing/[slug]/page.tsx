import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { MarkdownContent } from "@/components/markdown-content";
import { PrivatePostGate } from "@/components/private-post-gate";
import { LockPrivatePostButton } from "@/components/lock-private-post-button";
import { Monogram } from "@/components/monogram";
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
    <div className="bg-background">
      <article className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
        <Link
          href="/writing"
          className="inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Writing</span>
        </Link>

        <header className="mt-8 max-w-[68ch]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-muted-foreground">
            <span className="font-medium text-accent">{article.category}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={article.date}>{formatArticleDate(article.date)}</time>
            <span aria-hidden="true">·</span>
            <span>{article.readingTimeMinutes} min read</span>
          </div>

          <h1 className="mt-4 font-serif text-[2.35rem] font-medium leading-[1.08] tracking-[-0.02em] text-foreground text-balance sm:text-[3rem]">
            {article.title}
          </h1>
          {article.description && (
            <p className="mt-5 font-serif text-[1.18rem] leading-[1.62] text-muted-foreground text-pretty sm:text-[1.3rem]">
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
              className="mt-9 aspect-[16/9] w-full rounded-lg border border-border object-cover"
            />
          )}
        </header>

        {article.headings.length >= 2 && (
          <nav
            aria-label="Table of contents"
            className="mt-9 max-w-[68ch] border-y border-border py-4"
          >
            <div className="font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
              Contents
            </div>
            <ol className="mt-2.5 space-y-1.5 text-sm leading-relaxed">
              {article.headings.map((heading) => (
                <li key={heading.id} className={heading.level === 3 ? "pl-4" : undefined}>
                  <a
                    href={`#${heading.id}`}
                    className="rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {heading.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="mt-10 max-w-[68ch]">
          {article.content.trim() ? (
            <MarkdownContent markdown={article.content} />
          ) : (
            <p className="font-serif text-base italic text-muted-foreground">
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
            className={`flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between ${
              article.tags.length > 0 ? "mt-6" : ""
            }`}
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
                  <h3 className="mt-2 font-serif text-[1.15rem] font-medium leading-snug tracking-[-0.01em] text-foreground transition-colors group-hover:text-accent">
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
    </div>
  );
}
