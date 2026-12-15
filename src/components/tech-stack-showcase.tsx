"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  SiDocker,
  SiGit,
  SiGo,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRedis,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
} from "@icons-pack/react-simple-icons";
import { cn } from "@/lib/utils";

type StackCategory = "all" | "frontend" | "backend" | "infra";

interface StackItem {
  name: string;
  role: string;
  category: Exclude<StackCategory, "all">;
  Icon: React.ComponentType<{ className?: string; size?: number }>;
}

const STACK_ITEMS: StackItem[] = [
  { name: "TypeScript", role: "Primary language", category: "frontend", Icon: SiTypescript },
  { name: "Next.js", role: "Full-stack React", category: "frontend", Icon: SiNextdotjs },
  { name: "React", role: "Web & Native UI", category: "frontend", Icon: SiReact },
  { name: "Tailwind CSS", role: "Design systems", category: "frontend", Icon: SiTailwindcss },
  { name: "Node.js", role: "APIs & workers", category: "backend", Icon: SiNodedotjs },
  { name: "Python", role: "AI & speech pipelines", category: "backend", Icon: SiPython },
  { name: "PostgreSQL", role: "Relational data", category: "backend", Icon: SiPostgresql },
  { name: "Redis", role: "Queues & realtime", category: "backend", Icon: SiRedis },
  { name: "Go", role: "Systems & infra", category: "infra", Icon: SiGo },
  { name: "Docker", role: "Containers", category: "infra", Icon: SiDocker },
  { name: "Vercel", role: "Edge deployment", category: "infra", Icon: SiVercel },
  { name: "Git", role: "Version control", category: "infra", Icon: SiGit },
];

const CATEGORIES: { id: StackCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend & AI" },
  { id: "infra", label: "Infrastructure" },
];

export function TechStackShowcase() {
  const [active, setActive] = React.useState<StackCategory>("all");

  const filtered =
    active === "all"
      ? STACK_ITEMS
      : STACK_ITEMS.filter((item) => item.category === active);

  return (
    <div className="space-y-6">
      {/* Category Tabs with Emil-style spring layoutId pill */}
      <div
        role="tablist"
        aria-label="Filter technology stack"
        className="inline-flex flex-wrap items-center gap-1 rounded-md border border-border bg-surface p-1"
      >
        {CATEGORIES.map((cat) => {
          const isSelected = active === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActive(cat.id)}
              className={cn(
                "relative rounded-sm px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isSelected
                  ? "text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {isSelected && (
                <motion.span
                  layoutId="stack-tab-pill"
                  transition={{ type: "spring", duration: 0.35, bounce: 0 }}
                  className="absolute inset-0 rounded-sm bg-primary"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Stack Grid with popLayout */}
      <motion.div
        layout
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {filtered.map((item) => {
            const BrandIcon = item.Icon;
            return (
              <motion.div
                key={item.name}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                className="group flex items-center gap-3.5 rounded-md border border-border bg-surface-elevated p-4 transition-colors duration-150 hover:border-border-strong"
              >
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-sm border border-border bg-surface text-foreground transition-transform duration-150 group-hover:scale-[1.04]">
                  <BrandIcon size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-foreground truncate">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-muted-foreground truncate">
                    {item.role}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
