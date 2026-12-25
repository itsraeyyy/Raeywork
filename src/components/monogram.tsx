import React from "react";
import { cn } from "@/lib/utils";

interface MonogramProps {
  className?: string;
  size?: number;
  /** Slightly heavier strokes so the mark stays legible at small sizes. */
  emphasis?: boolean;
}

/**
 * Geometric RT monogram — architectural hairline mark representing Raey Tesfaye.
 */
export function Monogram({
  className,
  size = 24,
  emphasis = false,
}: MonogramProps) {
  const frameWidth = emphasis ? 1.6 : 1.25;
  const glyphWidth = emphasis ? 1.75 : 1.35;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="26"
        height="26"
        rx="2"
        stroke="currentColor"
        strokeWidth={frameWidth}
      />
      {/* R stem + bowl + leg */}
      <path
        d="M7.5 20V8H12.2C14.1 8 15.2 9.05 15.2 10.75C15.2 12.45 14.1 13.5 12.2 13.5H7.5M11.8 13.5L15.4 20"
        stroke="currentColor"
        strokeWidth={glyphWidth}
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* T crossbar + stem */}
      <path
        d="M16.5 8H21.5M19 8V20"
        stroke="currentColor"
        strokeWidth={glyphWidth}
        strokeLinecap="square"
      />
      {/* Precision accent node */}
      <circle cx="21.5" cy="19.5" r="1.25" fill="var(--accent)" />
    </svg>
  );
}
