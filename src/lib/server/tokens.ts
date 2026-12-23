import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Pure token/signing helpers shared by the Node auth layer and the Next.js
 * proxy. Kept free of next/headers imports so it can run before rendering.
 */
export const ADMIN_COOKIE_NAME = "raey_studio_session";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 24 * 7;
export const PRIVATE_ACCESS_MAX_AGE = 60 * 60 * 12;
export const MIN_PRIVATE_PASSWORD_LENGTH = 8;
export const DEV_ADMIN_PASSWORD = "studio";

export function configuredAdminPassword(): string | null {
  const fromEnv = process.env.ADMIN_PASSWORD?.trim();
  if (fromEnv) return fromEnv;
  if (process.env.NODE_ENV !== "production") return DEV_ADMIN_PASSWORD;
  return null;
}

function signingSecret(): string | null {
  const explicit = process.env.SESSION_SECRET?.trim();
  if (explicit) return explicit;
  const adminPassword = configuredAdminPassword();
  if (!adminPassword) return null;
  return createHash("sha256").update(`raey-studio-signing:${adminPassword}`).digest("hex");
}

function base64UrlJson(value: unknown): string {
  return Buffer.from(JSON.stringify(value), "utf8").toString("base64url");
}

function signPayload(scope: "admin" | "unlock", data: string, secret: string): string {
  return createHmac("sha256", secret).update(`${scope}:${data}`).digest("base64url");
}

function signaturesMatch(expected: string, received: string): boolean {
  const left = Buffer.from(expected);
  const right = Buffer.from(received);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

function readSignedToken(
  scope: "admin" | "unlock",
  token: string | undefined,
  secret: string,
): Record<string, unknown> | null {
  if (!token) return null;
  const [data, signature, ...rest] = token.split(".");
  if (!data || !signature || rest.length > 0) return null;
  const expected = signPayload(scope, data, secret);
  if (!signaturesMatch(expected, signature)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function createAdminSessionToken(): string | null {
  const secret = signingSecret();
  if (!secret) return null;
  const payload = {
    sub: "studio",
    exp: Math.floor(Date.now() / 1000) + ADMIN_SESSION_MAX_AGE,
  };
  const data = base64UrlJson(payload);
  return `${data}.${signPayload("admin", data, secret)}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  const secret = signingSecret();
  if (!secret) return false;
  const payload = readSignedToken("admin", token, secret);
  if (!payload) return false;
  if (payload.sub !== "studio") return false;
  return typeof payload.exp === "number" && payload.exp > Math.floor(Date.now() / 1000);
}

/**
 * Changes whenever a post's password is replaced (or cleared), which lets
 * unlock cookies be invalidated without storing a session table.
 */
export function passwordVersion(passwordHash: string | null): string {
  if (!passwordHash) return "none";
  return createHash("sha256").update(passwordHash).digest("hex").slice(0, 24);
}

export function createUnlockToken(post: { id: string; passwordHash: string | null }): string | null {
  const secret = signingSecret();
  if (!secret || !post.passwordHash) return null;
  const payload = {
    p: post.id,
    v: passwordVersion(post.passwordHash),
    exp: Math.floor(Date.now() / 1000) + PRIVATE_ACCESS_MAX_AGE,
  };
  const data = base64UrlJson(payload);
  return `${data}.${signPayload("unlock", data, secret)}`;
}

export function verifyUnlockToken(
  post: { id: string; passwordHash: string | null },
  token: string | undefined,
): boolean {
  const secret = signingSecret();
  if (!secret || !post.passwordHash) return false;
  const payload = readSignedToken("unlock", token, secret);
  if (!payload) return false;
  if (payload.p !== post.id) return false;
  if (payload.v !== passwordVersion(post.passwordHash)) return false;
  return typeof payload.exp === "number" && payload.exp > Math.floor(Date.now() / 1000);
}
