import React from "react";
import { ArrowUpRight, Monitor, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrowserFrameProps {
  src: string;
  alt: string;
  urlLabel: string;
  href?: string;
  caption?: string;
  className?: string;
  priority?: boolean;
}

export function DesktopBrowserFrame({
  src,
  alt,
  urlLabel,
  href,
  caption,
  className,
}: BrowserFrameProps) {
  return (
    <figure className={cn("space-y-2.5", className)}>
      <div className="overflow-hidden rounded-md border border-border bg-surface-elevated">
        <div className="flex items-center justify-between gap-3 border-b border-border bg-surface/80 px-3.5 py-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2 rounded-full bg-border-strong" />
            <span className="size-2 rounded-full bg-border-strong" />
            <span className="size-2 rounded-full bg-border-strong" />
          </div>
          <div className="flex items-center gap-1.5 rounded-sm border border-border bg-background px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground truncate max-w-[70%]">
            <Monitor className="size-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span className="truncate">{urlLabel}</span>
          </div>
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${urlLabel} in new tab`}
              className="inline-flex items-center gap-0.5 font-mono text-[10px] text-muted-foreground hover:text-foreground transition-colors"
            >
              <span>Live</span>
              <ArrowUpRight className="size-3" strokeWidth={1.5} aria-hidden="true" />
            </a>
          ) : (
            <span className="w-8" aria-hidden="true" />
          )}
        </div>
        <div className="bg-background">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            className="w-full h-auto block outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
            loading="lazy"
          />
        </div>
      </div>
      {caption && (
        <figcaption className="font-mono text-[11px] text-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export function OverlappingDesktopMobile({
  desktopSrc,
  desktopAlt,
  mobileSrc,
  mobileAlt,
  urlLabel,
  href,
}: {
  desktopSrc: string;
  desktopAlt: string;
  mobileSrc: string;
  mobileAlt: string;
  urlLabel: string;
  href?: string;
}) {
  return (
    <div className="relative pb-6 md:pb-10 md:pr-10">
      <DesktopBrowserFrame
        src={desktopSrc}
        alt={desktopAlt}
        urlLabel={urlLabel}
        href={href}
      />
      <div className="mt-4 w-52 sm:w-56 md:mt-0 md:w-56 lg:w-64 md:absolute md:right-0 md:bottom-0 rounded-md border border-border-strong bg-surface-elevated shadow-lg overflow-hidden">
        <div className="flex items-center justify-between border-b border-border bg-surface/90 px-3 py-1.5">
          <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.06em] text-muted-foreground">
            <Smartphone className="size-2.5" strokeWidth={1.75} aria-hidden="true" />
            390px
          </span>
          <span className="font-mono text-[9px] text-muted-foreground">Mobile</span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={mobileSrc}
          alt={mobileAlt}
          className="w-full h-auto block outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
          loading="lazy"
        />
      </div>
    </div>
  );
}

export function ScrollablePreviewFrame({
  src,
  alt,
  urlLabel,
  caption,
}: {
  src: string;
  alt: string;
  urlLabel: string;
  caption?: string;
}) {
  return (
    <figure className="space-y-2.5">
      <div className="overflow-hidden rounded-md border border-border bg-surface-elevated">
        <div className="flex items-center justify-between gap-2 border-b border-border bg-surface/80 px-3.5 py-2">
          <span className="font-mono text-[10px] text-foreground truncate">
            {urlLabel} — Full-page capture
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-accent shrink-0">
            Scrollable preview
          </span>
        </div>
        <div className="max-h-[520px] overflow-y-auto overscroll-contain bg-background">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            className="w-full h-auto block outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
            loading="lazy"
          />
        </div>
      </div>
      {caption && (
        <figcaption className="font-mono text-[11px] text-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
