"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  PenLine,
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
    <div className="grid min-h-dvh bg-background text-foreground lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-[#0f1c1a] text-[#f4f3ef] lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(244,243,239,0.55) 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-28 size-[28rem] rounded-full bg-[#2dd4bf]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-36 -left-20 size-[26rem] rounded-full bg-[#c2a26b]/10 blur-3xl"
        />

        <div className="relative flex items-center gap-2.5">
          <Monogram size={26} className="text-[#f4f3ef]" />
          <span className="font-mono text-xs uppercase tracking-[0.14em]">
            Raey.work <span className="text-[#f4f3ef]/45">/ Studio</span>
          </span>
        </div>

        <div className="relative max-w-lg">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#f4f3ef]/60">
            <PenLine className="size-3" strokeWidth={2} aria-hidden="true" />
            The writing room
          </div>
          <h2 className="font-serif text-[2.75rem] leading-[1.08] tracking-[-0.025em] text-balance xl:text-[3.25rem]">
            A quiet place to think, write, and publish.
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-[1.7] text-[#f4f3ef]/55 text-pretty">
            Draft in private, share with the world, or protect a piece with a
            password. No dashboards shouting for attention—just the page.
          </p>

          <ul className="mt-9 space-y-3.5">
            {[
              ["Autosaving Markdown editor", "Write without worrying about losing a sentence."],
              ["Public, private, or draft", "You decide who gets to read each piece."],
              ["Password-protected posts", "Hashed, rate-limited, and never listed publicly."],
            ].map(([title, description]) => (
              <li key={title} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#2dd4bf]/15 text-[#5eead4]">
                  <Check className="size-3" strokeWidth={2.25} aria-hidden="true" />
                </span>
                <div>
                  <div className="text-sm font-medium text-[#f4f3ef]/90">{title}</div>
                  <div className="mt-0.5 text-xs leading-relaxed text-[#f4f3ef]/45">{description}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#f4f3ef]/35">
          <span className="size-1.5 rounded-full bg-[#2dd4bf]" aria-hidden="true" />
          Private workspace · raey.work/studio
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col px-5 py-6 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-sm font-mono text-[11px] uppercase tracking-[0.06em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <ArrowLeft className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Back to site</span>
          </Link>
          <div className="flex items-center gap-2 lg:hidden">
            <Monogram size={22} />
            <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-foreground">
              Studio
            </span>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[380px]">
            <div className="mb-8 inline-flex size-11 items-center justify-center rounded-md border border-border bg-surface text-accent">
              <LockKeyhole className="size-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-accent">
              Studio access
            </div>
            <h1 className="mt-2 font-serif text-4xl leading-[1.08] tracking-[-0.02em] text-foreground sm:text-[2.6rem]">
              Welcome back.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Enter your passphrase to open the writing room.
            </p>

            {!status.configured && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-3 rounded-md border border-amber-500/25 bg-amber-500/[0.07] p-3.5 text-xs leading-relaxed text-amber-800 dark:text-amber-300"
              >
                <TriangleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <div className="font-medium">Studio is not configured.</div>
                  <p className="mt-1 opacity-85">
                    Add <code className="rounded bg-black/5 px-1 font-mono dark:bg-white/10">ADMIN_PASSWORD</code>{" "}
                    to the server environment, then restart the app.
                  </p>
                </div>
              </div>
            )}

            {status.usingDevFallback && status.devPasswordHint && (
              <div className="mt-6 flex items-start gap-3 rounded-md border border-border bg-surface/70 p-3.5 text-xs leading-relaxed text-muted-foreground">
                <KeyRound className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
                <div>
                  Local development mode. Use{" "}
                  <code className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                    {status.devPasswordHint}
                  </code>{" "}
                  to sign in, or set{" "}
                  <code className="rounded bg-background px-1 font-mono text-[11px] text-foreground">ADMIN_PASSWORD</code>{" "}
                  to change it.
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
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
                    className="h-11 w-full rounded-md border border-border bg-surface-elevated pl-3.5 pr-11 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-accent focus:ring-2 focus:ring-accent/15 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-red-500/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide passphrase" : "Show passphrase"}
                    aria-pressed={showPassword}
                    disabled={!status.configured}
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-ring"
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
                className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-all hover:opacity-90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {pending ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                    <span>Opening studio…</span>
                  </>
                ) : (
                  <>
                    <span>Open studio</span>
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-[11px] leading-relaxed text-muted-foreground">
              This area is for the site owner. Readers never need an account.
            </p>
          </div>
        </div>

        <p className="text-center font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground/70">
          © {new Date().getFullYear()} Raey Tesfaye
        </p>
      </div>
    </div>
  );
}
