import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StudioLogin } from "@/components/studio/studio-login";
import { getStudioAuthStatus, isAdminAuthenticated } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function StudioLoginPage() {
  if (await isAdminAuthenticated()) {
    redirect("/studio");
  }
  const status = getStudioAuthStatus();
  return <StudioLogin status={status} />;
}
