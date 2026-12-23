import "server-only";

import type {
  Article,
  ArticleMeta,
  LockedArticlePreview,
  PublishedVisibility,
} from "@/lib/cms";
import { estimateReadingTime } from "@/lib/markdown-utils";
import { extractHeadings } from "@/components/markdown-content";
import { getStoredPostBySlug, listStoredPosts, type StoredPost } from "@/lib/server/cms-store";
import { hasPrivateAccess } from "@/lib/server/auth";

export type ReaderArticleResult =
  | { state: "public"; article: Article }
  | { state: "unlocked"; article: Article }
  | { state: "locked"; preview: LockedArticlePreview };

function readingTime(post: StoredPost): number {
  return estimateReadingTime(post.content);
}

function toArticleMeta(post: StoredPost): ArticleMeta {
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    description: post.description,
    date: post.date,
    category: post.category,
    tags: [...post.tags],
    coverImage: post.coverImage || null,
    visibility: post.visibility as PublishedVisibility,
    readingTimeMinutes: readingTime(post),
    updatedAt: post.updatedAt,
  };
}

function toArticle(post: StoredPost): Article {
  return {
    ...toArticleMeta(post),
    content: post.content,
    headings: extractHeadings(post.content),
  };
}

function byNewest(a: StoredPost, b: StoredPost): number {
  return b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt);
}

/**
 * Public archive feed: only posts explicitly marked public ever leave here.
 * Drafts and password-protected posts are never returned.
 */
export async function getAllArticles(): Promise<ArticleMeta[]> {
  const posts = await listStoredPosts();
  return posts
    .filter((post) => post.visibility === "public")
    .sort(byNewest)
    .map(toArticleMeta);
}

/**
 * Reader-facing lookup used by /writing/[slug]. For a locked private post,
 * only a minimal preview is returned; content and description are withheld
 * until the signed unlock cookie is present.
 */
export async function getReaderArticle(slug: string): Promise<ReaderArticleResult | null> {
  const post = await getStoredPostBySlug(slug);
  if (!post || post.visibility === "draft") return null;

  if (post.visibility === "private") {
    const unlocked = await hasPrivateAccess(post);
    if (!unlocked) {
      return {
        state: "locked",
        preview: {
          slug: post.slug,
          title: post.title,
          date: post.date,
          category: post.category,
          readingTimeMinutes: readingTime(post),
        },
      };
    }
    return { state: "unlocked", article: toArticle(post) };
  }

  return { state: "public", article: toArticle(post) };
}

export async function getRelatedArticles(currentSlug: string, limit = 2): Promise<ArticleMeta[]> {
  const articles = await getAllArticles();
  const current = articles.find((article) => article.slug === currentSlug);
  const others = articles.filter((article) => article.slug !== currentSlug);
  if (!current) return others.slice(0, limit);
  const sameCategory = others.filter((article) => article.category === current.category);
  const rest = others.filter((article) => article.category !== current.category);
  return [...sameCategory, ...rest].slice(0, limit);
}
