"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole } from "lucide-react";
import type { LockedArticlePreview } from "@/lib/cms";
import { formatArticleDate } from "@/lib/cms";

export function PrivatePostGate({ preview }: { preview: LockedArticlePreview }) {
  const router = useRouter();
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (!password) {
      setError("Enter the password to continue.");
      inputRef.current?.focus();
      return;
    }
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/writing/${encodeURIComponent(preview.slug)}/unlock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(data?.error || "That password didn't work. Try again.");
        setPassword("");
        inputRef.current?.focus();
        return;
      }
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <Link
        href="/writing"
        className="mb-8 inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
        <span>Back to writing</span>
      </Link>

      <header className="border-b border-border pb-8">
        <div className="mb-4 flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums text-muted-foreground">
          <span className="uppercase tracking-[0.06em] text-accent">{preview.category}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={preview.date}>{formatArticleDate(preview.date)}</time>
          <span aria-hidden="true">·</span>
          <span>{preview.readingTimeMinutes} min read</span>
        </div>
        <h1 className="font-serif text-4xl leading-[1.08] tracking-[-0.02em] text-foreground sm:text-5xl">
          {preview.title}
        </h1>
      </header>

      <div className="mx-auto mt-12 max-w-lg">
        <div className="rounded-lg border border-border bg-surface-elevated p-6 shadow-[0_1px_0_rgba(0,0,0,0.02)] sm:p-8">
          <div className="mb-5 inline-flex size-11 items-center justify-center rounded-md border border-border bg-surface text-accent">
            <LockKeyhole className="size-5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
            Private entry
          </div>
          <h2 className="mt-2 font-serif text-2xl leading-tight text-foreground sm:text-[1.7rem]">
            This one is just for you.
          </h2>
          <p className="mt-3 text-sm leading-[1.65] text-muted-foreground text-pretty">
            Enter the password to unlock this post. Access is remembered in this
            browser for 12 hours.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-3" noValidate>
            <div>
              <label
                htmlFor="private-post-password"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Password
              </label>
              <div className="relative">
                <input
                  ref={inputRef}
                  id="private-post-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (error) setError(null);
                  }}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={200}
                  disabled={pending}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "private-post-error" : undefined}
                  placeholder="Enter the post password"
                  className="h-11 w-full rounded-md border border-border bg-background pl-3.5 pr-11 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-accent focus:ring-2 focus:ring-accent/15 disabled:opacity-60 aria-invalid:border-red-500/60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-ring"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p
                id="private-post-error"
                role="alert"
                className="rounded-md border border-red-500/20 bg-red-500/[0.06] px-3 py-2 text-xs leading-relaxed text-red-700 dark:text-red-400"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-all hover:opacity-90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {pending ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                  <span>Checking password…</span>
                </>
              ) : (
                <>
                  <span>Unlock post</span>
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </>
              )}
            </button>
          </form>

          <p className="mt-4 text-center text-[11px] leading-relaxed text-muted-foreground">
            Only this browser is unlocked. You&apos;ll need the password again on
            other devices.
          </p>
        </div>
      </div>
    </article>
  );
}
