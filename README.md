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
2. Write in Markdown with a toolbar (bold, italic, inline code, headings, quotes, lists, code blocks, links, image uploads, dividers) and switch between **Write**, **Split**, and **Preview**.
3. Attach images from your device with the **Attach image** toolbar button, by pasting an image, or by dropping image files onto the editor. You can also upload a cover image from **Post settings**.
4. Changes autosave after a short pause, or save immediately with **Save** / `Ctrl+S` (`Cmd+S`). Close the tab safely once the header shows **SAVED**.
5. Open **Post settings** to manage visibility, private password, slug, publication date, category, tags, and cover image.
6. **Delete** is available from the settings panel and always asks for confirmation.

### Image attachments

- Supported formats: **JPEG, PNG, WebP, GIF, and AVIF**, up to **10 MB** per image. Files are checked by their actual bytes, not just the filename or declared type.
- Uploaded images live in Cloudflare KV (`MEDIA` binding) in production, or in a `media/` folder beside the CMS database (default `data/media/`) in local Node development. Locally, back up that folder together with `data/cms.json`; in production, D1 and KV are managed by Cloudflare.
- Images are served through `/api/media/:name` and follow the post they belong to:
  - **Public** post images are readable by anyone.
  - **Draft** post images are visible only to a signed-in Studio session.
  - **Private** post images are hidden until the reader unlocks that post with its password (or is signed in to Studio).
- Deleting a post also removes its uploaded images when no other post references them. Replacing an image inside a post leaves the old file in place so undo still works.
- Image URLs on external hosts and local `/public` paths still work too.

### Visibility and password rules

- Switching to **Private** requires a password of at least 8 characters. Passwords are stored only as salted `scrypt` hashes and are never returned by the API.
- Replacing a private password invalidates existing unlock cookies for that post immediately.
- Unlocking stores a signed `HttpOnly` cookie (`raey_unlock_<postId>`) for 12 hours in that browser. Readers can use **LOCK POST** on the article page to clear it.
- Private pages are `noindex`, excluded from `/writing`, `/api/writing`, `sitemap.xml`, and related posts, and the HTML for a locked page does not contain the post body.
- Unlock attempts are rate-limited in memory (6 attempts per 10 minutes per IP + post).

## Data and persistence

The app has two storage backends that are selected automatically at runtime:

- **Cloudflare Workers (production):** posts are stored in **Cloudflare D1** (`DB` binding), and uploaded images are stored in **Workers KV** (`MEDIA` binding). On first read, the D1 schema and seed data are created automatically; the seeded draft is inserted once and is never duplicated. See `cloudflare.config.ts` and `src/lib/server/cms-store-cloudflare.ts`.
- **Local Node.js development:** posts live in a local JSON database (`data/cms.json` by default), and images live in the sibling `media/` folder. The file is gitignored because it contains post content and password hashes.

Local backend details:

- On first read, the database is created automatically and seeded from the seed data matching the legacy Markdown files in `src/content/writing/*.md`. Existing files are preserved as drafts. They are a source for the initial seed only; after that, edit posts in the Studio.
- Writes are serialized in-process and written atomically (temp file + rename) to avoid torn files.
- Both backends store post metadata, Markdown content, and password hashes (not plaintext passwords).

### Production notes

- Serve over HTTPS. In production, session and unlock cookies are marked `Secure`, so browsers will not send them over plain HTTP.
- In-memory rate limits are per server process / Worker isolate. If you run multiple instances, enforce rate limiting at the edge or use shared storage.
- Changing `ADMIN_PASSWORD` or `SESSION_SECRET` invalidates existing studio sessions.
- Public pages are rendered dynamically (`force-dynamic`) so Studio edits appear immediately; no rebuild is required after publishing.
- No CDN or data caching is enabled in `cloudflare.config.ts`: content updates and privacy states are reflected immediately.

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
| `DELETE` | `/api/studio/posts/:id` | Permanently deletes a post and any attached media no other post uses. |
| `POST` | `/api/studio/media` | Uploads an image attachment (`multipart/form-data`, field `file`). Returns `201` with `{ media: { name, url, mime, size } }`. |

Studio post objects expose `hasPassword` only; hashes and salts never leave the server. Slugs are generated from the title when omitted and de-duplicated automatically. Uploaded images are not tied to a post until referenced in its content or `coverImage`.

### Public

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/writing` | Lists public posts only (no content, no private or draft posts). |
| `POST` | `/api/writing/:slug/unlock` | Body `{ "password": "..." }`. Sets a 12-hour unlock cookie for a private post. |
| `DELETE` | `/api/writing/:slug/unlock` | Clears the unlock cookie for that post in the current browser. |
| `GET` | `/api/media/:name` | Serves an uploaded image when its post is public, unlocked in the current browser, or viewed from a signed-in Studio session. Otherwise returns `404`. |

Markdown is rendered to React elements with a custom renderer; raw HTML in posts is not executed. Uploaded image bytes are sniffed on upload and served with `nosniff` and a sandboxing CSP header.

## Scripts

```bash
npm run dev          # local Next.js development server (JSON/media fallback)
npm run build        # Next.js production build
npm run start        # serve the Next.js production build

npm run dev:vinext   # local Cloudflare Worker runtime (Vite + D1/KV bindings)
npm run build:vinext # build the Cloudflare Worker bundle
npm run deploy:vinext # build and deploy the Worker to Cloudflare
npm run lint         # ESLint
```

For `dev:vinext`, create a gitignored `.dev.vars` file with `ADMIN_PASSWORD` and `SESSION_SECRET` values (see `.env.example`); `vite dev` uses local D1/KV simulations under `.cloudflare/state`.

## Project structure

- `src/app/studio/` — Studio login, dashboard, and editor routes.
- `src/components/studio/` — Studio dashboard, editor, sidebar, and login UI.
- `src/app/writing/` — Public writing index and article pages (locked gate for private posts).
- `src/app/api/` — Studio, media, and public writing REST endpoints.
- `src/lib/server/` — CMS storage (Cloudflare D1/KV and local JSON/filesystem), media uploads, auth, password hashing, validation, and signed tokens.
- `src/lib/server/cms-store.ts`, `media.ts`, `cloudflare.ts` — runtime dispatch between Cloudflare bindings and local storage.
- `cloudflare.config.ts` — Worker name, compatibility date, bindings (`ASSETS`, `DB` D1, `MEDIA` KV, `ADMIN_PASSWORD`, `SESSION_SECRET`), and custom domains.
- `vite.config.ts` — vinext + Cloudflare Vite plugin configuration.
- `src/lib/writing.ts` — Public/reader data access layer.
- `src/proxy.ts` — Redirects unauthenticated studio requests before rendering.
- `src/content/writing/` — Legacy Markdown source used to seed the CMS on first run.

## Deployment

Production runs on **Cloudflare Workers** via vinext, at **https://raey.work** and **https://www.raey.work**.

- **Worker:** `raey-portfolio` (configured in `cloudflare.config.ts`).
- **Database:** Cloudflare D1 `raey-portfolio-cms` (binding `DB`).
- **Media:** Cloudflare KV `raey-portfolio-media` (binding `MEDIA`).
- **Secrets:** `ADMIN_PASSWORD` and `SESSION_SECRET` are Worker secrets, not committed files.

To deploy:

1. Ensure the D1 database and KV namespace exist and match the IDs in `cloudflare.config.ts`.
2. Set the Worker secrets. Secrets are required on a first deploy and can be passed with `cf deploy --secrets-file .dev.vars` or updated with `cf workers secrets update <name> --worker raey-portfolio`. For subsequent deploys, `npm run deploy:vinext` is enough.
3. Run `npm run deploy:vinext`. The config attaches `raey.work` and `www.raey.work` as Worker custom domains, creating the required proxied DNS records automatically.
4. Sign in at `/studio` and confirm the seeded legacy draft is still a draft before publishing anything.

Local Node hosting with `npm run build && npm run start` is still supported for development, using the local JSON/filesystem backend; it requires persistent storage for `data/`.
