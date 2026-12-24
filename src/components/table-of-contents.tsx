"use client";

import * as React from "react";
import { ChevronDown, List } from "lucide-react";
import type { TocHeading } from "@/lib/cms";
import { cn } from "@/lib/utils";

interface OutlineNode {
  heading: TocHeading;
  children: OutlineNode[];
}

function buildOutline(headings: TocHeading[]): OutlineNode[] {
  const roots: OutlineNode[] = [];
  const stack: OutlineNode[] = [];

  for (const heading of headings) {
    const node: OutlineNode = { heading, children: [] };
    while (stack.length > 0 && stack[stack.length - 1].heading.level >= heading.level) {
      stack.pop();
    }
    if (stack.length > 0) {
      stack[stack.length - 1].children.push(node);
    } else {
      roots.push(node);
    }
    stack.push(node);
  }

  return roots;
}

function mapHeadingsToRoot(nodes: OutlineNode[]): Map<string, string> {
  const map = new Map<string, string>();
  const walk = (items: OutlineNode[], rootId: string) => {
    for (const item of items) {
      map.set(item.heading.id, rootId);
      walk(item.children, rootId);
    }
  };
  for (const root of nodes) {
    map.set(root.heading.id, root.heading.id);
    walk(root.children, root.heading.id);
  }
  return map;
}

function useActiveHeading(headings: TocHeading[]) {
  const [activeId, setActiveId] = React.useState<string | null>(headings[0]?.id ?? null);

  React.useEffect(() => {
    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => element !== null);
    if (elements.length === 0) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const offset = 128;
      let current = elements[0].id;

      for (const element of elements) {
        if (element.getBoundingClientRect().top <= offset) current = element.id;
        else break;
      }

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 8;
      if (nearBottom) current = elements[elements.length - 1].id;

      setActiveId((previous) => (previous === current ? previous : current));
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
  }, [headings]);

  return [activeId, setActiveId] as const;
}

function TocLink({
  heading,
  depth,
  active,
  current,
  onNavigate,
}: {
  heading: TocHeading;
  depth: number;
  active: boolean;
  current?: boolean;
  onNavigate: (id: string) => void;
}) {
  return (
    <a
      href={`#${heading.id}`}
      data-toc-link={heading.id}
      aria-current={active ? "location" : undefined}
      onClick={() => onNavigate(heading.id)}
      className={cn(
        "-ml-px block border-l-2 py-1.5 pr-2 text-pretty leading-[1.45] transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        depth === 0 ? "pl-3 text-[13px]" : depth === 1 ? "pl-3 text-[12px]" : "pl-3 text-[11.5px]",
        active
          ? "border-accent font-medium text-foreground"
          : current
            ? "border-transparent text-foreground/85 hover:text-foreground"
            : "border-transparent text-muted-foreground hover:border-border-strong hover:text-foreground",
      )}
    >
      {heading.text}
    </a>
  );
}

function OutlineTree({
  nodes,
  activeId,
  onNavigate,
  depth,
}: {
  nodes: OutlineNode[];
  activeId: string | null;
  onNavigate: (id: string) => void;
  depth: number;
}) {
  return (
    <ul className={cn(depth === 0 ? "border-l border-border" : "border-l border-border/60")}>
      {nodes.map((node) => (
        <li key={node.heading.id}>
          <TocLink
            heading={node.heading}
            depth={depth}
            active={activeId === node.heading.id}
            onNavigate={onNavigate}
          />
          {node.children.length > 0 && (
            <div className="ml-3">
              <OutlineTree
                nodes={node.children}
                activeId={activeId}
                onNavigate={onNavigate}
                depth={depth + 1}
              />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export function TableOfContents({
  headings,
  variant,
}: {
  headings: TocHeading[];
  variant: "sidebar" | "inline";
}) {
  const roots = React.useMemo(() => buildOutline(headings), [headings]);
  const rootByHeading = React.useMemo(() => mapHeadingsToRoot(roots), [roots]);
  const [activeId, setActiveId] = useActiveHeading(headings);
  const sidebarNavRef = React.useRef<HTMLDivElement>(null);

  const activeRootId =
    (activeId ? rootByHeading.get(activeId) : undefined) ?? roots[0]?.heading.id;

  React.useEffect(() => {
    if (variant !== "sidebar" || !activeId) return;
    const container = sidebarNavRef.current;
    if (!container) return;
    const link = container.querySelector<HTMLElement>(
      `[data-toc-link="${CSS.escape(activeId)}"]`,
    );
    if (!link) return;

    const containerRect = container.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const padding = 12;
    if (linkRect.top < containerRect.top + padding) {
      container.scrollTop -= containerRect.top + padding - linkRect.top;
    } else if (linkRect.bottom > containerRect.bottom - padding) {
      container.scrollTop += linkRect.bottom - containerRect.bottom + padding;
    }
  }, [activeId, variant]);

  if (variant === "inline") {
    return (
      <details className="group mt-8 max-w-[68ch] rounded-xl border border-border bg-surface/40 open:bg-surface/60 xl:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-3 transition-colors duration-150 hover:bg-surface/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            <List className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            Contents
          </span>
          <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
            <span className="tabular-nums">{headings.length} sections</span>
            <ChevronDown
              className="size-3.5 transition-transform duration-200 ease-out group-open:rotate-180"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </span>
        </summary>
        <nav
          aria-label="Table of contents"
          className="no-scrollbar max-h-[min(22rem,55vh)] overflow-y-auto overscroll-contain border-t border-border px-4 py-3"
        >
          <OutlineTree
            nodes={roots}
            activeId={activeId}
            onNavigate={setActiveId}
            depth={0}
          />
        </nav>
      </details>
    );
  }

  return (
    <aside aria-label="Article contents" className="hidden xl:block">
      <div className="sticky top-24">
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          On this page
        </p>
        <div
          ref={sidebarNavRef}
          className="no-scrollbar mt-4 max-h-[calc(100vh-9rem)] overflow-y-auto overscroll-contain pr-2"
        >
          <nav aria-label="Table of contents">
            <ul className="border-l border-border">
              {roots.map((root) => {
                const isActiveRoot = root.heading.id === activeRootId;
                return (
                  <li key={root.heading.id}>
                    <TocLink
                      heading={root.heading}
                      depth={0}
                      active={activeId === root.heading.id}
                      current={isActiveRoot}
                      onNavigate={setActiveId}
                    />
                    {isActiveRoot && root.children.length > 0 && (
                      <div className="ml-3">
                        <OutlineTree
                          nodes={root.children}
                          activeId={activeId}
                          onNavigate={setActiveId}
                          depth={1}
                        />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>
    </aside>
  );
}
