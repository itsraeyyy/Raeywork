import "server-only";

import { randomUUID } from "node:crypto";
import type { PostVisibility } from "@/lib/cms";
import { slugify } from "@/lib/markdown-utils";
import {
  CmsValidationError,
  MIN_PASSWORD_LENGTH,
  type CreateStoredPostInput,
  type StoredPost,
  type UpdateStoredPostInput,
} from "@/lib/server/cms-types";
import { extractMediaNames } from "@/lib/server/media";
import { hashSecret } from "@/lib/server/passwords";

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function normalizeDate(value: string | undefined, fallback: string): string {
  if (!value) return fallback;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return fallback;
  const probe = new Date(`${value.trim()}T00:00:00Z`);
  if (Number.isNaN(probe.getTime())) return fallback;
  return probe.toISOString().slice(0, 10) === value.trim() ? value.trim() : fallback;
}

export function normalizeVisibility(value: unknown, fallback: PostVisibility): PostVisibility {
  return value === "draft" || value === "public" || value === "private" ? value : fallback;
}

export function normalizeTags(tags: unknown): string[] {
  if (!Array.isArray(tags)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of tags) {
    if (typeof raw !== "string") continue;
    const tag = raw.trim().replace(/^#+/, "").replace(/\s+/g, " ").slice(0, 32);
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(tag);
    if (result.length >= 12) break;
  }
  return result;
}

export function uniqueSlug(desired: string, posts: StoredPost[], excludeId?: string): string {
  const base = slugify(desired);
  const taken = new Set(
    posts.filter((post) => post.id !== excludeId).map((post) => post.slug.toLowerCase()),
  );
  if (!taken.has(base.toLowerCase())) return base;
  let suffix = 2;
  while (taken.has(`${base}-${suffix}`.toLowerCase())) suffix += 1;
  return `${base}-${suffix}`;
}

export function normalizeStoredPost(raw: StoredPost): StoredPost {
  return {
    id: String(raw.id),
    slug: slugify(String(raw.slug || raw.title || "untitled")),
    title: String(raw.title || "Untitled"),
    description: String(raw.description || ""),
    content: String(raw.content || ""),
    category: String(raw.category || "Essay"),
    tags: normalizeTags(raw.tags),
    date: normalizeDate(String(raw.date || ""), todayIsoDate()),
    coverImage: String(raw.coverImage || ""),
    visibility: normalizeVisibility(raw.visibility, "draft"),
    passwordHash: raw.passwordHash ? String(raw.passwordHash) : null,
    passwordSalt: raw.passwordSalt ? String(raw.passwordSalt) : null,
    createdAt: String(raw.createdAt || new Date().toISOString()),
    updatedAt: String(raw.updatedAt || new Date().toISOString()),
  };
}

export async function buildNewStoredPost(
  input: CreateStoredPostInput,
  existingPosts: StoredPost[],
): Promise<StoredPost> {
  const now = new Date().toISOString();
  const title = input.title?.trim() || "Untitled";
  const visibility = normalizeVisibility(input.visibility, "draft");
  const password = input.password?.trim() || "";
  let passwordHash: string | null = null;
  let passwordSalt: string | null = null;

  if (visibility === "private") {
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new CmsValidationError(
        `Private posts need a password of at least ${MIN_PASSWORD_LENGTH} characters.`,
        "password",
      );
    }
    const hashed = await hashSecret(password);
    passwordHash = hashed.hash;
    passwordSalt = hashed.salt;
  }

  return {
    id: randomUUID(),
    slug: uniqueSlug(input.slug?.trim() || title, existingPosts),
    title,
    description: input.description?.trim() || "",
    content: input.content || "",
    category: input.category?.trim() || "Essay",
    tags: normalizeTags(input.tags),
    date: normalizeDate(input.date, todayIsoDate()),
    coverImage: input.coverImage?.trim() || "",
    visibility,
    passwordHash,
    passwordSalt,
    createdAt: now,
    updatedAt: now,
  };
}

export async function applyStoredPostUpdate(
  current: StoredPost,
  input: UpdateStoredPostInput,
  allPosts: StoredPost[],
): Promise<StoredPost> {
  const next: StoredPost = { ...current, tags: [...current.tags] };

  if (input.title !== undefined) next.title = input.title.trim() || "Untitled";
  if (input.slug !== undefined) {
    next.slug = uniqueSlug(input.slug.trim() || next.title, allPosts, current.id);
  }
  if (input.description !== undefined) next.description = input.description.trim();
  if (input.content !== undefined) next.content = input.content;
  if (input.category !== undefined) next.category = input.category.trim() || "Essay";
  if (input.tags !== undefined) next.tags = normalizeTags(input.tags);
  if (input.date !== undefined) next.date = normalizeDate(input.date, current.date);
  if (input.coverImage !== undefined) next.coverImage = input.coverImage.trim();

  const nextVisibility = normalizeVisibility(input.visibility, current.visibility);
  const visibilityChanged = nextVisibility !== current.visibility;
  next.visibility = nextVisibility;

  const incomingPassword = input.password?.trim() || "";
  if (nextVisibility !== "private") {
    next.passwordHash = null;
    next.passwordSalt = null;
  } else if (incomingPassword) {
    if (incomingPassword.length < MIN_PASSWORD_LENGTH) {
      throw new CmsValidationError(
        `Private posts need a password of at least ${MIN_PASSWORD_LENGTH} characters.`,
        "password",
      );
    }
    const hashed = await hashSecret(incomingPassword);
    next.passwordHash = hashed.hash;
    next.passwordSalt = hashed.salt;
  } else if (visibilityChanged || !current.passwordHash || !current.passwordSalt) {
    throw new CmsValidationError(
      `Set a password of at least ${MIN_PASSWORD_LENGTH} characters before making this post private.`,
      "password",
    );
  }

  next.updatedAt = new Date().toISOString();
  return next;
}

export function collectOrphanMediaNames(
  removed: StoredPost,
  remainingPosts: StoredPost[],
): string[] {
  const candidates = new Set([
    ...extractMediaNames(removed.content),
    ...extractMediaNames(removed.coverImage),
  ]);
  if (candidates.size === 0) return [];

  const referencedElsewhere = new Set<string>();
  for (const post of remainingPosts) {
    for (const name of extractMediaNames(post.content)) referencedElsewhere.add(name);
    for (const name of extractMediaNames(post.coverImage)) referencedElsewhere.add(name);
  }
  return [...candidates].filter((name) => !referencedElsewhere.has(name));
}
