import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { getAllArticles } from "@/lib/writing";
import { formatShortDate } from "@/lib/cms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Essays, technical notes, and founder observations by Raey Tesfaye on software engineering, AI, product design, and Ethiopian technology.",
};

export default async function WritingPage() {
  const articles = await getAllArticles();

  return (
    <div className="divide-y divide-border">
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
          03 / Writing
        </span>
        <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-[1.08] tracking-[-0.02em] text-foreground sm:text-6xl">
          Notes on building software, AI, and products.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-[1.6] text-muted-foreground text-pretty">
          Essays, technical breakdowns, and lessons from building in Addis Ababa.
        </p>
        {articles.length > 0 && (
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground tabular-nums">
            {articles.length} {articles.length === 1 ? "essay" : "essays"} · Updated regularly
          </p>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        {articles.length > 0 ? (
          <div className="divide-y divide-border border-y border-border">
            {articles.map((article) => (
              <Link
                key={article.slug}
                href={`/writing/${article.slug}`}
                className="group grid grid-cols-1 gap-4 py-7 transition-colors hover:bg-surface/40 px-3 -mx-3 rounded-sm md:grid-cols-12 md:items-baseline"
              >
                <div className="md:col-span-3 font-mono text-xs text-muted-foreground tabular-nums">
                  <time dateTime={article.date}>{formatShortDate(article.date)}</time>
                </div>
                <div className="md:col-span-7 space-y-1.5">
                  <h2 className="font-serif text-2xl text-foreground group-hover:text-accent transition-colors">
                    {article.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
                    {article.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-accent">
                      {article.category}
                    </span>
                    {article.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-sm border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="md:col-span-2 flex items-center md:justify-end gap-1.5 font-mono text-xs text-muted-foreground tabular-nums">
                  <span>{article.readingTimeMinutes} min</span>
                  <ArrowRight
                    className="size-3.5 transition-transform group-hover:translate-x-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-md border border-border bg-surface-elevated p-8 sm:p-12 max-w-3xl">
            <div className="inline-flex size-10 items-center justify-center rounded-sm border border-border bg-surface mb-5">
              <BookOpen className="size-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
              Publication Desk · Empty State
            </div>
            <h2 className="mt-2 font-serif text-3xl text-foreground">
              First essays are in preparation.
            </h2>
            <p className="mt-3 text-sm leading-[1.65] text-muted-foreground text-pretty">
              Rather than filling this space with placeholder posts, articles
              appear here as they are written and published. Upcoming notes cover
              Ethiopian speech intelligence at Andebet AI, agent-native
              infrastructure at Smoooth, and software craft.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/projects"
                className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-primary px-4 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 active:scale-[0.96]"
              >
                <span>Explore projects instead</span>
                <ArrowRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:border-border-strong"
              >
                <span>Get in touch</span>
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
