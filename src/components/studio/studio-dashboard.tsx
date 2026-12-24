"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ExternalLink,
  Link2,
  LoaderCircle,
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

const VIEW_META: Array<{ key: View; label: string }> = [
  { key: "all", label: "All" },
  { key: "draft", label: "Drafts" },
  { key: "public", label: "Public" },
  { key: "private", label: "Private" },
];

function StatusDot({ visibility }: { visibility: PostVisibility }) {
  return (
    <span
      className={cn(
        "size-1.5 rounded-full",
        visibility === "public"
          ? "bg-accent"
          : visibility === "private"
            ? "bg-amber-500"
            : "bg-muted-foreground/50",
      )}
      aria-hidden="true"
    />
  );
}

function visibilityLabel(visibility: PostVisibility): string {
  if (visibility === "public") return "Public";
  if (visibility === "private") return "Private";
  return "Draft";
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
    <div className="mx-auto max-w-5xl px-5 pb-24 pt-7 sm:px-8 lg:px-10 lg:pt-10">
      <header className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-[-0.02em] text-foreground">
            Posts
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Write, organize, and publish your essays.
          </p>
        </div>

        <form action={createDraftAction} className="shrink-0">
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-[13px] font-medium text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Plus className="size-4" strokeWidth={2} aria-hidden="true" />
            <span>New post</span>
          </button>
        </form>
      </header>

      <section
        aria-label="Filter and search posts"
        className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
      >
        <div
          role="group"
          aria-label="Filter posts by visibility"
          className="inline-flex w-fit max-w-full items-center gap-0.5 overflow-x-auto rounded-lg border border-border bg-surface/50 p-1"
        >
          {VIEW_META.map((item) => {
            const active = view === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => changeView(item.key)}
                aria-pressed={active}
                className={cn(
                  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
                  active
                    ? "bg-background text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-border"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span>{item.label}</span>
                <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                  {counts[item.key]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:max-w-[240px]">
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
            placeholder="Search posts…"
            className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-9 text-[13px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-accent focus:ring-2 focus:ring-accent/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
            >
              <X className="size-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>
      </section>

      <section className="mt-4">
        {posts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-surface/30 px-6 py-16 text-center">
            <PenLine className="mx-auto size-5 text-muted-foreground/60" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="mt-3 text-base font-medium text-foreground">No posts yet</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Start a draft. It stays private until you publish it or add a password.
            </p>
            <form action={createDraftAction} className="mt-5 inline-block">
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-[13px] font-medium text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Plus className="size-4" strokeWidth={2} aria-hidden="true" />
                <span>New post</span>
              </button>
            </form>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface/30 px-6 py-14 text-center">
            <Search className="mx-auto size-5 text-muted-foreground/60" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="mt-3 text-base font-medium text-foreground">No posts match</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {query.trim()
                ? `Nothing matches “${query.trim()}” in this view.`
                : "There are no posts in this view yet."}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 inline-flex h-8 items-center rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Show all posts
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between pb-2 text-xs text-muted-foreground tabular-nums">
              <span>
                Showing {filtered.length} of {posts.length} {posts.length === 1 ? "post" : "posts"}
              </span>
            </div>

            <div className="overflow-hidden rounded-lg border border-border bg-surface-elevated">
              <ul className="divide-y divide-border">
                {filtered.map((post) => {
                  const words = countWords(post.content);
                  const summary =
                    post.description || excerptFromMarkdown(post.content) || "No excerpt yet.";
                  const menuOpen = menuOpenId === post.id;
                  const isLive = post.visibility !== "draft";
                  return (
                    <li key={post.id} className="relative">
                      <div className="flex items-start gap-3 px-4 py-4 transition-colors hover:bg-surface/40 sm:gap-4 sm:px-5">
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/studio/posts/${post.id}`}
                            className="group block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                          >
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                              <span className="inline-flex items-center gap-1.5 font-medium text-muted-foreground">
                                <StatusDot visibility={post.visibility} />
                                {visibilityLabel(post.visibility)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{post.category}</span>
                              <span aria-hidden="true">·</span>
                              <span suppressHydrationWarning>
                                Edited {formatRelativeTime(post.updatedAt)}
                              </span>
                            </div>
                            <h2 className="mt-1.5 font-serif text-[1.2rem] font-medium leading-snug tracking-[-0.01em] text-foreground transition-colors group-hover:text-accent">
                              {post.title}
                            </h2>
                            <p className="mt-1 max-w-2xl line-clamp-2 text-sm leading-relaxed text-muted-foreground text-pretty">
                              {summary}
                            </p>
                            {post.tags.length > 0 && (
                              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
                                {post.tags.slice(0, 4).map((tag) => (
                                  <span key={tag}>#{tag}</span>
                                ))}
                                {post.tags.length > 4 && (
                                  <span>+{post.tags.length - 4}</span>
                                )}
                              </div>
                            )}
                          </Link>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <span className="mr-1 hidden font-mono text-[11px] text-muted-foreground tabular-nums lg:inline">
                            {words} {words === 1 ? "word" : "words"}
                          </span>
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
                                className="absolute right-0 top-9 z-30 w-48 rounded-lg border border-border bg-surface-elevated p-1.5 shadow-lg"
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
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </>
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
            <div className="flex size-9 items-center justify-center rounded-full border border-red-500/20 bg-red-500/[0.07] text-red-600 dark:text-red-400">
              <TriangleAlert className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h2 id="delete-post-title" className="mt-3 text-lg font-semibold leading-snug text-foreground">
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
