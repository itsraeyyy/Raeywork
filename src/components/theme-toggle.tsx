"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-sm border border-border bg-surface/60 text-muted-foreground transition-colors duration-150 ease-out hover:border-border-strong hover:text-foreground active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className
      )}
    >
      {mounted ? (
        isDark ? (
          <Sun className="size-3.5" weight="duotone" aria-hidden="true" />
        ) : (
          <Moon className="size-3.5" weight="duotone" aria-hidden="true" />
        )
      ) : (
        <span className="size-3.5" aria-hidden="true" />
      )}
    </button>
  );
}
