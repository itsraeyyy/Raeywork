import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PostEditor } from "@/components/studio/post-editor";
import { isAdminAuthenticated } from "@/lib/server/auth";
import { getStudioPost } from "@/lib/server/studio";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit post",
};

export default async function StudioEditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    redirect("/studio/login");
  }

  const { id } = await params;
  const post = await getStudioPost(id);
  if (!post) notFound();

  return <PostEditor initialPost={post} />;
}
