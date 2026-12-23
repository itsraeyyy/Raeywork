import "server-only";

import type { StudioPost, StudioPostCounts } from "@/lib/cms";
import {
  getStoredPostById,
  listStoredPosts,
  type StoredPost,
} from "@/lib/server/cms-store";

export function toStudioPost(post: StoredPost): StudioPost {
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    description: post.description,
    content: post.content,
    category: post.category,
    tags: [...post.tags],
    date: post.date,
    coverImage: post.coverImage,
    visibility: post.visibility,
    hasPassword: Boolean(post.passwordHash && post.passwordSalt),
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

export async function listStudioPosts(): Promise<StudioPost[]> {
  const posts = await listStoredPosts();
  return posts
    .map(toStudioPost)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getStudioPost(id: string): Promise<StudioPost | null> {
  const post = await getStoredPostById(id);
  return post ? toStudioPost(post) : null;
}

export function countStudioPosts(posts: StudioPost[]): StudioPostCounts {
  return {
    all: posts.length,
    public: posts.filter((post) => post.visibility === "public").length,
    private: posts.filter((post) => post.visibility === "private").length,
    draft: posts.filter((post) => post.visibility === "draft").length,
  };
}
