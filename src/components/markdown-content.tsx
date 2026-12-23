import * as React from "react";
import { marked, type Token, type Tokens } from "marked";
import { slugify } from "@/lib/markdown-utils";

const SAFE_LINK = /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i;
const SAFE_IMAGE = /^(https?:\/\/|\/(?!\/))/i;

function safeUrl(url: string, kind: "link" | "image"): string | null {
  const value = url.trim();
  if (kind === "image" && SAFE_IMAGE.test(value)) return value;
  if (kind === "link" && SAFE_LINK.test(value)) return value;
  return null;
}

function createSlugger() {
  const counts = new Map<string, number>();
  return (text: string) => {
    const base = slugify(text);
    const count = counts.get(base) ?? 0;
    counts.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };
}

/**
 * Extracts the h2/h3 outline from Markdown. Uses the same slug sequence as
 * <MarkdownContent /> so table-of-contents links always land on the heading.
 */
export function extractHeadings(markdown: string): Array<{ id: string; text: string; level: 2 | 3 }> {
  const slug = createSlugger();
  const headings: Array<{ id: string; text: string; level: 2 | 3 }> = [];
  const tokens = marked.lexer(markdown, { gfm: true, breaks: false });

  for (const token of tokens) {
    if (token.type !== "heading") continue;
    const heading = token as Tokens.Heading;
    const id = slug(heading.text);
    if (heading.depth === 2 || heading.depth === 3) {
      headings.push({ id, text: heading.text, level: heading.depth });
    }
  }
  return headings;
}

function renderInline(tokens: Token[] | undefined, keyPrefix: string): React.ReactNode[] {
  if (!tokens) return [];
  return tokens.map((token, index) => {
    const key = `${keyPrefix}-${index}`;
    switch (token.type) {
      case "text": {
        const text = token as Tokens.Text;
        if (text.tokens && text.tokens.length > 0) {
          return <React.Fragment key={key}>{renderInline(text.tokens, key)}</React.Fragment>;
        }
        return <React.Fragment key={key}>{text.text}</React.Fragment>;
      }
      case "escape": {
        return <React.Fragment key={key}>{(token as Tokens.Escape).text}</React.Fragment>;
      }
      case "strong": {
        const strong = token as Tokens.Strong;
        return <strong key={key}>{renderInline(strong.tokens, key)}</strong>;
      }
      case "em": {
        const em = token as Tokens.Em;
        return <em key={key}>{renderInline(em.tokens, key)}</em>;
      }
      case "del": {
        const del = token as Tokens.Del;
        return <del key={key}>{renderInline(del.tokens, key)}</del>;
      }
      case "codespan": {
        return (
          <code key={key} className="rounded-[3px] border border-border bg-surface px-1.5 py-0.5 font-mono text-[0.84em] text-foreground">
            {(token as Tokens.Codespan).text}
          </code>
        );
      }
      case "br": {
        return <br key={key} />;
      }
      case "link": {
        const link = token as Tokens.Link;
        const href = safeUrl(link.href, "link");
        const children = renderInline(link.tokens, key);
        if (!href) return <React.Fragment key={key}>{children}</React.Fragment>;
        const external = /^https?:\/\//i.test(href);
        return (
          <a
            key={key}
            href={href}
            title={link.title ?? undefined}
            target={external ? "_blank" : undefined}
            rel={external ? "noreferrer noopener" : undefined}
            className="font-medium text-accent underline decoration-accent/35 underline-offset-[3px] transition-colors hover:decoration-accent"
          >
            {children}
          </a>
        );
      }
      case "image": {
        const image = token as Tokens.Image;
        const src = safeUrl(image.href, "image");
        if (!src) return <React.Fragment key={key}>{image.text}</React.Fragment>;
        return (
          // Markdown covers can point at any https host, so next/image's
          // allow-list would reject valid user content. Native img keeps it open.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={key}
            src={src}
            alt={image.text}
            title={image.title ?? undefined}
            loading="lazy"
            className="my-6 w-full rounded-md border border-border"
          />
        );
      }
      case "html": {
        // Raw HTML is intentionally shown as text rather than injected.
        return <React.Fragment key={key}>{(token as Tokens.HTML).text}</React.Fragment>;
      }
      default: {
        const generic = token as Tokens.Generic;
        if (generic.tokens && generic.tokens.length > 0) {
          return <React.Fragment key={key}>{renderInline(generic.tokens, key)}</React.Fragment>;
        }
        return <React.Fragment key={key}>{generic.raw ?? ""}</React.Fragment>;
      }
    }
  });
}

function renderBlocks(tokens: Token[], keyPrefix: string, headingSlug: (text: string) => string): React.ReactNode[] {
  return tokens.map((token, index) => {
    const key = `${keyPrefix}-${index}`;
    switch (token.type) {
      case "space":
      case "def":
        return null;
      case "heading": {
        const heading = token as Tokens.Heading;
        const id = headingSlug(heading.text);
        const children = renderInline(heading.tokens, key);
        const depth = Math.min(Math.max(heading.depth, 1), 6);
        if (depth === 1) {
          return (
            <h1 key={key} id={id} className="mt-12 mb-5 scroll-mt-24 font-serif text-3xl leading-[1.15] tracking-[-0.02em] text-foreground sm:text-4xl">
              {children}
            </h1>
          );
        }
        if (depth === 2) {
          return (
            <h2 key={key} id={id} className="mt-12 mb-4 scroll-mt-24 border-t border-border pt-8 font-serif text-2xl leading-[1.2] tracking-[-0.01em] text-foreground sm:text-[2rem]">
              {children}
            </h2>
          );
        }
        if (depth === 3) {
          return (
            <h3 key={key} id={id} className="mt-8 mb-3 scroll-mt-24 font-sans text-lg font-semibold leading-snug text-foreground">
              {children}
            </h3>
          );
        }
        return React.createElement(
          `h${depth}`,
          {
            key,
            id,
            className: "mt-7 mb-2 scroll-mt-24 font-sans text-base font-semibold text-foreground",
          },
          children,
        );
      }
      case "paragraph": {
        const paragraph = token as Tokens.Paragraph;
        return (
          <p key={key} className="my-5 text-[1.04rem] leading-[1.82] text-muted-foreground text-pretty sm:text-[1.075rem]">
            {renderInline(paragraph.tokens, key)}
          </p>
        );
      }
      case "blockquote": {
        const quote = token as Tokens.Blockquote;
        return (
          <blockquote key={key} className="my-7 border-l-2 border-accent pl-5 font-serif text-xl italic leading-[1.55] text-foreground [&>p]:my-2 [&>p]:text-foreground">
            {renderBlocks(quote.tokens, key, headingSlug)}
          </blockquote>
        );
      }
      case "code": {
        const code = token as Tokens.Code;
        const lang = (code.lang || "code").split(/\s+/)[0];
        return (
          <div key={key} className="my-7 overflow-hidden rounded-md border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border px-4 py-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                {lang}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground/70">code</span>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.75] text-foreground">
              <code>{code.text}</code>
            </pre>
          </div>
        );
      }
      case "list": {
        const list = token as Tokens.List;
        const items = list.items.map((item, itemIndex) => {
          const itemKey = `${key}-i${itemIndex}`;
          const inner = renderBlocks(item.tokens, itemKey, headingSlug);
          if (item.task) {
            return (
              <li key={itemKey} className="flex items-start gap-2.5 [&>p]:my-1">
                <input
                  type="checkbox"
                  checked={Boolean(item.checked)}
                  readOnly
                  aria-label={item.checked ? "Completed item" : "Incomplete item"}
                  className="mt-[0.45rem] size-3.5 shrink-0 accent-[var(--accent)]"
                />
                <div className="min-w-0 flex-1">{inner}</div>
              </li>
            );
          }
          return (
            <li key={itemKey} className="pl-1.5 [&>p]:my-1.5">
              {inner}
            </li>
          );
        });
        if (list.ordered) {
          const start = typeof list.start === "number" ? list.start : undefined;
          return (
            <ol key={key} start={start} className="my-5 list-decimal space-y-2 pl-5 text-[1.04rem] leading-[1.78] text-muted-foreground marker:font-mono marker:text-sm marker:text-accent sm:text-[1.075rem]">
              {items}
            </ol>
          );
        }
        return (
          <ul key={key} className="my-5 list-disc space-y-2 pl-5 text-[1.04rem] leading-[1.78] text-muted-foreground marker:text-accent sm:text-[1.075rem]">
            {items}
          </ul>
        );
      }
      case "hr": {
        return <hr key={key} className="my-10 border-border" />;
      }
      case "table": {
        const table = token as Tokens.Table;
        return (
          <div key={key} className="my-7 overflow-x-auto rounded-md border border-border">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-surface">
                <tr>
                  {table.header.map((cell, cellIndex) => (
                    <th
                      key={`${key}-h${cellIndex}`}
                      style={{ textAlign: cell.align ?? undefined }}
                      className="border-b border-border px-4 py-3 font-sans text-xs font-semibold uppercase tracking-[0.04em] text-foreground"
                    >
                      {renderInline(cell.tokens, `${key}-h${cellIndex}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, rowIndex) => (
                  <tr key={`${key}-r${rowIndex}`} className="border-b border-border last:border-b-0">
                    {row.map((cell, cellIndex) => (
                      <td
                        key={`${key}-r${rowIndex}c${cellIndex}`}
                        style={{ textAlign: cell.align ?? undefined }}
                        className="px-4 py-3 align-top leading-relaxed text-muted-foreground"
                      >
                        {renderInline(cell.tokens, `${key}-r${rowIndex}c${cellIndex}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      case "html": {
        const html = token as Tokens.HTML;
        return (
          <p key={key} className="my-4 whitespace-pre-wrap font-mono text-xs leading-relaxed text-muted-foreground">
            {html.text}
          </p>
        );
      }
      default: {
        const generic = token as Tokens.Generic;
        if (generic.tokens && generic.tokens.length > 0) {
          return (
            <React.Fragment key={key}>
              {renderBlocks(generic.tokens, key, headingSlug)}
            </React.Fragment>
          );
        }
        return generic.raw ? (
          <p key={key} className="my-4 text-[1.04rem] leading-[1.8] text-muted-foreground">
            {generic.raw}
          </p>
        ) : null;
      }
    }
  });
}

export function MarkdownContent({
  markdown,
  className,
}: {
  markdown: string;
  className?: string;
}) {
  const headingSlug = createSlugger();
  const tokens = marked.lexer(markdown, { gfm: true, breaks: false });
  return <div className={className}>{renderBlocks(tokens, "md", headingSlug)}</div>;
}
