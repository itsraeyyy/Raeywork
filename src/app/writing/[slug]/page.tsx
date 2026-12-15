import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  getAllArticles,
  getArticleBySlug,
  getRelatedArticles,
} from "@/lib/writing";

export function generateStaticParams() {
  return getAllArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return { title: "Article Not Found" };

  return {
    title: article.title,
    description: article.description,
    openGraph: {
      type: "article",
      title: article.title,
      description: article.description,
      publishedTime: article.date,
    },
  };
}

function renderMarkdownBlocks(markdown: string) {
  const lines = markdown.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith("```")) {
      const lang = line.trim().slice(3).trim() || "text";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        <div
          key={`code-${i}`}
          className="my-6 overflow-hidden rounded-sm border border-border bg-surface"
        >
          <div className="border-b border-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
            {lang}
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-foreground">
            <code>{codeLines.join("\n")}</code>
          </pre>
        </div>
      );
      continue;
    }

    // Headings
    const h2 = line.match(/^##\s+(.+)$/);
    if (h2) {
      const text = h2[1].trim();
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-");
      blocks.push(
        <h2
          key={`h2-${i}`}
          id={id}
          className="mt-10 mb-3 font-serif text-2xl leading-[1.2] text-foreground sm:text-3xl"
        >
          {text}
        </h2>
      );
      i++;
      continue;
    }

    const h3 = line.match(/^###\s+(.+)$/);
    if (h3) {
      const text = h3[1].trim();
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-");
      blocks.push(
        <h3
          key={`h3-${i}`}
          id={id}
          className="mt-7 mb-2 text-lg font-medium text-foreground"
        >
          {text}
        </h3>
      );
      i++;
      continue;
    }

    // Unordered list
    if (line.trim().startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <ul
          key={`ul-${i}`}
          className="my-4 space-y-2 text-base leading-[1.65] text-muted-foreground"
        >
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-2.5 size-1 rounded-full bg-accent shrink-0" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    if (!line.trim()) {
      i++;
      continue;
    }

    blocks.push(
      <p
        key={`p-${i}`}
        className="my-4 text-base leading-[1.7] text-muted-foreground text-pretty"
      >
        {line}
      </p>
    );
    i++;
  }

  return blocks;
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const related = getRelatedArticles(article.slug);

  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <Link
        href="/writing"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors mb-8"
      >
        <ArrowLeft className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
        <span>Back to writing</span>
      </Link>

      <header className="border-b border-border pb-8 mb-10">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted-foreground tabular-nums mb-4">
          <span className="text-accent uppercase tracking-[0.06em]">
            {article.category}
          </span>
          <span aria-hidden="true">·</span>
          <time dateTime={article.date}>{article.date}</time>
          <span aria-hidden="true">·</span>
          <span>{article.readingTimeMinutes} min read</span>
        </div>

        <h1 className="font-serif text-4xl leading-[1.08] tracking-[-0.02em] text-foreground sm:text-5xl">
          {article.title}
        </h1>
        {article.description && (
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground text-pretty">
            {article.description}
          </p>
        )}
      </header>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        {article.headings.length > 0 && (
          <aside className="lg:col-span-4 lg:order-2">
            <div className="sticky top-24 rounded-sm border border-border bg-surface/40 p-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground mb-3">
                On this page
              </div>
              <nav aria-label="Table of contents" className="space-y-1.5 text-xs">
                {article.headings.map((h) => (
                  <a
                    key={h.id}
                    href={`#${h.id}`}
                    className={
                      h.level === 3
                        ? "block pl-3 text-muted-foreground hover:text-foreground transition-colors"
                        : "block text-foreground hover:text-accent transition-colors"
                    }
                  >
                    {h.text}
                  </a>
                ))}
              </nav>
            </div>
          </aside>
        )}

        <div className="lg:col-span-8 lg:order-1 editorial-measure">
          {renderMarkdownBlocks(article.content)}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-border pt-10">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground mb-4">
            More writing
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {related.map((rel) => (
              <Link
                key={rel.slug}
                href={`/writing/${rel.slug}`}
                className="rounded-sm border border-border bg-surface/40 p-4 hover:border-border-strong transition-colors"
              >
                <div className="font-mono text-[10px] text-muted-foreground tabular-nums">
                  {rel.date}
                </div>
                <div className="mt-1 text-sm font-medium text-foreground">
                  {rel.title}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
