import { NextResponse } from "next/server";
import { apiError, parseWithSchema, readJson, requireStudioApi } from "@/lib/server/api";
import {
  CmsValidationError,
  deleteStoredPost,
  updateStoredPost,
} from "@/lib/server/cms-store";
import { getStudioPost, toStudioPost } from "@/lib/server/studio";
import { postUpdateSchema } from "@/lib/server/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const unauthorized = await requireStudioApi();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;
  const post = await getStudioPost(id);
  if (!post) return apiError("That post could not be found.", 404);
  return NextResponse.json({ post }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: Request, context: RouteContext) {
  const unauthorized = await requireStudioApi();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;
  const body = await readJson(request);
  const parsed = parseWithSchema(postUpdateSchema, body ?? {});
  if (!parsed.ok) {
    return apiError(parsed.message, 400, { field: parsed.field });
  }

  try {
    const updated = await updateStoredPost(id, parsed.data);
    if (!updated) return apiError("That post could not be found.", 404);
    return NextResponse.json({ post: toStudioPost(updated) });
  } catch (error) {
    if (error instanceof CmsValidationError) {
      return apiError(error.message, 400, { field: error.field });
    }
    console.error("Failed to update post", error);
    return apiError("The post could not be saved. Please try again.", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const unauthorized = await requireStudioApi();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;
  const deleted = await deleteStoredPost(id);
  if (!deleted) return apiError("That post could not be found.", 404);
  return NextResponse.json({ ok: true });
}
