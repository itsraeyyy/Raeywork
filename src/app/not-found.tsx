import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 sm:px-6 lg:px-8">
      <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
        404 / Not Found
      </span>
      <h1 className="mt-3 font-serif text-4xl text-foreground sm:text-5xl">
        This page doesn&apos;t exist.
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        The route you requested could not be found. Return to the homepage or
        explore projects.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex h-9 items-center gap-2 rounded-sm bg-primary px-4 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <ArrowLeft className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Back home</span>
        </Link>
        <Link
          href="/projects"
          className="inline-flex h-9 items-center rounded-sm border border-border bg-surface/60 px-4 text-xs font-medium text-foreground hover:border-border-strong"
        >
          View projects
        </Link>
      </div>
    </div>
  );
}
