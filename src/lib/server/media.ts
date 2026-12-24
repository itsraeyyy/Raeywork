import "server-only";

import { randomUUID } from "node:crypto";
import { cloudflareMedia } from "@/lib/server/cloudflare";
import {
  MediaUploadError,
  isValidMediaName,
  mediaMimeForName,
  mediaUrlForName,
  validateUploadedImage,
  type StoredMediaInfo,
} from "@/lib/server/media-model";

export {
  MediaUploadError,
  isValidMediaName,
  mediaMimeForName,
  type StoredMediaInfo,
};

const MEDIA_REFERENCE_PATTERN =
  /\/api\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|webp|gif|avif))/g;

export function extractMediaNames(value: string): string[] {
  const names = new Set<string>();
  for (const match of value.matchAll(MEDIA_REFERENCE_PATTERN)) {
    names.add(match[1]);
  }
  return [...names];
}

export async function storeUploadedImage(data: Uint8Array): Promise<StoredMediaInfo> {
  const { buffer, type } = validateUploadedImage(data);
  const name = `${randomUUID()}.${type.ext}`;

  const media = await cloudflareMedia();
  if (media) {
    await media.put(name, buffer, {
      metadata: { mime: type.mime, size: buffer.length },
    });
  } else {
    const local = await import("@/lib/server/media-local");
    await local.storeLocalMediaFile(name, buffer);
  }

  return {
    name,
    url: mediaUrlForName(name),
    mime: type.mime,
    size: buffer.length,
  };
}

export async function readStoredMedia(
  name: string,
): Promise<{ buffer: Buffer; mime: string } | null> {
  if (!isValidMediaName(name)) return null;
  const mime = mediaMimeForName(name);
  if (!mime) return null;

  const media = await cloudflareMedia();
  if (media) {
    const value = await media.get(name, "arrayBuffer");
    if (!value) return null;
    return { buffer: Buffer.from(value), mime };
  }

  const local = await import("@/lib/server/media-local");
  const buffer = await local.readLocalMediaFile(name);
  return buffer ? { buffer, mime } : null;
}

export async function deleteMediaByName(name: string): Promise<void> {
  if (!isValidMediaName(name)) return;
  const media = await cloudflareMedia();
  if (media) {
    try {
      await media.delete(name);
    } catch (error) {
      console.error(`Failed to remove orphaned media ${name}`, error);
    }
    return;
  }

  const local = await import("@/lib/server/media-local");
  await local.deleteLocalMediaFile(name);
}
