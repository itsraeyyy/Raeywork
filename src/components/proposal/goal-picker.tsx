"use client";

import { CheckCircle } from "@phosphor-icons/react";
import { MetricIcon } from "@/components/proposal/metric-icon";
import { cn } from "@/lib/utils";
import { GOAL_OPTIONS, type GoalId } from "@/lib/ads-proposal";

interface GoalPickerProps {
  selectedId: GoalId;
  onSelect: (id: GoalId) => void;
}

export function GoalPicker({ selectedId, onSelect }: GoalPickerProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Choose your focus"
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      {GOAL_OPTIONS.map((option) => {
        const selected = option.id === selectedId;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onSelect(option.id)}
            className={cn(
              "group flex items-start gap-3 rounded-md border p-3.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              selected
                ? "border-accent bg-surface-elevated"
                : "border-border bg-surface-elevated/70 hover:border-border-strong"
            )}
          >
            <span
              className={cn(
                "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-sm border transition-colors duration-150",
                selected
                  ? "border-accent/30 bg-accent-muted text-accent"
                  : "border-border bg-surface text-muted-foreground"
              )}
            >
              <MetricIcon metric={option.id} className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-foreground">
                  {option.label}
                </span>
                {selected ? (
                  <CheckCircle
                    className="size-4 shrink-0 text-accent"
                    weight="fill"
                    aria-hidden="true"
                  />
                ) : null}
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                {option.hint}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
