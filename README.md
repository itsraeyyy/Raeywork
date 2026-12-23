# Raey Tesfaye — Portfolio & Writing Studio

Personal portfolio built with Next.js 16 (App Router, TypeScript, Tailwind CSS), including a built-in writing studio and CMS for `/writing`.

Posts can be saved as:

- **Draft** — visible only inside `/studio`.
- **Public** — listed on `/writing`, exposed through `/api/writing`, and included in the sitemap.
- **Private** — hidden everywhere public; readers need a password to unlock a post, and the post content is never sent until the password is verified.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

- Writing index: `http://localhost:3000/writing`
- Studio: `http://localhost:3000/studio` (redirects to `/studio/login`)

### Signing in to the Studio

The studio is protected by a single owner passphrase.

- **Local development:** if `ADMIN_PASSWORD` is not set, the passphrase is `studio`. The login page shows a hint in this mode only.
- **Production:** `ADMIN_PASSWORD` is required. If it is missing, the studio fails closed: login returns `503`, `/studio` still redirects to login, and no admin API works.
- Sessions are signed `HttpOnly` cookies (`raey_studio_session`) valid for 7 days. Sign out from the studio sidebar.
- Login attempts are rate-limited in memory (8 attempts per 5 minutes per client IP).

### Environment variables

Copy `.env.example` to `.env.local` (or set variables in your hosting provider):

| Variable | Required | Description |
| --- | --- | --- |
| `ADMIN_PASSWORD` | Production | Studio sign-in passphrase. In development it defaults to `studio`. |
| `SESSION_SECRET` | No | Signing key for studio sessions and private-post unlock cookies. If omitted, a key is derived from `ADMIN_PASSWORD`. Set this in production so rotating the password does not silently break existing unlock cookies without a separate key. |
| `CMS_DATA_FILE` | No | Path to the CMS JSON database. Defaults to `./data/cms.json` relative to the project root. |

## Writing in the Studio

1. Open `/studio` and start a new post, or edit an existing one (including the seeded draft).
2. Write in Markdown with a toolbar (bold, italic, inline code, headings, quotes, lists, code blocks, links, images, dividers) and switch between **Write**, **Split**, and **Preview**.
3. Changes autosave after a short pause, or save immediately with **Save** / `Ctrl+S` (`Cmd+S`). Close the tab safely once the header shows **SAVED**.
4. Open **Post settings** to manage visibility, private password, slug, publication date, category, tags, and cover image.
5. **Delete** is available from the settings panel and always asks for confirmation.

### Visibility and password rules

- Switching to **Private** requires a password of at least 8 characters. Passwords are stored only as salted `scrypt` hashes and are never returned by the API.
- Replacing a private password invalidates existing unlock cookies for that post immediately.
- Unlocking stores a signed `HttpOnly` cookie (`raey_unlock_<postId>`) for 12 hours in that browser. Readers can use **LOCK POST** on the article page to clear it.
- Private pages are `noindex`, excluded from `/writing`, `/api/writing`, `sitemap.xml`, and related posts, and the HTML for a locked page does not contain the post body.
- Unlock attempts are rate-limited in memory (6 attempts per 10 minutes per IP + post).

## Data and persistence

Posts live in a local JSON database (`data/cms.json` by default). The file is gitignored because it contains post content and password hashes.

- On first read, the database is created automatically and seeded from legacy Markdown files in `src/content/writing/*.md`. Existing files are preserved as drafts. They are a source for the initial seed only; after that, edit posts in the Studio.
- Writes are serialized in-process and written atomically (temp file + rename) to avoid torn files.
- The database stores post metadata, Markdown content, and password hashes (not plaintext passwords). Back it up like any other content store.
- **Production requirement:** `data/cms.json` must live on persistent, writable storage. Local disk works for a long-running Node server (`npm run start`) with a persistent volume; on serverless or ephemeral hosts point `CMS_DATA_FILE` at a mounted persistent volume, or replace `src/lib/server/cms-store.ts` with a real database. Do not deploy expecting the local JSON file to persist across deployments or instances.

### Production notes

- Serve over HTTPS. In production, session and unlock cookies are marked `Secure`, so browsers will not send them over plain HTTP.
- In-memory rate limits are per server process. If you run multiple instances or serverless functions, enforce rate limiting at the edge/proxy or use shared storage.
- Changing `ADMIN_PASSWORD` or `SESSION_SECRET` invalidates existing studio sessions.
- Public pages are rendered dynamically (`force-dynamic`) so Studio edits appear immediately; no rebuild is required after publishing.

## API overview

All endpoints are Node.js route handlers. Studio endpoints require the studio session cookie; validation errors return `400` with `{ error, field? }`, unauthenticated studio requests return `401`, and rate limits return `429`.

### Studio

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/studio/login` | Body `{ "password": "..." }`. Sets the session cookie. Returns `503` if the studio is not configured. |
| `POST` | `/api/studio/logout` | Clears the session cookie. |
| `GET` | `/api/studio/posts` | Lists all posts (including drafts) without password hashes. |
| `POST` | `/api/studio/posts` | Creates a post. Accepts `title`, `slug`, `description`, `content`, `category`, `tags`, `date`, `coverImage`, `visibility`, `password`. Returns `201` with `{ post }`. |
| `GET` | `/api/studio/posts/:id` | Fetches one studio post. |
| `PATCH` | `/api/studio/posts/:id` | Partial update of the same fields. Used by editor autosave. `password` replaces the private password when provided. |
| `DELETE` | `/api/studio/posts/:id` | Permanently deletes a post. |

Studio post objects expose `hasPassword` only; hashes and salts never leave the server. Slugs are generated from the title when omitted and de-duplicated automatically.

### Public

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/writing` | Lists public posts only (no content, no private or draft posts). |
| `POST` | `/api/writing/:slug/unlock` | Body `{ "password": "..." }`. Sets a 12-hour unlock cookie for a private post. |
| `DELETE` | `/api/writing/:slug/unlock` | Clears the unlock cookie for that post in the current browser. |

Markdown is rendered to React elements with a custom renderer; raw HTML in posts is not executed.

## Scripts

```bash
npm run dev      # local development server
npm run build    # production build
npm run start    # serve the production build
npm run lint     # ESLint
```

## Project structure

- `src/app/studio/` — Studio login, dashboard, and editor routes.
- `src/components/studio/` — Studio dashboard, editor, sidebar, and login UI.
- `src/app/writing/` — Public writing index and article pages (locked gate for private posts).
- `src/app/api/` — Studio and public writing REST endpoints.
- `src/lib/server/` — CMS storage, auth, password hashing, validation, and signed tokens.
- `src/lib/writing.ts` — Public/reader data access layer.
- `src/proxy.ts` — Redirects unauthenticated studio requests before rendering.
- `src/content/writing/` — Legacy Markdown source used to seed the CMS on first run.

## Deployment

This is a standard Next.js app (`next build` + `next start`) and can be hosted on any Node.js host with persistent storage. Before going live:

1. Set `ADMIN_PASSWORD` (and preferably `SESSION_SECRET`) as secrets in the hosting environment.
2. Ensure `data/cms.json` (or `CMS_DATA_FILE`) is on persistent writable disk and backed up.
3. Serve the site over HTTPS so secure cookies work.
4. Sign in at `/studio` and confirm the seeded legacy draft is still a draft before publishing anything.
