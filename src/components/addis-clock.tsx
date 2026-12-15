"use client";

import * as React from "react";

function formatAddisTime(): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Addis_Ababa",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "GMT+3";
  }
}

export function AddisClock() {
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [time, setTime] = React.useState<string>("");

  React.useEffect(() => {
    const id = window.setInterval(() => {
      setTime(formatAddisTime());
    }, 15_000);
    return () => window.clearInterval(id);
  }, []);

  const displayTime = mounted ? time || formatAddisTime() : "GMT+3";

  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-muted-foreground tabular-nums">
      <span
        className="size-1.5 rounded-full bg-accent shrink-0"
        aria-hidden="true"
      />
      <span>Addis Ababa</span>
      <span className="text-border-strong" aria-hidden="true">
        /
      </span>
      <time aria-label="Current time in Addis Ababa">
        {displayTime === "GMT+3" ? "GMT+3" : `${displayTime} EAT`}
      </time>
    </span>
  );
}
