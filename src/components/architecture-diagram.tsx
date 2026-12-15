import React from "react";
import type { ProjectItem } from "@/lib/projects";

export function ArchitectureDiagram({
  kind,
}: {
  kind: ProjectItem["architectureKind"];
}) {
  const nodesByKind: Record<
    ProjectItem["architectureKind"],
    { title: string; steps: { label: string; sub: string }[] }
  > = {
    andebet: {
      title: "Audio Intelligence Pipeline",
      steps: [
        { label: "Audio Ingest", sub: "GSM / Voice Notes" },
        { label: "Multilingual ASR", sub: "AM / OM / TI / EN" },
        { label: "Fidel Normalizer", sub: "Orthography Index" },
        { label: "Ask Andebet", sub: "Timestamped Q&A" },
      ],
    },
    smoooth: {
      title: "Agent-Native Control Plane",
      steps: [
        { label: "Human / Agent", sub: "Scoped Identity" },
        { label: "Agent Gateway", sub: "Policy & Auth" },
        { label: "Realtime Bus", sub: "Redis Pub/Sub" },
        { label: "Durable Ledger", sub: "Postgres Replay" },
      ],
    },
    icodis: {
      title: "Field Inspection Flow",
      steps: [
        { label: "Schema Engine", sub: "Checklist Rules" },
        { label: "Field Capture", sub: "Mobile / Offline" },
        { label: "Evidence Store", sub: "Media & Timestamps" },
        { label: "Audit Sign-Off", sub: "Compliance Log" },
      ],
    },
    govsync: {
      title: "Decision Accountability Loop",
      steps: [
        { label: "Session Brief", sub: "Carried-Over Items" },
        { label: "Live Capture", sub: "Resolutions" },
        { label: "Owner Graph", sub: "Deadlines & Depts" },
        { label: "Follow-Through", sub: "Status Digest" },
      ],
    },
    agentsight: {
      title: "Client Telemetry Pipeline",
      steps: [
        { label: "Agent Loop", sub: "Tool Invocations" },
        { label: "SDK Client", sub: "Non-Blocking Buffer" },
        { label: "Trace Stream", sub: "Latency & Errors" },
        { label: "Inspector", sub: "Session Replay" },
      ],
    },
    loading: {
      title: "Feedback State Machine",
      steps: [
        { label: "Idle", sub: "Static Trigger" },
        { label: "Pending", sub: "Threshold > 150ms" },
        { label: "Progress", sub: "Dot-Matrix / Bar" },
        { label: "Settled", sub: "Zero Layout Shift" },
      ],
    },
  };

  const diagram = nodesByKind[kind];

  return (
    <div className="rounded-md border border-border bg-surface/50 p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
          System Architecture — {diagram.title}
        </span>
        <span className="font-mono text-[10px] text-accent">SCHEMATIC</span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {diagram.steps.map((step, idx) => (
          <div
            key={step.label}
            className="relative rounded-sm border border-border bg-background p-4"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-mono text-[10px] text-accent tabular-nums">
                0{idx + 1}
              </span>
              {idx < diagram.steps.length - 1 && (
                <span
                  className="hidden lg:inline-block font-mono text-[11px] text-muted-foreground"
                  aria-hidden="true"
                >
                  →
                </span>
              )}
            </div>
            <div className="text-sm font-medium text-foreground">{step.label}</div>
            <div className="mt-1 font-mono text-[11px] text-muted-foreground">
              {step.sub}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
