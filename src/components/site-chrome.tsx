"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

/**
 * The studio and client-facing proposals have their own shells, so the
 * portfolio header/footer are omitted on those routes.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isStudio = pathname === "/studio" || pathname.startsWith("/studio/");
  const isProposal =
    pathname === "/proposal" || pathname.startsWith("/proposal/");

  if (isStudio) {
    return <>{children}</>;
  }

  if (isProposal) {
    return (
      <>
        {children}
        <Analytics />
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <Analytics />
    </>
  );
}
