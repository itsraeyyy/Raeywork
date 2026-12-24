import { NextResponse } from "next/server";
import { apiError, requireStudioApi } from "@/lib/server/api";
import { MediaUploadError, storeUploadedImage } from "@/lib/server/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const unauthorized = await requireStudioApi();
  if (unauthorized) return unauthorized;

  let body: FormData;
  try {
    body = await request.formData();
  } catch {
    return apiError("Upload an image file using multipart form data.", 400);
  }

  const file = body.get("file");
  if (
    !file ||
    typeof file === "string" ||
    typeof (file as Blob).arrayBuffer !== "function"
  ) {
    return apiError("Choose an image to upload.", 400);
  }

  if (file.size === 0) {
    return apiError("That image file is empty.", 400);
  }

  try {
    const buffer = new Uint8Array(await (file as Blob).arrayBuffer());
    const media = await storeUploadedImage(buffer);
    return NextResponse.json({ media }, { status: 201 });
  } catch (error) {
    if (error instanceof MediaUploadError) {
      return apiError(error.message, error.status);
    }
    console.error("Failed to upload image", error);
    return apiError("The image couldn't be uploaded. Please try again.", 500);
  }
}
