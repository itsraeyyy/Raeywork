import "server-only";

import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { slugify } from "@/lib/markdown-utils";
import {
  applyStoredPostUpdate,
  buildNewStoredPost,
  collectOrphanMediaNames,
  normalizeDate,
  normalizeStoredPost,
  normalizeTags,
  uniqueSlug,
  todayIsoDate,
} from "@/lib/server/cms-model";
import {
  CmsValidationError,
  type CmsDatabase,
  type CreateStoredPostInput,
  type StoredPost,
  type UpdateStoredPostInput,
} from "@/lib/server/cms-types";
import { deleteMediaByName } from "@/lib/server/media";
import { databaseFilePath } from "@/lib/server/storage";

const WRITING_DIR = path.join(process.cwd(), "src", "content", "writing");

function parseFrontmatter(raw: string): {
  data: Record<string, string | boolean | string[]>;
  content: string;
} {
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
      const date = normalizeDate(
        typeof data.date === "string" ? data.date : undefined,
        todayIsoDate(),
      );
      const stamp = new Date(`${date}T00:00:00.000Z`).toISOString();
      const draft = Boolean(data.draft);
      posts.push({
        id: randomUUID(),
        slug: slugify(slug),
        title: typeof data.title === "string" && data.title.trim() ? data.title.trim() : slug,
        description: typeof data.description === "string" ? data.description.trim() : "",
        content,
        category:
          typeof data.category === "string" && data.category.trim()
            ? data.category.trim()
            : "Essay",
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
  fs.writeFileSync(
    /* turbopackIgnore: true */ tempFile,
    `${JSON.stringify(database, null, 2)}\n`,
    "utf8",
  );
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

export async function listLocalStoredPosts(): Promise<StoredPost[]> {
  const database = await loadDatabase();
  return database.posts.map((post) => ({ ...post, tags: [...post.tags] }));
}

export async function getLocalStoredPostById(id: string): Promise<StoredPost | null> {
  const database = await loadDatabase();
  const post = database.posts.find((candidate) => candidate.id === id);
  return post ? { ...post, tags: [...post.tags] } : null;
}

export async function getLocalStoredPostBySlug(slug: string): Promise<StoredPost | null> {
  const database = await loadDatabase();
  const post = database.posts.find((candidate) => candidate.slug === slug);
  return post ? { ...post, tags: [...post.tags] } : null;
}

export async function createLocalStoredPost(
  input: CreateStoredPostInput = {},
): Promise<StoredPost> {
  return enqueueMutation(async () => {
    const database = await loadDatabase();
    const post = await buildNewStoredPost(input, database.posts);
    database.posts.push(post);
    persistDatabase(database);
    return { ...post, tags: [...post.tags] };
  });
}

export async function updateLocalStoredPost(
  id: string,
  input: UpdateStoredPostInput,
): Promise<StoredPost | null> {
  return enqueueMutation(async () => {
    const database = await loadDatabase();
    const index = database.posts.findIndex((post) => post.id === id);
    if (index === -1) return null;

    const next = await applyStoredPostUpdate(database.posts[index], input, database.posts);
    database.posts[index] = next;
    persistDatabase(database);
    return { ...next, tags: [...next.tags] };
  });
}

export async function deleteLocalStoredPost(id: string): Promise<boolean> {
  return enqueueMutation(async () => {
    const database = await loadDatabase();
    const removed = database.posts.find((post) => post.id === id);
    if (!removed) return false;
    database.posts = database.posts.filter((post) => post.id !== id);
    persistDatabase(database);

    for (const name of collectOrphanMediaNames(removed, database.posts)) {
      await deleteMediaByName(name);
    }
    return true;
  });
}

export { CmsValidationError, uniqueSlug };
