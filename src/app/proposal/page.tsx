import type { Metadata } from "next";
import { Suspense } from "react";
import { Monogram } from "@/components/monogram";
import { ProposalBuilder } from "@/components/proposal/proposal-builder";

export const metadata: Metadata = {
  title: "Campaign Proposal",
  description:
    "A simple, all-inclusive TikTok and Meta campaign proposal from Raey Tesfaye, with clear packages in birr and projected results.",
  robots: {
    index: false,
    follow: false,
  },
};

function ProposalLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-5">
      <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
        <Monogram size={20} />
        <span>Loading proposal…</span>
      </div>
    </div>
  );
}

export default function ProposalPage() {
  return (
    <Suspense fallback={<ProposalLoading />}>
      <ProposalBuilder />
    </Suspense>
  );
}
