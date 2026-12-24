import "server-only";

import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { PostVisibility } from "@/lib/cms";
import { slugify } from "@/lib/markdown-utils";
import { hashSecret } from "@/lib/server/passwords";
import { deleteMediaByName, extractMediaNames } from "@/lib/server/media";
import { databaseFilePath } from "@/lib/server/storage";

export interface StoredPost {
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
  passwordHash: string | null;
  passwordSalt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface CmsDatabase {
  version: 1;
  posts: StoredPost[];
}

export interface CreateStoredPostInput {
  title?: string;
  slug?: string;
  description?: string;
  content?: string;
  category?: string;
  tags?: string[];
  date?: string;
  coverImage?: string;
  visibility?: PostVisibility;
  password?: string;
}

export interface UpdateStoredPostInput {
  title?: string;
  slug?: string;
  description?: string;
  content?: string;
  category?: string;
  tags?: string[];
  date?: string;
  coverImage?: string;
  visibility?: PostVisibility;
  password?: string;
}

export class CmsValidationError extends Error {
  field?: string;

  constructor(message: string, field?: string) {
    super(message);
    this.name = "CmsValidationError";
    this.field = field;
  }
}

const WRITING_DIR = path.join(process.cwd(), "src", "content", "writing");
const MIN_PASSWORD_LENGTH = 8;

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function normalizeDate(value: string | undefined, fallback: string): string {
  if (!value) return fallback;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return fallback;
  const probe = new Date(`${value.trim()}T00:00:00Z`);
  if (Number.isNaN(probe.getTime())) return fallback;
  return probe.toISOString().slice(0, 10) === value.trim() ? value.trim() : fallback;
}

function normalizeVisibility(value: unknown, fallback: PostVisibility): PostVisibility {
  return value === "draft" || value === "public" || value === "private" ? value : fallback;
}

function normalizeTags(tags: unknown): string[] {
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

function uniqueSlug(desired: string, posts: StoredPost[], excludeId?: string): string {
  const base = slugify(desired);
  const taken = new Set(posts.filter((post) => post.id !== excludeId).map((post) => post.slug.toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;
  let suffix = 2;
  while (taken.has(`${base}-${suffix}`.toLowerCase())) suffix += 1;
  return `${base}-${suffix}`;
}

function normalizeStoredPost(raw: StoredPost): StoredPost {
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

function parseFrontmatter(raw: string): { data: Record<string, string | boolean | string[]>; content: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { data: {}, content: raw.trim() };
  const [, block, content] = match;
  const data: Record<string, string | boolean | string[]> = {};
  for (const line of block.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const colon = trimmed.indexOf(":");
    if (colon === -1) continue;
    const key = trimmed.slice(0, colon).trim();
    const value = trimmed.slice(colon + 1).trim();
    if (value === "true") data[key] = true;
    else if (value === "false") data[key] = false;
    else if (value.startsWith("[") && value.endsWith("]")) {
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

/**
 * First-run seed: migrate any legacy Markdown files in src/content/writing
 * into the CMS database. After this runs, the CMS database is the source of
 * truth and the Markdown folder is no longer read.
 */
function buildSeedDatabase(): CmsDatabase {
  const posts: StoredPost[] = [];
  if (fs.existsSync(WRITING_DIR)) {
    const files = fs
      .readdirSync(WRITING_DIR)
      .filter((file) => /\.(md|mdx)$/i.test(file) && file.toLowerCase() !== "readme.md")
      .sort();

    for (const file of files) {
      const slug = file.replace(/\.(md|mdx)$/i, "");
      const raw = fs.readFileSync(path.join(WRITING_DIR, file), "utf8");
      const { data, content } = parseFrontmatter(raw);
      const date = normalizeDate(typeof data.date === "string" ? data.date : undefined, todayIsoDate());
      const stamp = new Date(`${date}T00:00:00.000Z`).toISOString();
      const draft = Boolean(data.draft);
      posts.push({
        id: randomUUID(),
        slug: slugify(slug),
        title: typeof data.title === "string" && data.title.trim() ? data.title.trim() : slug,
        description: typeof data.description === "string" ? data.description.trim() : "",
        content,
        category: typeof data.category === "string" && data.category.trim() ? data.category.trim() : "Essay",
        tags: normalizeTags(data.tags),
        date,
        coverImage: typeof data.coverImage === "string" ? data.coverImage.trim() : "",
        visibility: draft ? "draft" : "public",
        passwordHash: null,
        passwordSalt: null,
        createdAt: stamp,
        updatedAt: stamp,
      });
    }
  }
  return { version: 1, posts };
}

function persistDatabase(database: CmsDatabase): void {
  const file = databaseFilePath();
  fs.mkdirSync(/* turbopackIgnore: true */ path.dirname(file), { recursive: true });
  const tempFile = `${file}.${process.pid}.${randomUUID()}.tmp`;
  fs.writeFileSync(/* turbopackIgnore: true */ tempFile, `${JSON.stringify(database, null, 2)}\n`, "utf8");
  fs.renameSync(/* turbopackIgnore: true */ tempFile, /* turbopackIgnore: true */ file);
}

async function loadDatabase(): Promise<CmsDatabase> {
  const file = databaseFilePath();
  if (!fs.existsSync(/* turbopackIgnore: true */ file)) {
    const seeded = buildSeedDatabase();
    persistDatabase(seeded);
    return seeded;
  }
  const raw = fs.readFileSync(/* turbopackIgnore: true */ file, "utf8");
  const parsed = JSON.parse(raw) as Partial<CmsDatabase>;
  if (!parsed || !Array.isArray(parsed.posts)) {
    throw new Error(`CMS database at ${file} is malformed.`);
  }
  return { version: 1, posts: parsed.posts.map(normalizeStoredPost) };
}

let mutationQueue: Promise<unknown> = Promise.resolve();

/**
 * Serializes read-modify-write mutations within this server process so two
 * rapid autosaves cannot clobber each other.
 */
function enqueueMutation<T>(task: () => Promise<T> | T): Promise<T> {
  const run = mutationQueue.then(task, task);
  mutationQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export async function listStoredPosts(): Promise<StoredPost[]> {
  const database = await loadDatabase();
  return database.posts.map((post) => ({ ...post, tags: [...post.tags] }));
}

export async function getStoredPostById(id: string): Promise<StoredPost | null> {
  const database = await loadDatabase();
  const post = database.posts.find((candidate) => candidate.id === id);
  return post ? { ...post, tags: [...post.tags] } : null;
}

export async function getStoredPostBySlug(slug: string): Promise<StoredPost | null> {
  const database = await loadDatabase();
  const post = database.posts.find((candidate) => candidate.slug === slug);
  return post ? { ...post, tags: [...post.tags] } : null;
}

export async function createStoredPost(input: CreateStoredPostInput = {}): Promise<StoredPost> {
  return enqueueMutation(async () => {
    const database = await loadDatabase();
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

    const post: StoredPost = {
      id: randomUUID(),
      slug: uniqueSlug(input.slug?.trim() || title, database.posts),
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

    database.posts.push(post);
    persistDatabase(database);
    return { ...post, tags: [...post.tags] };
  });
}

export async function updateStoredPost(id: string, input: UpdateStoredPostInput): Promise<StoredPost | null> {
  return enqueueMutation(async () => {
    const database = await loadDatabase();
    const index = database.posts.findIndex((post) => post.id === id);
    if (index === -1) return null;

    const current = database.posts[index];
    const next: StoredPost = { ...current, tags: [...current.tags] };

    if (input.title !== undefined) next.title = input.title.trim() || "Untitled";
    if (input.slug !== undefined) {
      next.slug = uniqueSlug(input.slug.trim() || next.title, database.posts, id);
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
    database.posts[index] = next;
    persistDatabase(database);
    return { ...next, tags: [...next.tags] };
  });
}

export async function deleteStoredPost(id: string): Promise<boolean> {
  return enqueueMutation(async () => {
    const database = await loadDatabase();
    const removed = database.posts.find((post) => post.id === id);
    if (!removed) return false;
    database.posts = database.posts.filter((post) => post.id !== id);
    persistDatabase(database);

    const candidates = new Set([
      ...extractMediaNames(removed.content),
      ...extractMediaNames(removed.coverImage),
    ]);
    if (candidates.size > 0) {
      const referencedElsewhere = new Set<string>();
      for (const post of database.posts) {
        for (const name of extractMediaNames(post.content)) referencedElsewhere.add(name);
        for (const name of extractMediaNames(post.coverImage)) referencedElsewhere.add(name);
      }
      for (const name of candidates) {
        if (!referencedElsewhere.has(name)) await deleteMediaByName(name);
      }
    }
    return true;
  });
}
