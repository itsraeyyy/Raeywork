import "server-only";

import { cloudflareDb } from "@/lib/server/cloudflare";
import {
  createCloudflareStoredPost,
  deleteCloudflareStoredPost,
  getCloudflareStoredPostById,
  getCloudflareStoredPostBySlug,
  listCloudflareStoredPosts,
  updateCloudflareStoredPost,
} from "@/lib/server/cms-store-cloudflare";
import {
  CmsValidationError,
  type CreateStoredPostInput,
  type StoredPost,
  type UpdateStoredPostInput,
} from "@/lib/server/cms-types";

export {
  CmsValidationError,
  type CreateStoredPostInput,
  type StoredPost,
  type UpdateStoredPostInput,
};
export type { CmsDatabase } from "@/lib/server/cms-types";

async function localStore(): Promise<typeof import("@/lib/server/cms-store-local")> {
  return import("@/lib/server/cms-store-local");
}

export async function listStoredPosts(): Promise<StoredPost[]> {
  const db = await cloudflareDb();
  if (db) return listCloudflareStoredPosts(db);
  return (await localStore()).listLocalStoredPosts();
}

export async function getStoredPostById(id: string): Promise<StoredPost | null> {
  const db = await cloudflareDb();
  if (db) return getCloudflareStoredPostById(db, id);
  return (await localStore()).getLocalStoredPostById(id);
}

export async function getStoredPostBySlug(slug: string): Promise<StoredPost | null> {
  const db = await cloudflareDb();
  if (db) return getCloudflareStoredPostBySlug(db, slug);
  return (await localStore()).getLocalStoredPostBySlug(slug);
}

export async function createStoredPost(
  input: CreateStoredPostInput = {},
): Promise<StoredPost> {
  const db = await cloudflareDb();
  if (db) return createCloudflareStoredPost(db, input);
  return (await localStore()).createLocalStoredPost(input);
}

export async function updateStoredPost(
  id: string,
  input: UpdateStoredPostInput,
): Promise<StoredPost | null> {
  const db = await cloudflareDb();
  if (db) return updateCloudflareStoredPost(db, id, input);
  return (await localStore()).updateLocalStoredPost(id, input);
}

export async function deleteStoredPost(id: string): Promise<boolean> {
  const db = await cloudflareDb();
  if (db) return deleteCloudflareStoredPost(db, id);
  return (await localStore()).deleteLocalStoredPost(id);
}
