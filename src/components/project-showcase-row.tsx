"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Globe,
  Layout,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { ProjectIcon } from "@/components/project-marks";

export interface ShowcaseMedia {
  label: string;
  src: string;
  alt: string;
}

export interface ShowcaseMetric {
  value: string;
  label: string;
}

interface ProjectShowcaseRowProps {
  slug: string;
  name: string;
  badge?: string;
  statusText?: string;
  metrics?: ShowcaseMetric[];
  description: string;
  tags: string[];
  media: ShowcaseMedia[];
  caseStudyHref: string;
  liveUrl?: string;
  liveLabel?: string;
  reversed?: boolean;
}

export function ProjectShowcaseRow({
  slug,
  name,
  badge,
  statusText,
  metrics,
  description,
  tags,
  media,
  caseStudyHref,
  liveUrl,
  liveLabel = "Site",
  reversed = false,
}: ProjectShowcaseRowProps) {
  const [activeIdx, setActiveIdx] = React.useState(0);
  const current = media[activeIdx] ?? media[0];

  return (
    <article className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
      {/* Screenshot */}
      <div
        className={cn(
          "lg:col-span-7 space-y-3",
          reversed && "lg:order-2"
        )}
      >
        <div className="overflow-hidden rounded-md border border-border bg-surface-elevated">
          <AnimatePresence mode="wait" initial={false}>
            <motion.img
              key={current.src}
              src={current.src}
              alt={current.alt}
              initial={{ opacity: 0.7 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0.7 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              className="w-full h-auto aspect-[16/10] object-cover object-top block outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
              loading="lazy"
            />
          </AnimatePresence>
        </div>

        {media.length > 1 && (
          <div className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface p-1">
            {media.map((item, idx) => {
              const isSelected = activeIdx === idx;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 font-mono text-[11px] transition-colors duration-150 active:scale-[0.97]",
                    isSelected
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId={`media-tab-${slug}`}
                      transition={{ type: "spring", duration: 0.32, bounce: 0 }}
                      className="absolute inset-0 rounded-sm bg-primary"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {item.label.toLowerCase().includes("dashboard") ? (
                      <Layout className="size-3.5" weight="duotone" aria-hidden="true" />
                    ) : (
                      <Globe className="size-3.5" weight="duotone" aria-hidden="true" />
                    )}
                    <span>{item.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Info & CTAs */}
      <div
        className={cn(
          "lg:col-span-5 space-y-5",
          reversed && "lg:order-1"
        )}
      >
        <div className="space-y-2.5">
          {badge && (
            <span className="inline-block font-mono text-[10px] uppercase tracking-[0.08em] text-accent">
              {badge}
            </span>
          )}
          <div className="flex items-center gap-3">
            <ProjectIcon slug={slug} />
            <h3 className="text-2xl font-semibold tracking-[-0.015em] text-foreground">
              {name}
            </h3>
          </div>
        </div>

        {metrics && metrics.length > 0 && (
          <div className="grid grid-cols-2 gap-3 rounded-md border border-border bg-surface/60 p-4">
            {metrics.map((m) => (
              <div key={m.label}>
                <div className="text-2xl font-semibold tracking-[-0.02em] text-foreground tabular-nums">
                  {m.value}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {m.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {statusText && !metrics && (
          <p className="font-mono text-xs text-muted-foreground tabular-nums">
            {statusText}
          </p>
        )}

        <p className="text-sm leading-[1.7] text-muted-foreground text-pretty">
          {description}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-sm border border-border bg-surface px-2.5 py-0.5 text-xs text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-primary px-4 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 active:scale-[0.97]"
            >
              <Globe className="size-3.5" weight="bold" aria-hidden="true" />
              <span>{liveLabel}</span>
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </a>
          )}
          <Link
            href={caseStudyHref}
            className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-border bg-surface/70 px-4 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface active:scale-[0.97]"
          >
            <span>Case study</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
