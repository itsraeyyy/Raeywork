import "server-only";

import { MAX_IMAGE_UPLOAD_BYTES, MAX_IMAGE_UPLOAD_LABEL, MEDIA_URL_PREFIX } from "@/lib/media";

export interface StoredMediaInfo {
  name: string;
  url: string;
  mime: string;
  size: number;
}

export class MediaUploadError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "MediaUploadError";
    this.status = status;
  }
}

export const EXTENSION_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

export const MEDIA_NAME_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|gif|avif)$/;

export const MEDIA_REFERENCE_PATTERN =
  /\/api\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|webp|gif|avif))/g;

export function isValidMediaName(name: string): boolean {
  return MEDIA_NAME_PATTERN.test(name);
}

export function mediaMimeForName(name: string): string | null {
  const match = MEDIA_NAME_PATTERN.exec(name);
  return match ? EXTENSION_MIME[match[1]] ?? null : null;
}

export function mediaUrlForName(name: string): string {
  return `${MEDIA_URL_PREFIX}${name}`;
}

export function detectImageType(buffer: Buffer): { ext: string; mime: string } | null {
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: "png", mime: "image/png" };
  }

  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }

  if (buffer.length >= 6) {
    const header = buffer.toString("ascii", 0, 6);
    if (header === "GIF87a" || header === "GIF89a") {
      return { ext: "gif", mime: "image/gif" };
    }
  }

  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return { ext: "webp", mime: "image/webp" };
  }

  if (buffer.length >= 12 && buffer.toString("ascii", 4, 8) === "ftyp") {
    const brand = buffer.toString("ascii", 8, 12);
    if (brand === "avif" || brand === "avis") {
      return { ext: "avif", mime: "image/avif" };
    }
  }

  return null;
}

export function validateUploadedImage(
  data: Uint8Array,
): { buffer: Buffer; type: { ext: string; mime: string } } {
  const buffer = Buffer.from(data);
  if (buffer.length === 0) {
    throw new MediaUploadError("That image file is empty.");
  }
  if (buffer.length > MAX_IMAGE_UPLOAD_BYTES) {
    throw new MediaUploadError(`Images must be ${MAX_IMAGE_UPLOAD_LABEL} or smaller.`, 413);
  }

  const type = detectImageType(buffer);
  if (!type) {
    throw new MediaUploadError(
      "That file isn't a supported image. Use JPEG, PNG, WebP, GIF, or AVIF.",
    );
  }
  return { buffer, type };
}
