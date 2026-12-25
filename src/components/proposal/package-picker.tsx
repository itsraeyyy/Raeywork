"use client";

import { ArrowRight, CheckCircle } from "@phosphor-icons/react";
import { MetricIcon } from "@/components/proposal/metric-icon";
import { cn } from "@/lib/utils";
import {
  PACKAGES,
  calculateProposal,
  formatEstimateCompact,
  formatInt,
  getRow,
  type GoalId,
  type MetricId,
  type PackageId,
} from "@/lib/ads-proposal";

const CARD_METRICS: readonly MetricId[] = [
  "views",
  "engagement",
  "followers",
  "calls",
];

interface PackagePickerProps {
  selectedId: PackageId;
  goal: GoalId;
  onSelect: (id: PackageId) => void;
}

export function PackagePicker({
  selectedId,
  goal,
  onSelect,
}: PackagePickerProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {PACKAGES.map((pkg) => {
        const selected = pkg.id === selectedId;
        const calc = calculateProposal({
          packageId: pkg.id,
          goal,
          clientName: "",
        });
        const savingsEtb = calc.savingsEtb;
        const savingsPct = calc.savingsPct;

        return (
          <button
            key={pkg.id}
            type="button"
            onClick={() => onSelect(pkg.id)}
            aria-pressed={selected}
            className={cn(
              "group flex h-full flex-col rounded-lg border bg-surface-elevated p-5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              selected
                ? "border-accent"
                : "border-border hover:border-border-strong"
            )}
          >
            <h3 className="text-base font-medium tracking-[-0.01em] text-foreground">
              {pkg.name}
            </h3>
            <p className="mt-1 text-[13px] text-muted-foreground">
              {pkg.tagline}
            </p>

            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="text-2xl font-semibold leading-none tracking-[-0.02em] text-foreground tabular-nums">
                {formatInt(pkg.priceEtb)}
              </span>
              <span className="text-xs text-muted-foreground">ETB</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs leading-snug">
              <span className="text-muted-foreground line-through decoration-muted-foreground/50 tabular-nums">
                {formatInt(pkg.standardPriceEtb)} ETB
              </span>
              <span className="text-muted-foreground" aria-hidden="true">
                ·
              </span>
              <span className="text-foreground/75 tabular-nums">
                Save {formatInt(savingsEtb)} ETB ({savingsPct}%)
              </span>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3.5 border-t border-border pt-4">
              {CARD_METRICS.map((metricId) => {
                const row = getRow(calc, metricId);
                return (
                  <div key={metricId} className="min-w-0">
                    <dt className="flex items-center gap-1.5 text-xs leading-none text-muted-foreground">
                      <MetricIcon
                        metric={metricId}
                        className="size-3.5 shrink-0 text-muted-foreground"
                      />
                      <span className="truncate">{row.metric.shortLabel}</span>
                    </dt>
                    <dd className="mt-1.5 text-[13px] font-medium leading-none text-foreground tabular-nums">
                      {formatEstimateCompact(row)}
                    </dd>
                  </div>
                );
              })}
            </dl>

            <div className="mt-auto pt-5">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 text-[13px]",
                  selected
                    ? "font-medium text-foreground"
                    : "text-muted-foreground group-hover:text-foreground"
                )}
              >
                {selected ? (
                  <>
                    <CheckCircle
                      className="size-4 text-accent"
                      weight="fill"
                      aria-hidden="true"
                    />
                    <span>Selected</span>
                  </>
                ) : (
                  <>
                    <span>Choose {pkg.name}</span>
                    <ArrowRight
                      className="size-3.5"
                      aria-hidden="true"
                    />
                  </>
                )}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
