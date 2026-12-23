"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/server/auth";
import { createStoredPost } from "@/lib/server/cms-store";

export async function createDraftAction(): Promise<void> {
  if (!(await isAdminAuthenticated())) {
    redirect("/studio/login");
  }
  const post = await createStoredPost();
  revalidatePath("/studio");
  redirect(`/studio/posts/${post.id}`);
}
