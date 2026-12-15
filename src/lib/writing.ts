import fs from "node:fs";
import path from "node:path";

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface ArticleMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: string;
  tags: string[];
  draft: boolean;
  readingTimeMinutes: number;
}

export interface Article extends ArticleMeta {
  content: string;
  headings: TocHeading[];
}

const WRITING_DIR = path.join(process.cwd(), "src", "content", "writing");

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function parseFrontmatter(raw: string): { data: Record<string, string | boolean | string[]>; content: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    return { data: {}, content: raw };
  }

  const [, fmBlock, content] = match;
  const data: Record<string, string | boolean | string[]> = {};

  for (const line of fmBlock.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) continue;

    const key = trimmed.slice(0, colonIdx).trim();
    const value = trimmed.slice(colonIdx + 1).trim();

    if (value === "true") {
      data[key] = true;
    } else if (value === "false") {
      data[key] = false;
    } else if (value.startsWith("[") && value.endsWith("]")) {
      data[key] = value
        .slice(1, -1)
        .split(",")
        .map((item) => item.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else {
      data[key] = value.replace(/^["']|["']$/g, "");
    }
  }

  return { data, content: content.trim() };
}

function extractHeadings(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const lines = markdown.split(/\r?\n/);
  let inCodeBlock = false;

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const h2 = line.match(/^##\s+(.+)$/);
    if (h2) {
      const text = h2[1].trim();
      headings.push({ id: slugify(text), text, level: 2 });
      continue;
    }
    const h3 = line.match(/^###\s+(.+)$/);
    if (h3) {
      const text = h3[1].trim();
      headings.push({ id: slugify(text), text, level: 3 });
    }
  }

  return headings;
}

function estimateReadingTime(markdown: string): number {
  const words = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#*_`>\-\[\]()]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export function getAllArticles(options?: { includeDrafts?: boolean }): ArticleMeta[] {
  if (!fs.existsSync(WRITING_DIR)) return [];

  const files = fs
    .readdirSync(WRITING_DIR)
    .filter((f) => (f.endsWith(".md") || f.endsWith(".mdx")) && f.toLowerCase() !== "readme.md");

  const articles: ArticleMeta[] = [];

  for (const file of files) {
    const slug = file.replace(/\.(md|mdx)$/, "");
    const raw = fs.readFileSync(path.join(WRITING_DIR, file), "utf8");
    const { data, content } = parseFrontmatter(raw);
    const isDraft = Boolean(data.draft);

    if (isDraft && !options?.includeDrafts) continue;

    articles.push({
      slug,
      title: String(data.title || slug),
      description: String(data.description || ""),
      date: String(data.date || "2026-01-01"),
      category: String(data.category || "Essay"),
      tags: Array.isArray(data.tags) ? data.tags : [],
      draft: isDraft,
      readingTimeMinutes: estimateReadingTime(content),
    });
  }

  return articles.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getArticleBySlug(slug: string, options?: { includeDrafts?: boolean }): Article | null {
  if (!fs.existsSync(WRITING_DIR)) return null;

  const candidates = [`${slug}.md`, `${slug}.mdx`];
  const file = candidates.find((c) => fs.existsSync(path.join(WRITING_DIR, c)));
  if (!file) return null;

  const raw = fs.readFileSync(path.join(WRITING_DIR, file), "utf8");
  const { data, content } = parseFrontmatter(raw);
  const isDraft = Boolean(data.draft);

  if (isDraft && !options?.includeDrafts) return null;

  return {
    slug,
    title: String(data.title || slug),
    description: String(data.description || ""),
    date: String(data.date || "2026-01-01"),
    category: String(data.category || "Essay"),
    tags: Array.isArray(data.tags) ? data.tags : [],
    draft: isDraft,
    readingTimeMinutes: estimateReadingTime(content),
    content,
    headings: extractHeadings(content),
  };
}

export function getRelatedArticles(currentSlug: string, limit = 2): ArticleMeta[] {
  return getAllArticles()
    .filter((a) => a.slug !== currentSlug)
    .slice(0, limit);
}
