"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  FilePenLine,
  FileText,
  Globe,
  LoaderCircle,
  Lock,
  LogOut,
  Menu,
  Plus,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Monogram } from "@/components/monogram";
import { ThemeToggle } from "@/components/theme-toggle";
import { createDraftAction } from "@/app/studio/actions";
import type { StudioPostCounts } from "@/lib/cms";

type View = "all" | "public" | "private" | "draft";

function NavItem({
  href,
  label,
  count,
  icon: Icon,
  active,
  onSelect,
}: {
  href: string;
  label: string;
  count: number;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  active: boolean;
  onSelect?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onSelect}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        active
          ? "bg-background text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-border"
          : "text-muted-foreground hover:bg-background/60 hover:text-foreground",
      )}
    >
      <Icon
        className={cn("size-4 shrink-0", active ? "text-accent" : "text-muted-foreground/75")}
        strokeWidth={1.75}
      />
      <span className="flex-1">{label}</span>
      <span className="font-mono text-[10px] tabular-nums text-muted-foreground/80">{count}</span>
    </Link>
  );
}

function SidebarBrand() {
  return (
    <Link
      href="/studio"
      className="group inline-flex items-center gap-2.5 rounded-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      aria-label="Studio dashboard"
    >
      <Monogram size={24} />
      <span className="font-mono text-xs font-medium uppercase tracking-[0.12em]">
        Studio
      </span>
    </Link>
  );
}

function NewPostButton({ compact = false }: { compact?: boolean }) {
  return (
    <form action={createDraftAction}>
      <button
        type="submit"
        className={cn(
          "inline-flex items-center justify-center gap-1.5 rounded-md bg-primary font-medium text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          compact ? "size-8" : "h-9 w-full px-3.5 text-[13px]",
        )}
        aria-label={compact ? "Start a new post" : undefined}
      >
        <Plus className="size-4" strokeWidth={2} aria-hidden="true" />
        {!compact && <span>New post</span>}
      </button>
    </form>
  );
}

function SignOutButton({ compact = false }: { compact?: boolean }) {
  const [pending, setPending] = React.useState(false);

  async function signOut() {
    if (pending) return;
    setPending(true);
    try {
      await fetch("/api/studio/logout", { method: "POST" });
    } finally {
      window.location.assign("/studio/login");
    }
  }

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={pending}
      className={cn(
        "inline-flex items-center gap-2 rounded-md text-xs text-muted-foreground transition-colors hover:bg-background hover:text-foreground disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        compact ? "size-8 justify-center" : "w-full px-2.5 py-2",
      )}
      aria-label={compact ? "Sign out" : undefined}
    >
      {pending ? (
        <LoaderCircle className="size-3.5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <LogOut className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
      )}
      {!compact && <span>{pending ? "Signing out…" : "Sign out"}</span>}
    </button>
  );
}

export function StudioSidebarFrame({
  counts,
  activeView,
}: {
  counts: StudioPostCounts;
  activeView: View;
}) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  function closeMobile() {
    setMobileOpen(false);
  }

  const nav = (
    <nav aria-label="Studio posts" className="space-y-1">
      <div className="px-2.5 pb-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground/70">
        Posts
      </div>
      <NavItem
        href="/studio"
        label="All posts"
        count={counts.all}
        icon={FileText}
        active={activeView === "all"}
        onSelect={closeMobile}
      />
      <NavItem
        href="/studio?view=public"
        label="Public"
        count={counts.public}
        icon={Globe}
        active={activeView === "public"}
        onSelect={closeMobile}
      />
      <NavItem
        href="/studio?view=private"
        label="Private"
        count={counts.private}
        icon={Lock}
        active={activeView === "private"}
        onSelect={closeMobile}
      />
      <NavItem
        href="/studio?view=draft"
        label="Drafts"
        count={counts.draft}
        icon={FilePenLine}
        active={activeView === "draft"}
        onSelect={closeMobile}
      />
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur-md lg:hidden">
        <SidebarBrand />
        <div className="flex items-center gap-2">
          <NewPostButton compact />
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open studio navigation"
            aria-expanded={mobileOpen}
            aria-controls="studio-mobile-navigation"
            className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-surface/60 text-foreground transition-colors hover:border-border-strong active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Menu className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Studio navigation">
          <button
            type="button"
            aria-label="Close studio navigation"
            onClick={closeMobile}
            className="absolute inset-0 bg-black/35 backdrop-blur-[2px]"
          />
          <div
            id="studio-mobile-navigation"
            className="absolute inset-y-0 left-0 flex w-[min(82vw,300px)] flex-col border-r border-border bg-surface p-4 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <SidebarBrand />
              <button
                type="button"
                onClick={closeMobile}
                autoFocus
                aria-label="Close studio navigation"
                className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
            <NewPostButton />
            <div className="mt-5 flex-1 overflow-y-auto">{nav}</div>
            <div className="space-y-1 border-t border-border pt-3">
              <Link
                href="/"
                onClick={closeMobile}
                className="flex items-center gap-2 rounded-md px-2.5 py-2 text-xs text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
              >
                <ArrowUpRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>View website</span>
              </Link>
              <div className="flex items-center justify-between gap-2 px-1">
                <SignOutButton />
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-border bg-surface/55 p-4 backdrop-blur-sm lg:flex">
        <div className="flex h-10 items-center justify-between px-1">
          <SidebarBrand />
        </div>

        <div className="mt-5">
          <NewPostButton />
        </div>

        <div className="mt-6 flex-1 overflow-y-auto">{nav}</div>

        <div className="space-y-3">
          <Link
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-md border border-border bg-background/70 px-2.5 py-2 text-xs text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
          >
            <span>View website</span>
            <ArrowUpRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
          </Link>

          <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
            <div className="flex min-w-0 items-center gap-2 px-1">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-background font-mono text-[10px] font-medium text-foreground">
                RT
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-medium text-foreground">Raey</div>
                <div className="truncate font-mono text-[9px] uppercase tracking-[0.06em] text-muted-foreground">
                  Owner
                </div>
              </div>
            </div>
            <ThemeToggle />
          </div>
          <SignOutButton />
        </div>
      </aside>
    </>
  );
}

function viewFromParam(value: string | null): View {
  if (value === "public" || value === "private" || value === "draft") return value;
  return "all";
}

export function StudioSidebar({ counts }: { counts: StudioPostCounts }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeView = viewFromParam(searchParams.get("view"));
  // The sidebar's Posts section stays highlighted while editing a post too.
  const isPostsArea = pathname === "/studio" || pathname.startsWith("/studio/posts");
  return (
    <StudioSidebarFrame
      counts={counts}
      activeView={isPostsArea ? activeView : "all"}
    />
  );
}
