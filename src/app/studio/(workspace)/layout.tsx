import { Suspense } from "react";
import { redirect } from "next/navigation";
import { StudioSidebar, StudioSidebarFrame } from "@/components/studio/studio-sidebar";
import { countStudioPosts, listStudioPosts } from "@/lib/server/studio";
import { isAdminAuthenticated } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export default async function StudioWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    redirect("/studio/login");
  }

  const counts = countStudioPosts(await listStudioPosts());

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <Suspense fallback={<StudioSidebarFrame counts={counts} activeView="all" />}>
        <StudioSidebar counts={counts} />
      </Suspense>
      <main id="main-content" className="min-h-dvh min-w-0 lg:pl-[248px]">
        {children}
      </main>
    </div>
  );
}
