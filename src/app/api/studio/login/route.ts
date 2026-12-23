import { NextResponse } from "next/server";
import {
  adminCookieOptions,
  ADMIN_COOKIE_NAME,
  checkRateLimit,
  clearRateLimit,
  clientIdentifier,
  createAdminSessionToken,
  getStudioAuthStatus,
  verifyAdminPassword,
} from "@/lib/server/auth";
import { apiError, readJson } from "@/lib/server/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const status = getStudioAuthStatus();
  if (!status.configured) {
    return apiError(
      "Studio is not configured on this server. Set ADMIN_PASSWORD in the environment and restart.",
      503,
    );
  }

  const client = clientIdentifier(request.headers);
  const rateKey = `studio-login:${client}`;
  const limit = checkRateLimit(rateKey, 8, 5 * 60 * 1000);
  if (!limit.allowed) {
    return apiError("Too many attempts. Wait a moment before trying again.", 429, {
      retryAfterSeconds: limit.retryAfterSeconds,
    });
  }

  const body = (await readJson(request)) as { password?: unknown } | null;
  const password = typeof body?.password === "string" ? body.password : "";
  if (!password || !verifyAdminPassword(password)) {
    return apiError("That passphrase doesn't match. Try again.", 401);
  }

  clearRateLimit(rateKey);
  const token = createAdminSessionToken();
  if (!token) {
    return apiError("Studio sessions are not configured on this server.", 503);
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE_NAME, token, adminCookieOptions());
  return response;
}
