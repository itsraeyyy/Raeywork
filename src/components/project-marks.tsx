"use client";

import React from "react";
import {
  CheckSquare,
  Compass,
  Code,
  Cpu,
  Eye,
  HandHeart,
  HardDrives,
  Layout,
  Lightning,
  ShieldCheck,
  SpinnerGap,
  Swatches,
  Waveform,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/**
 * Clean Phosphor duotone icon for each project or client engagement.
 * Replaces mock logos with a consistent, minimal icon system.
 */
export function ProjectIcon({
  slug,
  size = "md",
  className,
}: {
  slug: string;
  size?: "sm" | "md";
  className?: string;
}) {
  const iconClass = size === "sm" ? "size-3.5" : "size-4";
  const boxClass = cn(
    "inline-flex shrink-0 items-center justify-center rounded-sm border border-border bg-surface text-accent",
    size === "sm" ? "size-6" : "size-8",
    className
  );

  const renderIcon = () => {
    switch (slug) {
      case "andebet":
        return <Waveform className={iconClass} weight="duotone" aria-hidden="true" />;
      case "smoooth":
        return <Cpu className={iconClass} weight="duotone" aria-hidden="true" />;
      case "begositota":
        return <HandHeart className={iconClass} weight="duotone" aria-hidden="true" />;
      case "modify-plc":
        return <Lightning className={iconClass} weight="duotone" aria-hidden="true" />;
      case "icodis":
        return <ShieldCheck className={iconClass} weight="duotone" aria-hidden="true" />;
      case "govsync":
        return <CheckSquare className={iconClass} weight="duotone" aria-hidden="true" />;
      case "agentsight":
        return <Eye className={iconClass} weight="duotone" aria-hidden="true" />;
      default:
        return <SpinnerGap className={iconClass} weight="duotone" aria-hidden="true" />;
    }
  };

  return <span className={boxClass}>{renderIcon()}</span>;
}

export function CapabilityIcon({ index }: { index: number }) {
  const icons = [Layout, Code, Swatches, Waveform, HardDrives, Compass];
  const Icon = icons[index % icons.length];
  return (
    <span className="inline-flex size-10 items-center justify-center rounded-sm border border-border bg-surface text-accent">
      <Icon className="size-5" weight="duotone" aria-hidden="true" />
    </span>
  );
}
