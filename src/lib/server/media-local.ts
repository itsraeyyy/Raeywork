import "server-only";

import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { mediaDirectory } from "@/lib/server/storage";

export async function storeLocalMediaFile(name: string, buffer: Buffer): Promise<void> {
  const directory = mediaDirectory();
  await fs.mkdir(/* turbopackIgnore: true */ directory, { recursive: true });
  const destination = path.join(/* turbopackIgnore: true */ directory, name);
  const temp = path.join(
    /* turbopackIgnore: true */ directory,
    `.${name}.${process.pid}.${randomUUID()}.tmp`,
  );

  try {
    await fs.writeFile(/* turbopackIgnore: true */ temp, buffer, { flag: "wx" });
    await fs.rename(/* turbopackIgnore: true */ temp, /* turbopackIgnore: true */ destination);
  } catch (error) {
    await fs.rm(/* turbopackIgnore: true */ temp, { force: true }).catch(() => undefined);
    throw error;
  }
}

export async function readLocalMediaFile(name: string): Promise<Buffer | null> {
  try {
    return await fs.readFile(
      /* turbopackIgnore: true */ path.join(/* turbopackIgnore: true */ mediaDirectory(), name),
    );
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function deleteLocalMediaFile(name: string): Promise<void> {
  try {
    await fs.unlink(
      /* turbopackIgnore: true */ path.join(/* turbopackIgnore: true */ mediaDirectory(), name),
    );
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      console.error(`Failed to remove orphaned media ${name}`, error);
    }
  }
}
