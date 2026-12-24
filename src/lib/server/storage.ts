import "server-only";

import path from "node:path";

export function databaseFilePath(): string {
  const configured = process.env.CMS_DATA_FILE?.trim();
  if (!configured) return path.join(process.cwd(), "data", "cms.json");
  return path.isAbsolute(configured)
    ? configured
    : path.join(/* turbopackIgnore: true */ process.cwd(), configured);
}

/**
 * Uploaded images live beside the CMS database so both move together when
 * CMS_DATA_FILE points at a persistent volume.
 */
export function mediaDirectory(): string {
  return path.join(/* turbopackIgnore: true */ path.dirname(databaseFilePath()), "media");
}
