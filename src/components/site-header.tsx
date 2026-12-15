"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { List, X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { Monogram } from "@/components/monogram";
import { ThemeToggle } from "@/components/theme-toggle";
import { AddisClock } from "@/components/addis-clock";

const NAV_ITEMS = [
  { label: "Projects", href: "/projects" },
  { label: "Client Work", href: "/client-work" },
  { label: "Writing", href: "/writing" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-5 min-w-0">
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring rounded-sm"
            aria-label="Raey Tesfaye — Home"
          >
            <Monogram
              size={24}
              className="text-foreground transition-transform duration-150 ease-out group-hover:scale-[1.03]"
            />
            <span className="font-mono text-xs font-medium uppercase tracking-[0.12em]">
              Raey<span className="text-muted-foreground">.work</span>
            </span>
          </Link>

          <div className="hidden lg:block h-4 w-px bg-border" aria-hidden="true" />
          <div className="hidden lg:block">
            <AddisClock />
          </div>
        </div>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href ||
              pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ease-out rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute inset-x-3 -bottom-[1px] h-[1.5px] bg-accent"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
          <div className="ml-2 pl-2 border-l border-border">
            <ThemeToggle />
          </div>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex size-8 items-center justify-center rounded-sm border border-border bg-surface/60 text-foreground transition-colors duration-150 ease-out active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {mobileOpen ? (
              <X className="size-4" weight="bold" aria-hidden="true" />
            ) : (
              <List className="size-4" weight="bold" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-border bg-background px-4 py-5 md:hidden overscroll-contain"
        >
          <div className="mb-4 pb-3 border-b border-border">
            <AddisClock />
          </div>
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              aria-current={pathname === "/" ? "page" : undefined}
              className={cn(
                "flex items-center justify-between rounded-sm px-2 py-2.5 text-sm font-medium transition-colors",
                pathname === "/"
                  ? "bg-surface text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>Home</span>
              <span className="font-mono text-[11px] text-muted-foreground">00</span>
            </Link>
            {NAV_ITEMS.map((item, idx) => {
              const isActive =
                pathname === item.href ||
                pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between rounded-sm px-2 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-surface text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    0{idx + 1}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
