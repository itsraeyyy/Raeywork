import { NextResponse } from "next/server";
import { apiError, readJson } from "@/lib/server/api";
import {
  checkRateLimit,
  clearRateLimit,
  clientIdentifier,
  createUnlockToken,
  privateCookieOptions,
  unlockCookieName,
} from "@/lib/server/auth";
import { getStoredPostBySlug } from "@/lib/server/cms-store";
import { verifySecret } from "@/lib/server/passwords";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ slug: string }> };

export async function POST(request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const post = await getStoredPostBySlug(slug);
  if (!post || post.visibility === "draft") {
    return apiError("That post could not be found.", 404);
  }
  if (post.visibility !== "private" || !post.passwordHash || !post.passwordSalt) {
    return apiError("That post is not password protected.", 400);
  }

  const client = clientIdentifier(request.headers);
  const rateKey = `unlock:${client}:${post.id}`;
  const limit = checkRateLimit(rateKey, 6, 10 * 60 * 1000);
  if (!limit.allowed) {
    return apiError("Too many incorrect attempts. Wait a few minutes before trying again.", 429, {
      retryAfterSeconds: limit.retryAfterSeconds,
    });
  }

  const body = (await readJson(request)) as { password?: unknown } | null;
  const password = typeof body?.password === "string" ? body.password : "";
  if (!password || password.length > 200) {
    return apiError("Enter the password to read this post.", 400);
  }

  const valid = await verifySecret(password, post.passwordHash, post.passwordSalt);
  if (!valid) {
    return apiError("That password doesn't match. Try again.", 401);
  }

  const token = createUnlockToken(post);
  if (!token) {
    return apiError("Private post access is not configured on this server.", 503);
  }

  clearRateLimit(rateKey);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(unlockCookieName(post.id), token, privateCookieOptions());
  return response;
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const post = await getStoredPostBySlug(slug);
  if (!post || post.visibility === "draft") {
    return apiError("That post could not be found.", 404);
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(unlockCookieName(post.id), "", {
    ...privateCookieOptions(),
    maxAge: 0,
  });
  return response;
}
