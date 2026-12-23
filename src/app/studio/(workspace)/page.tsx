import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StudioDashboard } from "@/components/studio/studio-dashboard";
import { isAdminAuthenticated } from "@/lib/server/auth";
import { listStudioPosts } from "@/lib/server/studio";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Posts",
};

type StudioHomeProps = {
  searchParams: Promise<{ view?: string | string[] }>;
};

export default async function StudioHomePage({ searchParams }: StudioHomeProps) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    redirect("/studio/login");
  }

  const [posts, params] = await Promise.all([listStudioPosts(), searchParams]);
  const rawView = Array.isArray(params.view) ? params.view[0] : params.view;
  const initialView =
    rawView === "public" || rawView === "private" || rawView === "draft"
      ? rawView
      : "all";

  return <StudioDashboard initialPosts={posts} initialView={initialView} />;
}
