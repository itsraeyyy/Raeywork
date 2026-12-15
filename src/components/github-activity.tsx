"use client";

import React from "react";
import { ArrowUpRight, GitBranch } from "@phosphor-icons/react";
import type { GitHubActivityData } from "@/lib/github";
import { cn } from "@/lib/utils";

const LEVEL_CLASS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-surface border border-border/70",
  1: "bg-[#0F766E]/25 border border-[#0F766E]/30 dark:bg-[#2DD4BF]/20 dark:border-[#2DD4BF]/30",
  2: "bg-[#0F766E]/50 border border-[#0F766E]/50 dark:bg-[#2DD4BF]/45 dark:border-[#2DD4BF]/50",
  3: "bg-[#0F766E]/75 border border-[#0F766E]/75 dark:bg-[#2DD4BF]/70 dark:border-[#2DD4BF]/70",
  4: "bg-[#0F766E] border border-[#0F766E] dark:bg-[#2DD4BF] dark:border-[#2DD4BF]",
};

export function GitHubActivity({
  data,
  compact = false,
}: {
  data: GitHubActivityData;
  compact?: boolean;
}) {
  const [hoveredDate, setHoveredDate] = React.useState<string | null>(null);

  const days = compact ? data.contributions.slice(-140) : data.contributions;
  const weeks: (typeof days)[] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <div className="rounded-md border border-border bg-surface-elevated p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <GitBranch className="size-4 text-accent" weight="duotone" aria-hidden="true" />
            <span>GitHub · @{data.user.login}</span>
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-foreground tabular-nums">
              {data.totalContributions !== null
                ? data.totalContributions.toLocaleString()
                : data.user.public_repos}
            </span>
            <span className="text-xs text-muted-foreground">
              {data.totalContributions !== null
                ? "contributions in the last year"
                : "public repositories"}
            </span>
          </div>
        </div>
        <a
          href={data.user.html_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-border bg-surface px-3 font-mono text-[11px] text-foreground transition-colors hover:border-border-strong active:scale-[0.97]"
        >
          <span>@{data.user.login}</span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      </div>

      {weeks.length > 0 ? (
        <div className="overflow-x-auto pb-1">
          <div
            className="inline-grid grid-flow-col gap-1"
            role="img"
            aria-label="GitHub contribution history"
          >
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-1">
                {week.map((day) => (
                  <div
                    key={day.date}
                    onMouseEnter={() => setHoveredDate(day.date)}
                    onMouseLeave={() => setHoveredDate(null)}
                    title={day.date}
                    className={cn(
                      "size-2.5 sm:size-3 rounded-[2px] transition-transform duration-150 hover:scale-125",
                      LEVEL_CLASS[day.level]
                    )}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-sm border border-dashed border-border bg-surface/40 px-4 py-3 font-mono text-xs text-muted-foreground">
          Live contribution graph unavailable offline.
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground tabular-nums">
        <span>{hoveredDate ? `Activity · ${hoveredDate}` : compact ? "20-week window" : "26-week window"}</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              className={cn("size-2.5 rounded-[2px]", LEVEL_CLASS[lvl])}
              aria-hidden="true"
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
