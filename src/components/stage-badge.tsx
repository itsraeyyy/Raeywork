import React from "react";
import { cn } from "@/lib/utils";
import type { ProjectStage } from "@/lib/projects";

const STAGE_META: Record<
  ProjectStage,
  { label: string; dotClass: string }
> = {
  ACTIVE: { label: "Active", dotClass: "bg-accent" },
  BUILDING: { label: "Building", dotClass: "bg-accent" },
  SHIPPED: { label: "Shipped", dotClass: "bg-foreground" },
  EXPERIMENT: { label: "Experiment", dotClass: "bg-muted-foreground" },
};

export function StageBadge({
  stage,
  className,
}: {
  stage: ProjectStage;
  className?: string;
}) {
  const meta = STAGE_META[stage];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface/80 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground whitespace-nowrap",
        className
      )}
    >
      <span className={cn("size-1.5 rounded-full shrink-0", meta.dotClass)} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
