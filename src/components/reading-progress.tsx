"use client";

import * as React from "react";

/**
 * Thin scroll-progress line for long-form articles, pinned under the sticky
 * site header. Decorative only; reading is never blocked by it.
 */
export function ReadingProgress({ targetId }: { targetId: string }) {
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = target.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const start = top - 80;
      const end = top + target.offsetHeight - window.innerHeight + 120;
      const raw = end <= start ? 1 : (window.scrollY - start) / (end - start);
      setProgress(Math.min(1, Math.max(0, raw)));
    };

    const requestUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, [targetId]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-16 z-30 h-[2px] print:hidden"
    >
      <div
        className="h-full origin-left bg-accent"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}
