import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAllArticles } from "@/lib/writing";
import { formatArticleDate } from "@/lib/cms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Essays and notes by Raey Tesfaye on software, AI, products, and building from Addis Ababa.",
};

function formatDayMonth(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default async function WritingPage() {
  const articles = await getAllArticles();
  const [lead, ...rest] = articles;

  const archive = new Map<string, typeof rest>();
  for (const article of rest) {
    const year = /^\d{4}/.test(article.date) ? article.date.slice(0, 4) : "Undated";
    const group = archive.get(year) ?? [];
    group.push(article);
    archive.set(year, group);
  }

  return (
    <div className="bg-background">
      <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
        <header className="border-b border-border pb-8">
          <h1 className="font-serif text-4xl font-medium tracking-[-0.02em] text-foreground sm:text-5xl">
            Writing
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-[1.7] text-muted-foreground text-pretty">
            Essays on software, AI, products, and the craft of building — written
            by Raey Tesfaye in Addis Ababa.
          </p>
        </header>

        {lead ? (
          <>
            <section aria-labelledby="latest-writing" className="pt-10">
              <h2
                id="latest-writing"
                className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
              >
                Latest
              </h2>
              <article className="mt-5">
                <Link
                  href={`/writing/${lead.slug}`}
                  className="group block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-muted-foreground">
                    <span className="font-medium text-accent">{lead.category}</span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={lead.date}>{formatArticleDate(lead.date)}</time>
                    <span aria-hidden="true">·</span>
                    <span>{lead.readingTimeMinutes} min read</span>
                  </div>
                  <h3 className="mt-3 max-w-2xl font-serif text-[2rem] font-medium leading-[1.12] tracking-[-0.02em] text-foreground transition-colors group-hover:text-accent sm:text-[2.5rem]">
                    {lead.title}
                  </h3>
                  {lead.description && (
                    <p className="mt-3 max-w-[60ch] text-[15.5px] leading-[1.7] text-muted-foreground text-pretty sm:text-base">
                      {lead.description}
                    </p>
                  )}
                  {lead.coverImage && (
                    <div className="mt-7 overflow-hidden rounded-lg border border-border bg-surface">
                      {/* Covers can reference arbitrary https URLs. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={lead.coverImage}
                        alt=""
                        className="aspect-[16/8] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.01]"
                      />
                    </div>
                  )}
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors group-hover:text-accent">
                    Read essay
                    <ArrowRight
                      className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </article>
            </section>

            {archive.size > 0 && (
              <section
                aria-labelledby="archive-writing"
                className="mt-14 border-t border-border pt-10"
              >
                <h2
                  id="archive-writing"
                  className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
                >
                  Archive
                </h2>
                <div className="mt-7 space-y-11">
                  {[...archive.entries()].map(([year, items]) => (
                    <div key={year}>
                      <h3 className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground/80">
                        {year}
                      </h3>
                      <div className="mt-3 divide-y divide-border border-t border-border">
                        {items.map((article) => (
                          <Link
                            key={article.slug}
                            href={`/writing/${article.slug}`}
                            className="group grid grid-cols-1 gap-1.5 rounded-sm py-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:grid-cols-[5.5rem_1fr] sm:gap-6"
                          >
                            <div className="pt-1 font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground tabular-nums">
                              {formatDayMonth(article.date)}
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <h4 className="font-serif text-[1.3rem] font-medium leading-snug tracking-[-0.01em] text-foreground transition-colors group-hover:text-accent">
                                  {article.title}
                                </h4>
                                <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                                  {article.readingTimeMinutes} min
                                </span>
                              </div>
                              {article.description && (
                                <p className="mt-1.5 line-clamp-2 max-w-[64ch] text-sm leading-relaxed text-muted-foreground text-pretty">
                                  {article.description}
                                </p>
                              )}
                              <div className="mt-2 text-xs text-muted-foreground">
                                {article.category}
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        ) : (
          <div className="py-20 sm:py-24">
            <p className="font-serif text-xl font-medium text-foreground">
              Nothing published here yet.
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              New essays will appear here as they are written and published.
            </p>
            <Link
              href="/projects"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-accent"
            >
              <span>Explore projects</span>
              <ArrowRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
