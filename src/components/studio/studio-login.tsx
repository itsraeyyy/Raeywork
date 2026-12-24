"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  TriangleAlert,
} from "lucide-react";
import { Monogram } from "@/components/monogram";

interface StudioAuthStatusProp {
  configured: boolean;
  usingDevFallback: boolean;
  devPasswordHint: string | null;
}

export function StudioLogin({ status }: { status: StudioAuthStatusProp }) {
  const router = useRouter();
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !status.configured) return;
    if (!password) {
      setError("Enter your studio passphrase to continue.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/studio/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(data?.error || "That passphrase didn't work. Try again.");
        setPassword("");
        return;
      }
      router.replace("/studio");
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-6 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-sm text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Back to site</span>
        </Link>
        <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          <Monogram size={20} className="text-foreground" />
          Studio
        </span>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-6">
            <h1 className="font-serif text-[2rem] font-medium leading-tight tracking-[-0.02em] text-foreground">
              Welcome back.
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Sign in to your writing studio.
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface-elevated p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
            {!status.configured && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-md border border-amber-500/25 bg-amber-500/[0.07] p-3 text-xs leading-relaxed text-amber-800 dark:text-amber-300"
              >
                <TriangleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <div className="font-medium">Studio is not configured.</div>
                  <p className="mt-1 opacity-85">
                    Add{" "}
                    <code className="rounded bg-black/5 px-1 font-mono text-[11px] dark:bg-white/10">
                      ADMIN_PASSWORD
                    </code>{" "}
                    to the server environment, then restart the app.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="studio-password"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Studio passphrase
                </label>
                <div className="relative">
                  <input
                    id="studio-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (error) setError(null);
                    }}
                    autoComplete="current-password"
                    autoFocus
                    disabled={pending || !status.configured}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? "studio-login-error" : undefined}
                    placeholder="Enter your passphrase"
                    className="h-10 w-full rounded-md border border-border bg-background pl-3.5 pr-11 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-accent focus:ring-2 focus:ring-accent/15 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-red-500/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide passphrase" : "Show passphrase"}
                    aria-pressed={showPassword}
                    disabled={!status.configured}
                    className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-ring"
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
                  id="studio-login-error"
                  role="alert"
                  className="rounded-md border border-red-500/20 bg-red-500/[0.06] px-3 py-2 text-xs leading-relaxed text-red-700 dark:text-red-400"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={pending || !status.configured}
                className="group inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-all hover:opacity-90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {pending ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                    <span>Signing in…</span>
                  </>
                ) : (
                  <>
                    <span>Sign in</span>
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </>
                )}
              </button>
            </form>

            {status.usingDevFallback && status.devPasswordHint && (
              <div className="mt-5 flex items-start gap-2.5 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
                <KeyRound className="mt-0.5 size-3.5 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
                <p>
                  Local development mode. Use{" "}
                  <code className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                    {status.devPasswordHint}
                  </code>{" "}
                  to sign in, or set{" "}
                  <code className="font-mono text-[11px] text-foreground">ADMIN_PASSWORD</code>{" "}
                  to change it.
                </p>
              </div>
            )}
          </div>

          <p className="mt-5 text-center text-xs leading-relaxed text-muted-foreground">
            For the site owner. Readers never need an account.
          </p>
        </div>
      </main>

      <footer className="px-5 py-6 text-center font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground/70">
        © {new Date().getFullYear()} Raey Tesfaye
      </footer>
    </div>
  );
}
