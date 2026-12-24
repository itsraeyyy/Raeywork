import "server-only";

/**
 * Cloudflare bindings are only present inside the Workers runtime (and its
 * local workerd simulation). The local Node server falls back to the JSON
 * file and data/media directory instead.
 */
export interface CloudflareBindings {
  DB?: D1Database;
  MEDIA?: KVNamespace;
}

let cachedBindings: CloudflareBindings | null | undefined;

export async function cloudflareBindings(): Promise<CloudflareBindings | null> {
  if (cachedBindings !== undefined) return cachedBindings;
  try {
    // Dynamic so the Node.js (Next.js) dev server can keep using the local
    // filesystem backend without resolving the workerd-only module.
    const workers = (await import(/* turbopackIgnore: true */ "cloudflare:workers")) as {
      env?: CloudflareBindings;
    };
    const bindings = workers.env;
    cachedBindings = bindings && (bindings.DB || bindings.MEDIA) ? bindings : null;
  } catch {
    cachedBindings = null;
  }
  return cachedBindings;
}

export async function cloudflareDb(): Promise<D1Database | null> {
  const bindings = await cloudflareBindings();
  if (!bindings) return null;
  if (!bindings.DB) {
    throw new Error("Cloudflare CMS is missing its DB (D1) binding.");
  }
  return bindings.DB;
}

export async function cloudflareMedia(): Promise<KVNamespace | null> {
  const bindings = await cloudflareBindings();
  if (!bindings) return null;
  if (!bindings.MEDIA) {
    throw new Error("Cloudflare CMS is missing its MEDIA (KV) binding.");
  }
  return bindings.MEDIA;
}
