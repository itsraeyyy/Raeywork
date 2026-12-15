"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  Check,
  Copy,
  DownloadSimple,
  FileArchive,
  FilePng,
  FileSvg,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const SVG_SOURCE = `<svg width="512" height="512" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="1" y="1" width="26" height="26" rx="2" stroke="#141413" stroke-width="1.25" />
  <path d="M7.5 20V8H12.2C14.1 8 15.2 9.05 15.2 10.75C15.2 12.45 14.1 13.5 12.2 13.5H7.5M11.8 13.5L15.4 20" stroke="#141413" stroke-width="1.35" stroke-linecap="square" stroke-linejoin="miter" />
  <path d="M16.5 8H21.5M19 8V20" stroke="#141413" stroke-width="1.35" stroke-linecap="square" />
  <circle cx="21.5" cy="19.5" r="1.25" fill="#0F766E" />
</svg>`;

export function LogoContextMenu({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [menuPos, setMenuPos] = React.useState<{ x: number; y: number } | null>(
    null
  );
  const [copied, setCopied] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  const close = React.useCallback(() => setMenuPos(null), []);

  React.useEffect(() => {
    if (!menuPos) return;

    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        close();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onScroll = () => close();

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll);
    };
  }, [menuPos, close]);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    const menuWidth = 224;
    const menuHeight = 200;
    const x = Math.min(e.clientX, window.innerWidth - menuWidth - 12);
    const y = Math.min(e.clientY, window.innerHeight - menuHeight - 12);
    setMenuPos({ x: Math.max(12, x), y: Math.max(12, y) });
  };

  const handleCopySvg = async () => {
    try {
      await navigator.clipboard.writeText(SVG_SOURCE);
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
        close();
      }, 900);
    } catch {
      close();
    }
  };

  return (
    <>
      <span
        onContextMenu={handleContextMenu}
        title="Right-click for logo & brand kit"
        className={cn("inline-flex items-center", className)}
      >
        {children}
      </span>

      {menuPos &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label="Logo and brand assets"
            style={{ left: menuPos.x, top: menuPos.y }}
            className="fixed z-50 w-56 rounded-md border border-border bg-surface-elevated p-1.5 shadow-lg animate-in fade-in-0 zoom-in-95 duration-150"
          >
            <div className="px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
              Brand Assets
            </div>

            <button
              type="button"
              role="menuitem"
              onClick={handleCopySvg}
              className="flex w-full items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-left text-xs text-foreground transition-colors hover:bg-surface active:scale-[0.98]"
            >
              <span className="inline-flex items-center gap-2">
                {copied ? (
                  <Check className="size-3.5 text-accent" weight="bold" aria-hidden="true" />
                ) : (
                  <Copy className="size-3.5 text-muted-foreground" aria-hidden="true" />
                )}
                <span>{copied ? "Copied SVG" : "Copy SVG"}</span>
              </span>
            </button>

            <a
              role="menuitem"
              href="/brand/raey-logo-light.svg"
              download="raey-logo.svg"
              onClick={close}
              className="flex w-full items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-xs text-foreground transition-colors hover:bg-surface"
            >
              <span className="inline-flex items-center gap-2">
                <FileSvg className="size-3.5 text-muted-foreground" aria-hidden="true" />
                <span>Download SVG</span>
              </span>
              <DownloadSimple className="size-3 text-muted-foreground" aria-hidden="true" />
            </a>

            <a
              role="menuitem"
              href="/brand/raey-logo-square-dark-512.png"
              download="raey-logo-512.png"
              onClick={close}
              className="flex w-full items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-xs text-foreground transition-colors hover:bg-surface"
            >
              <span className="inline-flex items-center gap-2">
                <FilePng className="size-3.5 text-muted-foreground" aria-hidden="true" />
                <span>Download PNG (512px)</span>
              </span>
              <DownloadSimple className="size-3 text-muted-foreground" aria-hidden="true" />
            </a>

            <div className="my-1 border-t border-border" />

            <a
              role="menuitem"
              href="/brand/raey-brand-kit.zip"
              download="raey-brand-kit.zip"
              onClick={close}
              className="flex w-full items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-xs font-medium text-accent transition-colors hover:bg-accent-muted"
            >
              <span className="inline-flex items-center gap-2">
                <FileArchive className="size-3.5" weight="duotone" aria-hidden="true" />
                <span>Brand Kit (.zip)</span>
              </span>
              <DownloadSimple className="size-3" aria-hidden="true" />
            </a>
          </div>,
          document.body
        )}
    </>
  );
}
