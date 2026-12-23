"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ExternalLink,
  FilePenLine,
  FileText,
  Globe,
  Link2,
  LoaderCircle,
  Lock,
  MoreHorizontal,
  PenLine,
  Plus,
  Search,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRelativeTime, type PostVisibility, type StudioPost } from "@/lib/cms";
import { countWords, excerptFromMarkdown } from "@/lib/markdown-utils";
import { createDraftAction } from "@/app/studio/actions";

type View = "all" | PostVisibility;

const VIEW_META: Array<{
  key: View;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { key: "all", label: "All posts", description: "Everything you've written", icon: FileText },
  { key: "public", label: "Public", description: "Live on your website", icon: Globe },
  { key: "private", label: "Private", description: "Password protected", icon: Lock },
  { key: "draft", label: "Drafts", description: "Works in progress", icon: FilePenLine },
];

function StatusBadge({ visibility }: { visibility: PostVisibility }) {
  if (visibility === "public") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-accent/20 bg-accent-muted px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.07em] text-accent">
        <Globe className="size-2.5" strokeWidth={2} aria-hidden="true" />
        Public
      </span>
    );
  }
  if (visibility === "private") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/25 bg-amber-500/[0.09] px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.07em] text-amber-700 dark:text-amber-400">
        <Lock className="size-2.5" strokeWidth={2} aria-hidden="true" />
        Private
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.07em] text-muted-foreground">
      <FilePenLine className="size-2.5" strokeWidth={2} aria-hidden="true" />
      Draft
    </span>
  );
}

function matchesView(post: StudioPost, view: View): boolean {
  return view === "all" || post.visibility === view;
}

export function StudioDashboard({
  initialPosts,
  initialView,
}: {
  initialPosts: StudioPost[];
  initialView: View;
}) {
  const router = useRouter();
  const [viewSelection, setViewSelection] = React.useState<{ source: View; value: View }>({
    source: initialView,
    value: initialView,
  });
  // Once the URL catches up with our optimistic selection, the server prop
  // becomes the source of truth again (e.g. when navigating from the sidebar).
  const view = viewSelection.source === initialView ? viewSelection.value : initialView;
  const [query, setQuery] = React.useState("");
  const [menuOpenId, setMenuOpenId] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<StudioPost | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const [toast, setToast] = React.useState<string | null>(null);

  const posts = initialPosts;
  const counts = React.useMemo(
    () => ({
      all: posts.length,
      public: posts.filter((post) => post.visibility === "public").length,
      private: posts.filter((post) => post.visibility === "private").length,
      draft: posts.filter((post) => post.visibility === "draft").length,
    }),
    [posts],
  );

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (!matchesView(post, view)) return false;
      if (!needle) return true;
      const haystack = [post.title, post.description, post.category, post.slug, ...post.tags]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [posts, query, view]);

  React.useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  React.useEffect(() => {
    if (!menuOpenId) return;
    const close = () => setMenuOpenId(null);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("click", close);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", close);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpenId]);

  React.useEffect(() => {
    if (!deleteTarget) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !deleting) {
        setDeleteTarget(null);
        setDeleteError(null);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [deleteTarget, deleting]);

  function changeView(nextView: View) {
    setViewSelection({ source: initialView, value: nextView });
    router.replace(nextView === "all" ? "/studio" : `/studio?view=${nextView}`, { scroll: false });
  }

  function clearFilters() {
    setQuery("");
    changeView("all");
  }

  async function copyLink(post: StudioPost) {
    setMenuOpenId(null);
    try {
      const url = `${window.location.origin}/writing/${post.slug}`;
      await navigator.clipboard.writeText(url);
      setToast("Post link copied to clipboard");
    } catch {
      setToast("Couldn't copy the link. Open the post and copy the URL instead.");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch(`/api/studio/posts/${deleteTarget.id}`, { method: "DELETE" });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setDeleteError(data?.error || "The post couldn't be deleted. Try again.");
        return;
      }
      const deletedTitle = deleteTarget.title;
      setDeleteTarget(null);
      setToast(`"${deletedTitle}" was deleted`);
      router.refresh();
    } catch {
      setDeleteError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-8 lg:px-12 lg:pt-12">
      <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-accent">
            Studio / Posts
          </div>
          <h1 className="mt-2 font-serif text-4xl leading-[1.05] tracking-[-0.025em] text-foreground sm:text-[3.1rem]">
            Your writing.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground text-pretty">
            Keep drafts to yourself, publish to the world, or share a private
            piece with just the people who have the password.
          </p>
        </div>

        <form action={createDraftAction} className="shrink-0">
          <button
            type="submit"
            className="group inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <PenLine className="size-4" strokeWidth={1.9} aria-hidden="true" />
            <span>Start a new post</span>
          </button>
        </form>
      </header>

      <section aria-label="Filter posts by visibility" className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {VIEW_META.map((item) => {
          const Icon = item.icon;
          const active = view === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => changeView(item.key)}
              aria-pressed={active}
              className={cn(
                "group rounded-lg border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.99]",
                active
                  ? "border-accent/45 bg-surface-elevated shadow-[0_1px_2px_rgba(0,0,0,0.03)] ring-1 ring-accent/10"
                  : "border-border bg-surface/35 hover:border-border-strong hover:bg-surface/70",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={cn(
                    "font-serif text-[2rem] leading-none tabular-nums",
                    active ? "text-foreground" : "text-foreground/80",
                  )}
                >
                  {counts[item.key]}
                </span>
                <Icon
                  className={cn(
                    "size-4 transition-colors",
                    active ? "text-accent" : "text-muted-foreground/55 group-hover:text-muted-foreground",
                  )}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>
              <div className="mt-3 text-[13px] font-medium text-foreground">{item.label}</div>
              <div className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{item.description}</div>
            </button>
          );
        })}
      </section>

      <section className="mt-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <label htmlFor="studio-search" className="sr-only">
              Search posts
            </label>
            <input
              id="studio-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search titles, tags, categories…"
              className="h-9 w-full rounded-md border border-border bg-surface-elevated pl-9 pr-9 text-[13px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/65 focus:border-accent focus:ring-2 focus:ring-accent/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
              >
                <X className="size-3.5" strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="font-mono text-[10px] uppercase tracking-[0.07em] text-muted-foreground tabular-nums">
            Showing {filtered.length} of {posts.length} {posts.length === 1 ? "post" : "posts"}
          </div>
        </div>

        {posts.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-border-strong bg-surface/30 px-6 py-16 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-md border border-border bg-surface-elevated text-accent">
              <PenLine className="size-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h2 className="mt-5 font-serif text-2xl text-foreground">A blank page, ready when you are.</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground text-pretty">
              Start your first post. It saves as a private draft until you decide
              to publish it or protect it with a password.
            </p>
            <form action={createDraftAction} className="mt-6 inline-block">
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Plus className="size-4" strokeWidth={2} aria-hidden="true" />
                <span>Write your first post</span>
              </button>
            </form>
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-4 rounded-lg border border-border bg-surface/30 px-6 py-14 text-center">
            <Search className="mx-auto size-5 text-muted-foreground/60" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="mt-4 font-serif text-xl text-foreground">Nothing matches that yet.</h2>
            <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {query.trim()
                ? `No posts match “${query.trim()}” in this view.`
                : "There are no posts in this view yet."}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 inline-flex h-8 items-center rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Show all posts
            </button>
          </div>
        ) : (
          <div className="mt-4 rounded-lg border border-border bg-surface-elevated">
            <ul className="divide-y divide-border">
              {filtered.map((post) => {
                const words = countWords(post.content);
                const summary =
                  post.description || excerptFromMarkdown(post.content) || "No excerpt yet — open to keep writing.";
                const menuOpen = menuOpenId === post.id;
                const isLive = post.visibility !== "draft";
                return (
                  <li
                    key={post.id}
                    className="relative flex flex-col gap-4 p-4 transition-colors first:rounded-t-lg last:rounded-b-lg hover:bg-surface/35 sm:flex-row sm:items-start sm:gap-5 sm:p-5"
                  >
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/studio/posts/${post.id}`}
                        className="group block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge visibility={post.visibility} />
                          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
                            {post.category}
                          </span>
                        </div>
                        <h2 className="mt-2.5 font-serif text-[1.4rem] leading-[1.2] tracking-[-0.01em] text-foreground transition-colors group-hover:text-accent sm:text-[1.55rem]">
                          {post.title}
                        </h2>
                        <p className="mt-1.5 max-w-2xl text-[13px] leading-[1.65] text-muted-foreground line-clamp-2 text-pretty">
                          {summary}
                        </p>
                        {post.tags.length > 0 && (
                          <div className="mt-3 flex flex-wrap items-center gap-1.5">
                            {post.tags.slice(0, 5).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-sm border border-border bg-background px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground"
                              >
                                {tag}
                              </span>
                            ))}
                            {post.tags.length > 5 && (
                              <span className="font-mono text-[9px] text-muted-foreground">
                                +{post.tags.length - 5}
                              </span>
                            )}
                          </div>
                        )}
                      </Link>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-between sm:gap-3">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground tabular-nums">
                        <span>{words} {words === 1 ? "word" : "words"}</span>
                        <span aria-hidden="true">·</span>
                        <span suppressHydrationWarning>Edited {formatRelativeTime(post.updatedAt)}</span>
                      </div>

                      <div className="relative">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setMenuOpenId(menuOpen ? null : post.id);
                          }}
                          aria-label={`Actions for ${post.title}`}
                          aria-haspopup="menu"
                          aria-expanded={menuOpen}
                          className={cn(
                            "inline-flex size-8 items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                            menuOpen && "border-border bg-background text-foreground",
                          )}
                        >
                          <MoreHorizontal className="size-4" strokeWidth={1.75} aria-hidden="true" />
                        </button>

                        {menuOpen && (
                          <div
                            role="menu"
                            aria-label={`Actions for ${post.title}`}
                            onClick={(event) => event.stopPropagation()}
                            className="absolute right-0 top-9 z-30 w-48 rounded-md border border-border bg-surface-elevated p-1.5 shadow-lg"
                          >
                            <Link
                              href={`/studio/posts/${post.id}`}
                              role="menuitem"
                              onClick={() => setMenuOpenId(null)}
                              className="flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-xs text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
                            >
                              <PenLine className="size-3.5 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
                              Edit post
                            </Link>
                            {isLive && (
                              <>
                                <Link
                                  href={`/writing/${post.slug}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  role="menuitem"
                                  onClick={() => setMenuOpenId(null)}
                                  className="flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-xs text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
                                >
                                  <ExternalLink className="size-3.5 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
                                  View as reader
                                </Link>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => copyLink(post)}
                                  className="flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-left text-xs text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
                                >
                                  <Link2 className="size-3.5 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
                                  Copy link
                                </button>
                              </>
                            )}
                            <div className="my-1 border-t border-border" />
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setMenuOpenId(null);
                                setDeleteError(null);
                                setDeleteTarget(post);
                              }}
                              className="flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-left text-xs text-red-700 transition-colors hover:bg-red-500/[0.07] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring dark:text-red-400"
                            >
                              <Trash2 className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                              Delete post
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>

      {deleteTarget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="delete-post-title">
          <button
            type="button"
            aria-label="Cancel delete"
            onClick={() => {
              if (!deleting) {
                setDeleteTarget(null);
                setDeleteError(null);
              }
            }}
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
          />
          <div className="relative w-full max-w-md rounded-lg border border-border bg-surface-elevated p-6 shadow-2xl">
            <div className="flex size-10 items-center justify-center rounded-md border border-red-500/20 bg-red-500/[0.07] text-red-600 dark:text-red-400">
              <TriangleAlert className="size-4.5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h2 id="delete-post-title" className="mt-4 font-serif text-2xl leading-tight text-foreground">
              Delete “{deleteTarget.title}”?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              This permanently removes the post, its content, and any private
              password. This can&apos;t be undone.
            </p>

            {deleteError && (
              <p role="alert" className="mt-4 rounded-md border border-red-500/20 bg-red-500/[0.06] px-3 py-2 text-xs leading-relaxed text-red-700 dark:text-red-400">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                autoFocus
                onClick={() => {
                  setDeleteTarget(null);
                  setDeleteError(null);
                }}
                disabled={deleting}
                className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:border-border-strong disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Keep post
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-red-600 px-4 text-xs font-medium text-white transition-all hover:bg-red-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {deleting ? (
                  <LoaderCircle className="size-3.5 animate-spin" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <Trash2 className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
                )}
                <span>{deleting ? "Deleting…" : "Delete forever"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-[80] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border border-border bg-primary px-4 py-2.5 text-xs font-medium text-primary-foreground shadow-xl"
        >
          <Check className="size-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
