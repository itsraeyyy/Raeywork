import "server-only";

import {
  applyStoredPostUpdate,
  buildNewStoredPost,
  collectOrphanMediaNames,
  normalizeStoredPost,
  normalizeTags,
} from "@/lib/server/cms-model";
import type {
  CreateStoredPostInput,
  StoredPost,
  UpdateStoredPostInput,
} from "@/lib/server/cms-types";
import { deleteMediaByName } from "@/lib/server/media";
import { SEED_POSTS } from "@/lib/server/seed-data";

const POST_COLUMNS = `id, slug, title, description, content, category, tags, date,
  cover_image, visibility, password_hash, password_salt, created_at, updated_at`;

const SELECT_POSTS = `SELECT ${POST_COLUMNS} FROM posts`;
const SELECT_POST_BY_ID = `${SELECT_POSTS} WHERE id = ?`;
const SELECT_POST_BY_SLUG = `${SELECT_POSTS} WHERE slug = ?`;

const INSERT_POST = `INSERT INTO posts (${POST_COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
const INSERT_SEED_POST = `INSERT OR IGNORE INTO posts (${POST_COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

const UPDATE_POST = `UPDATE posts SET
  slug = ?, title = ?, description = ?, content = ?, category = ?, tags = ?,
  date = ?, cover_image = ?, visibility = ?, password_hash = ?, password_salt = ?,
  updated_at = ?
  WHERE id = ?`;

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    content TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'Essay',
    tags TEXT NOT NULL DEFAULT '[]',
    date TEXT NOT NULL,
    cover_image TEXT NOT NULL DEFAULT '',
    visibility TEXT NOT NULL DEFAULT 'draft',
    password_hash TEXT,
    password_salt TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts (slug)`,
  `CREATE TABLE IF NOT EXISTS cms_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`,
];

interface PostRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  content: string;
  category: string;
  tags: string;
  date: string;
  cover_image: string;
  visibility: string;
  password_hash: string | null;
  password_salt: string | null;
  created_at: string;
  updated_at: string;
}

function parseTags(raw: string): string[] {
  try {
    return normalizeTags(JSON.parse(raw));
  } catch {
    return [];
  }
}

function rowToPost(row: PostRow): StoredPost {
  return normalizeStoredPost({
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    content: row.content,
    category: row.category,
    tags: parseTags(row.tags),
    date: row.date,
    coverImage: row.cover_image,
    visibility: row.visibility as StoredPost["visibility"],
    passwordHash: row.password_hash,
    passwordSalt: row.password_salt,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
}

function postParams(post: StoredPost): unknown[] {
  return [
    post.id,
    post.slug,
    post.title,
    post.description,
    post.content,
    post.category,
    JSON.stringify(post.tags),
    post.date,
    post.coverImage,
    post.visibility,
    post.passwordHash,
    post.passwordSalt,
    post.createdAt,
    post.updatedAt,
  ];
}

function updateParams(post: StoredPost): unknown[] {
  return [
    post.slug,
    post.title,
    post.description,
    post.content,
    post.category,
    JSON.stringify(post.tags),
    post.date,
    post.coverImage,
    post.visibility,
    post.passwordHash,
    post.passwordSalt,
    post.updatedAt,
    post.id,
  ];
}

const schemaReady = new WeakMap<object, Promise<void>>();

async function ensureSchema(db: D1Database): Promise<void> {
  let ready = schemaReady.get(db);
  if (!ready) {
    ready = initializeDatabase(db).catch((error) => {
      schemaReady.delete(db);
      throw error;
    });
    schemaReady.set(db, ready);
  }
  await ready;
}

async function initializeDatabase(db: D1Database): Promise<void> {
  await db.batch(SCHEMA_STATEMENTS.map((sql) => db.prepare(sql)));

  const seeded = await db
    .prepare("SELECT value FROM cms_meta WHERE key = 'seeded'")
    .first<{ value: string }>();
  if (seeded) return;

  const statements = [
    db
      .prepare("INSERT OR IGNORE INTO cms_meta (key, value) VALUES ('seeded', ?)")
      .bind(new Date().toISOString()),
    ...SEED_POSTS.map((post) => db.prepare(INSERT_SEED_POST).bind(...postParams(post))),
  ];
  await db.batch(statements);
}

async function queryAllPosts(db: D1Database): Promise<StoredPost[]> {
  await ensureSchema(db);
  const result = await db
    .prepare(`${SELECT_POSTS} ORDER BY created_at ASC, updated_at ASC`)
    .all<PostRow>();
  return (result.results ?? []).map(rowToPost);
}

async function queryPostById(db: D1Database, id: string): Promise<StoredPost | null> {
  await ensureSchema(db);
  const row = await db.prepare(SELECT_POST_BY_ID).bind(id).first<PostRow>();
  return row ? rowToPost(row) : null;
}

async function queryPostBySlug(db: D1Database, slug: string): Promise<StoredPost | null> {
  await ensureSchema(db);
  const row = await db.prepare(SELECT_POST_BY_SLUG).bind(slug).first<PostRow>();
  return row ? rowToPost(row) : null;
}

let mutationQueue: Promise<unknown> = Promise.resolve();

function enqueueMutation<T>(task: () => Promise<T> | T): Promise<T> {
  const run = mutationQueue.then(task, task);
  mutationQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export async function listCloudflareStoredPosts(db: D1Database): Promise<StoredPost[]> {
  const posts = await queryAllPosts(db);
  return posts.map((post) => ({ ...post, tags: [...post.tags] }));
}

export async function getCloudflareStoredPostById(
  db: D1Database,
  id: string,
): Promise<StoredPost | null> {
  const post = await queryPostById(db, id);
  return post ? { ...post, tags: [...post.tags] } : null;
}

export async function getCloudflareStoredPostBySlug(
  db: D1Database,
  slug: string,
): Promise<StoredPost | null> {
  const post = await queryPostBySlug(db, slug);
  return post ? { ...post, tags: [...post.tags] } : null;
}

export async function createCloudflareStoredPost(
  db: D1Database,
  input: CreateStoredPostInput = {},
): Promise<StoredPost> {
  return enqueueMutation(async () => {
    const existingPosts = await queryAllPosts(db);
    const post = await buildNewStoredPost(input, existingPosts);
    await db.prepare(INSERT_POST).bind(...postParams(post)).run();
    return { ...post, tags: [...post.tags] };
  });
}

export async function updateCloudflareStoredPost(
  db: D1Database,
  id: string,
  input: UpdateStoredPostInput,
): Promise<StoredPost | null> {
  return enqueueMutation(async () => {
    const current = await queryPostById(db, id);
    if (!current) return null;
    const allPosts = await queryAllPosts(db);
    const next = await applyStoredPostUpdate(current, input, allPosts);
    await db.prepare(UPDATE_POST).bind(...updateParams(next)).run();
    return { ...next, tags: [...next.tags] };
  });
}

export async function deleteCloudflareStoredPost(
  db: D1Database,
  id: string,
): Promise<boolean> {
  return enqueueMutation(async () => {
    const removed = await queryPostById(db, id);
    if (!removed) return false;

    await db.prepare("DELETE FROM posts WHERE id = ?").bind(id).run();
    const remainingPosts = await queryAllPosts(db);
    for (const name of collectOrphanMediaNames(removed, remainingPosts)) {
      await deleteMediaByName(name);
    }
    return true;
  });
}
