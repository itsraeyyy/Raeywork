import { NextResponse } from "next/server";
import { MEDIA_URL_PREFIX } from "@/lib/media";
import { hasPrivateAccess, isAdminAuthenticated } from "@/lib/server/auth";
import { listStoredPosts } from "@/lib/server/cms-store";
import {
  isValidMediaName,
  readStoredMedia,
} from "@/lib/server/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ name: string }> };

function notFound(): NextResponse {
  return new NextResponse("Not found", {
    status: 404,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function GET(_request: Request, context: RouteContext) {
  const { name } = await context.params;
  if (!isValidMediaName(name)) return notFound();

  const mediaPath = `${MEDIA_URL_PREFIX}${name}`;
  const posts = await listStoredPosts();
  const references = posts.filter(
    (post) => post.content.includes(mediaPath) || post.coverImage.includes(mediaPath),
  );

  let allowed = false;
  if (references.some((post) => post.visibility === "public")) {
    allowed = true;
  } else if (references.length > 0) {
    for (const post of references) {
      if (post.visibility === "private") {
        const unlocked = await hasPrivateAccess(post);
        if (unlocked) {
          allowed = true;
          break;
        }
      }
    }
  }

  if (!allowed) {
    allowed = await isAdminAuthenticated();
  }
  if (!allowed) return notFound();

  const file = await readStoredMedia(name);
  if (!file) return notFound();

  const body = new Uint8Array(file.buffer.byteLength);
  body.set(file.buffer);

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": file.mime,
      "Content-Length": String(file.buffer.byteLength),
      "Cache-Control": "private, no-store, max-age=0",
      "Content-Disposition": "inline",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      Vary: "Cookie",
    },
  });
}
