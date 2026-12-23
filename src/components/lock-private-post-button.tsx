"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Lock } from "lucide-react";

export function LockPrivatePostButton({ slug }: { slug: string }) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  async function lock() {
    if (pending) return;
    setPending(true);
    try {
      await fetch(`/api/writing/${encodeURIComponent(slug)}/unlock`, { method: "DELETE" });
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={lock}
      disabled={pending}
      className="inline-flex h-7 items-center gap-1.5 rounded-sm border border-border bg-background px-2.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {pending ? (
        <LoaderCircle className="size-3 animate-spin" strokeWidth={2} aria-hidden="true" />
      ) : (
        <Lock className="size-3" strokeWidth={2} aria-hidden="true" />
      )}
      <span>{pending ? "Locking…" : "Lock post"}</span>
    </button>
  );
}
