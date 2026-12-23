import "server-only";

import { cookies } from "next/headers";
import { safeEqualText } from "@/lib/server/passwords";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_MAX_AGE,
  DEV_ADMIN_PASSWORD,
  MIN_PRIVATE_PASSWORD_LENGTH,
  PRIVATE_ACCESS_MAX_AGE,
  configuredAdminPassword,
  createAdminSessionToken,
  createUnlockToken,
  verifyAdminSessionToken,
  verifyUnlockToken,
} from "@/lib/server/tokens";

export {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_MAX_AGE,
  MIN_PRIVATE_PASSWORD_LENGTH,
  PRIVATE_ACCESS_MAX_AGE,
  createAdminSessionToken,
  createUnlockToken,
  verifyAdminSessionToken,
  verifyUnlockToken,
};

export interface StudioAuthStatus {
  configured: boolean;
  usingDevFallback: boolean;
  devPasswordHint: string | null;
}

export function getStudioAuthStatus(): StudioAuthStatus {
  const password = configuredAdminPassword();
  const usingDevFallback =
    Boolean(password) && !process.env.ADMIN_PASSWORD?.trim() && process.env.NODE_ENV !== "production";
  return {
    configured: Boolean(password),
    usingDevFallback,
    devPasswordHint: usingDevFallback ? DEV_ADMIN_PASSWORD : null,
  };
}

export function verifyAdminPassword(input: string): boolean {
  const expected = configuredAdminPassword();
  if (!expected || !input) return false;
  return safeEqualText(input, expected);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    return verifyAdminSessionToken(cookieStore.get(ADMIN_COOKIE_NAME)?.value);
  } catch {
    return false;
  }
}

export function adminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE,
  };
}

export function unlockCookieName(postId: string): string {
  return `raey_unlock_${postId}`;
}

export async function hasPrivateAccess(post: { id: string; passwordHash: string | null }): Promise<boolean> {
  if (!post.passwordHash) return false;
  try {
    const cookieStore = await cookies();
    return verifyUnlockToken(post, cookieStore.get(unlockCookieName(post.id))?.value);
  } catch {
    return false;
  }
}

export function privateCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: PRIVATE_ACCESS_MAX_AGE,
  };
}

interface RateBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, RateBucket>();

function pruneBuckets(now: number) {
  if (buckets.size < 500) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
}

export function checkRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  pruneBuckets(now);
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0, remaining: limit - 1 };
  }
  if (existing.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
      remaining: 0,
    };
  }
  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0, remaining: Math.max(0, limit - existing.count) };
}

export function clearRateLimit(key: string): void {
  buckets.delete(key);
}

export function clientIdentifier(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "local";
}
