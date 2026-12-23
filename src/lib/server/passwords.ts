import "server-only";

import {
  createHash,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;

export async function hashSecret(secret: string): Promise<{ hash: string; salt: string }> {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scrypt(secret, salt, KEY_LENGTH)) as Buffer;
  return { hash: derived.toString("hex"), salt };
}

export async function verifySecret(secret: string, hash: string, salt: string): Promise<boolean> {
  try {
    const expected = Buffer.from(hash, "hex");
    if (expected.length !== KEY_LENGTH) return false;
    const derived = (await scrypt(secret, salt, KEY_LENGTH)) as Buffer;
    return timingSafeEqual(expected, derived);
  } catch {
    return false;
  }
}

export function safeEqualText(a: string, b: string): boolean {
  const left = createHash("sha256").update(a).digest();
  const right = createHash("sha256").update(b).digest();
  return timingSafeEqual(left, right);
}
