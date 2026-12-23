import { NextResponse } from "next/server";
import { apiError, parseWithSchema, readJson, requireStudioApi } from "@/lib/server/api";
import { CmsValidationError, createStoredPost } from "@/lib/server/cms-store";
import { listStudioPosts, toStudioPost } from "@/lib/server/studio";
import { postCreateSchema } from "@/lib/server/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const unauthorized = await requireStudioApi();
  if (unauthorized) return unauthorized;

  const posts = await listStudioPosts();
  return NextResponse.json(
    { posts },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const unauthorized = await requireStudioApi();
  if (unauthorized) return unauthorized;

  const body = await readJson(request);
  const parsed = parseWithSchema(postCreateSchema, body ?? {});
  if (!parsed.ok) {
    return apiError(parsed.message, 400, { field: parsed.field });
  }

  try {
    const created = await createStoredPost(parsed.data);
    return NextResponse.json({ post: toStudioPost(created) }, { status: 201 });
  } catch (error) {
    if (error instanceof CmsValidationError) {
      return apiError(error.message, 400, { field: error.field });
    }
    console.error("Failed to create post", error);
    return apiError("The post could not be created. Please try again.", 500);
  }
}
