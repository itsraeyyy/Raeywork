export const POST_VISIBILITIES = ["draft", "public", "private"] as const;

export type PostVisibility = (typeof POST_VISIBILITIES)[number];
export type PublishedVisibility = Exclude<PostVisibility, "draft">;

export interface TocHeading {
  id: string;
  text: string;
  /** Outline depth relative to the article title: 1 = section, 2–3 = nested. */
  level: 1 | 2 | 3;
}

export interface ArticleMeta {
  id: string;
  slug: string;
  title: string;
  description: string;
  date: string;
  category: string;
  tags: string[];
  coverImage: string | null;
  visibility: PublishedVisibility;
  readingTimeMinutes: number;
  updatedAt: string;
}

export interface Article extends ArticleMeta {
  content: string;
  headings: TocHeading[];
}

export interface LockedArticlePreview {
  slug: string;
  title: string;
  date: string;
  category: string;
  readingTimeMinutes: number;
}

/**
 * Only surface an outline for genuinely long-form pieces with enough
 * structured headings to navigate. Short notes and one-section posts read
 * better without a table of contents taking up space.
 */
export function shouldShowTableOfContents(
  article: Pick<Article, "headings" | "readingTimeMinutes" | "content">,
): boolean {
  return (
    article.headings.length >= 3 &&
    article.readingTimeMinutes >= 4 &&
    article.content.trim().length >= 1200
  );
}

/**
 * The shape sent to the studio. Password hashes and salts never leave the
 * server; the editor only learns whether a password is currently set.
 */
export interface StudioPost {
  id: string;
  slug: string;
  title: string;
  description: string;
  content: string;
  category: string;
  tags: string[];
  date: string;
  coverImage: string;
  visibility: PostVisibility;
  hasPassword: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudioPostCounts {
  all: number;
  public: number;
  private: number;
  draft: number;
}

export function formatArticleDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatShortDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatRelativeTime(iso: string): string {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "";
  const diffSeconds = Math.round((time - Date.now()) / 1000);
  const abs = Math.abs(diffSeconds);
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (abs < 60) return "just now";
  if (abs < 3600) return formatter.format(Math.round(diffSeconds / 60), "minute");
  if (abs < 86400) return formatter.format(Math.round(diffSeconds / 3600), "hour");
  if (abs < 604800) return formatter.format(Math.round(diffSeconds / 86400), "day");
  return formatShortDate(iso.slice(0, 10));
}
