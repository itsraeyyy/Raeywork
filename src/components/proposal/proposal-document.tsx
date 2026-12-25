"use client";

import * as React from "react";
import {
  ChartLineUp,
  Check,
  CheckCircle,
  Copy,
  EnvelopeSimple,
  FileDoc,
  FilePdf,
  FileText,
  GearSix,
  Lightning,
  LinkSimple,
  PencilSimple,
  PhoneCall,
  Target,
  TelegramLogo,
} from "@phosphor-icons/react";
import { Monogram } from "@/components/monogram";
import { MetricIcon } from "@/components/proposal/metric-icon";
import { PlatformMark } from "@/components/proposal/platform-mark";
import { downloadProposalDocx } from "@/lib/proposal-docx";
import { cn } from "@/lib/utils";
import {
  CONTACT,
  INCLUDED_ITEMS,
  NEXT_STEPS,
  PLATFORM_LABELS,
  buildApprovalMailto,
  buildPlanNarrative,
  buildShareUrl,
  formatBirrRange,
  formatEstimate,
  formatEstimateCompact,
  formatEtb,
  type IncludedItem,
  type ProposalCalc,
  type ProposalState,
} from "@/lib/ads-proposal";

interface ProposalDocumentProps {
  state: ProposalState;
  calc: ProposalCalc;
  summary: string;
  onClientNameChange: (name: string) => void;
}

function SectionLabel({ title }: { title: string }) {
  return (
    <h3 className="text-[13px] font-medium text-muted-foreground">{title}</h3>
  );
}

function SummaryCell({
  label,
  value,
  hint,
  emphasis,
  className,
}: {
  label: string;
  value: string;
  hint?: string;
  emphasis?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("px-5 py-4 sm:px-6", className)}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "mt-1.5 font-medium leading-none tracking-[-0.01em] tabular-nums",
          emphasis ? "text-base font-semibold text-foreground" : "text-[15px] text-foreground"
        )}
      >
        {value}
      </dd>
      {hint ? (
        <dd className="mt-1.5 text-xs leading-snug text-muted-foreground">
          {hint}
        </dd>
      ) : null}
    </div>
  );
}

function IncludedIcon({
  icon,
  className,
}: {
  icon: IncludedItem["icon"];
  className?: string;
}) {
  const Icon = {
    setup: GearSix,
    targeting: Target,
    creative: PencilSimple,
    tracking: ChartLineUp,
    management: Lightning,
    reporting: FileText,
  }[icon];
  return <Icon className={className} weight="duotone" aria-hidden="true" />;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy path below.
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "0";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

export function ProposalDocument({
  state,
  calc,
  summary,
  onClientNameChange,
}: ProposalDocumentProps) {
  const [copyState, setCopyState] = React.useState<"idle" | "copied" | "error">(
    "idle"
  );
  const [linkState, setLinkState] = React.useState<"idle" | "copied" | "error">(
    "idle"
  );
  const [docxState, setDocxState] = React.useState<
    "idle" | "working" | "error"
  >("idle");
  const copyTimer = React.useRef<number | null>(null);
  const linkTimer = React.useRef<number | null>(null);
  const docxTimer = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
      if (linkTimer.current !== null) window.clearTimeout(linkTimer.current);
      if (docxTimer.current !== null) window.clearTimeout(docxTimer.current);
    };
  }, []);

  const handleCopyProposal = async () => {
    const ok = await copyToClipboard(summary);
    setCopyState(ok ? "copied" : "error");
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopyState("idle"), 2200);
  };

  const handleCopyLink = async () => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : CONTACT.site;
    const ok = await copyToClipboard(buildShareUrl(state, origin));
    setLinkState(ok ? "copied" : "error");
    if (linkTimer.current !== null) window.clearTimeout(linkTimer.current);
    linkTimer.current = window.setTimeout(() => setLinkState("idle"), 2200);
  };

  const handleDownloadDocx = async () => {
    if (docxState === "working") return;
    setDocxState("working");
    try {
      await downloadProposalDocx(state, calc);
      setDocxState("idle");
    } catch (error) {
      console.error("DOCX export failed", error);
      setDocxState("error");
      if (docxTimer.current !== null) window.clearTimeout(docxTimer.current);
      docxTimer.current = window.setTimeout(() => setDocxState("idle"), 2400);
    }
  };

  const pkg = calc.pkg;
  const primary = calc.primaryRow;
  const primaryPlatform = PLATFORM_LABELS[primary.metric.platform];
  const planNarrative = buildPlanNarrative(state, calc);
  const approvalMailto = buildApprovalMailto(state, calc, summary);

  const copyLabel =
    copyState === "copied"
      ? "Copied"
      : copyState === "error"
        ? "Copy failed"
        : "Copy proposal";
  const linkLabel =
    linkState === "copied"
      ? "Link copied"
      : linkState === "error"
        ? "Copy failed"
        : "Copy link";
  const docxLabel =
    docxState === "working"
      ? "Preparing…"
      : docxState === "error"
        ? "Export failed"
        : "Download DOCX";

  return (
    <article
      id="proposal"
      className="proposal-document scroll-mt-24 overflow-hidden rounded-lg border border-border bg-surface-elevated shadow-[0_1px_2px_rgba(0,0,0,0.03),0_16px_40px_-32px_rgba(0,0,0,0.18)] print:overflow-visible print:rounded-none print:border-0 print:bg-white print:shadow-none"
      aria-labelledby="proposal-heading"
    >
      {/* Document header */}
      <header className="px-5 pb-6 pt-7 sm:px-8 sm:pb-7 sm:pt-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
          <div className="min-w-0 flex-1">
            <h2
              id="proposal-heading"
              className="text-2xl font-semibold leading-[1.15] tracking-[-0.02em] text-foreground sm:text-[28px]"
            >
              {pkg.name} campaign
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <PlatformMark
                  platform="tiktok"
                  className="size-3.5 text-foreground"
                />
                TikTok
              </span>
              <span className="text-muted-foreground/60" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1">
                <PlatformMark
                  platform="meta"
                  className="size-3.5 text-foreground"
                />
                Facebook + Instagram
              </span>
            </div>

            <div className="mt-5 max-w-sm">
              <label
                htmlFor="client-name"
                className="block text-xs text-muted-foreground print:hidden"
              >
                Prepared for
              </label>
              <input
                id="client-name"
                type="text"
                value={state.clientName}
                onChange={(event) => onClientNameChange(event.target.value)}
                placeholder="Client or brand name"
                maxLength={60}
                autoComplete="off"
                className="mt-1 w-full border-b border-dashed border-border bg-transparent pb-1 text-base font-medium text-foreground outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-accent print:hidden"
              />
              {state.clientName.trim() ? (
                <p className="hidden text-base font-medium text-foreground print:block">
                  <span className="block text-xs font-normal text-muted-foreground">
                    Prepared for
                  </span>
                  {state.clientName.trim()}
                </p>
              ) : null}
            </div>
          </div>

          <div className="shrink-0 text-left sm:text-right">
            <div className="flex items-center gap-2.5 sm:justify-end">
              <Monogram size={24} emphasis />
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-foreground">
                Raey Tesfaye
              </span>
            </div>
            <div className="mt-1.5 text-[13px] text-muted-foreground">
              raey.work
            </div>
            <div className="mt-0.5 text-[13px] text-muted-foreground">
              Addis Ababa, Ethiopia
            </div>
          </div>
        </div>
      </header>

      {/* Summary strip */}
      <dl className="grid grid-cols-2 border-y border-border sm:grid-cols-4 print:break-inside-avoid">
        <SummaryCell
          label="Package"
          value={pkg.name}
          hint="TikTok + Meta"
          className="border-b border-r border-border sm:border-b-0"
        />
        <SummaryCell
          label="Focus"
          value={calc.goalOption.label}
          hint={calc.goalOption.hint}
          className="border-b border-border sm:border-b-0 sm:border-r"
        />
        <SummaryCell
          label="You save"
          value={formatEtb(calc.savingsEtb)}
          hint={`${calc.savingsPct}% off standard`}
          className="border-r border-border"
        />
        <SummaryCell
          label="Total"
          value={formatEtb(calc.totalEtb)}
          hint="One-time · all-inclusive"
          emphasis
        />
      </dl>

      {/* The plan */}
      <section className="border-b border-border px-5 py-6 sm:px-8 sm:py-7">
        <SectionLabel title="The plan" />
        <p className="mt-3 max-w-2xl text-[15px] leading-[1.7] text-foreground/85 text-pretty">
          {planNarrative}
        </p>
      </section>

      {/* Projected results */}
      <section className="border-b border-border px-5 py-6 sm:px-8 sm:py-7">
        <SectionLabel title="What you can expect" />

        <div className="mt-4 rounded-md border border-border bg-surface/60 p-5 sm:p-6 print:break-inside-avoid">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
                <MetricIcon metric={primary.metric.id} className="size-4" />
                <span>Your focus · {calc.goalOption.label}</span>
              </div>
              <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="text-3xl font-semibold leading-none tracking-[-0.025em] text-foreground tabular-nums sm:text-4xl">
                  {formatEstimateCompact(primary)}
                </span>
                <span className="text-sm text-muted-foreground">
                  {primary.metric.unit}
                </span>
              </div>
              <p className="mt-3 max-w-md text-xs leading-relaxed text-muted-foreground">
                {primary.metric.description} — estimated from your{" "}
                {primaryPlatform.fullName} campaign.
              </p>
            </div>

            <div className="shrink-0 self-start rounded-sm border border-border bg-background/80 px-4 py-3 sm:self-auto">
              <div className="text-xs text-muted-foreground">
                Cost {primary.metric.costLabel}
              </div>
              <div className="mt-1 text-sm font-medium text-foreground tabular-nums sm:text-base">
                {formatBirrRange(primary.costLowEtb, primary.costHighEtb)} ETB
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                Estimated range
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <div className="hidden border-b border-border pb-2 text-xs text-muted-foreground sm:grid sm:grid-cols-12 sm:gap-x-4">
            <span className="sm:col-span-5">Result</span>
            <span className="sm:col-span-4 sm:text-right">
              Estimated results
            </span>
            <span className="sm:col-span-3 sm:text-right">
              Cost per result
            </span>
          </div>
          <div className="divide-y divide-border">
            {calc.rows.map((row) => (
              <div
                key={row.metric.id}
                className="grid grid-cols-2 gap-x-4 gap-y-2 py-4 sm:grid-cols-12 sm:items-center print:break-inside-avoid"
              >
                <div className="col-span-2 flex items-start gap-3 sm:col-span-5">
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-sm border",
                      row.isPrimary
                        ? "border-accent/30 bg-accent-muted text-accent"
                        : "border-border bg-surface text-muted-foreground"
                    )}
                  >
                    <MetricIcon metric={row.metric.id} className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span className="text-sm font-medium text-foreground">
                        {row.metric.label}
                      </span>
                      <PlatformMark
                        platform={row.metric.platform}
                        className="size-3 text-muted-foreground"
                      />
                      {row.isPrimary ? (
                        <span className="rounded-full bg-accent-muted px-1.5 py-0.5 text-[11px] font-medium text-accent">
                          Your focus
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-0.5 text-xs leading-snug text-muted-foreground">
                      {row.metric.description}
                    </div>
                  </div>
                </div>

                <div className="col-span-2 pl-11 sm:col-span-4 sm:pl-0 sm:text-right">
                  <div className="text-sm font-medium text-foreground tabular-nums">
                    {formatEstimate(row)}{" "}
                    <span className="text-xs font-normal text-muted-foreground">
                      {row.metric.unit}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-muted-foreground tabular-nums sm:hidden">
                    {formatBirrRange(row.costLowEtb, row.costHighEtb)} ETB{" "}
                    {row.metric.costLabel}
                  </div>
                </div>

                <div className="hidden text-right sm:col-span-3 sm:block">
                  <div className="text-sm font-medium text-foreground tabular-nums">
                    {formatBirrRange(row.costLowEtb, row.costHighEtb)} ETB
                  </div>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    {row.metric.costLabel}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 space-y-1.5 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
          <p>
            Estimates are based on current campaign benchmarks and are
            projections, not guarantees. Actual results depend on your creative,
            audience and competition.
          </p>
          <p>
            Link clicks aren&apos;t included in these estimates — ask for a
            custom number.
          </p>
        </div>
      </section>

      {/* What's included */}
      <section className="border-b border-border px-5 py-6 sm:px-8 sm:py-7">
        <SectionLabel title="What's included" />

        <ul className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {INCLUDED_ITEMS.map((item) => (
            <li
              key={item.title}
              className="flex items-start gap-3 print:break-inside-avoid"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-sm border border-border bg-surface text-muted-foreground">
                <IncludedIcon icon={item.icon} className="size-4" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-medium text-foreground">
                  {item.title}
                </div>
                <div className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
                  {item.detail}
                </div>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-5 rounded-md border border-border bg-surface/50 px-4 py-3 text-[13px] leading-relaxed text-muted-foreground">
          You bring the photos and videos — I handle everything else. Raw
          assets and account access are all I need from you.
        </p>
      </section>

      {/* Investment */}
      <section className="border-b border-border px-5 py-6 sm:px-8 sm:py-7">
        <SectionLabel title="Investment" />

        <div className="mt-4 rounded-md border border-border bg-surface/60 p-4 sm:p-5 print:break-inside-avoid">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-sm font-medium text-foreground">
                {pkg.name} package
              </div>
              <div className="mt-0.5 text-xs leading-snug text-muted-foreground">
                TikTok, Facebook &amp; Instagram · fully managed
              </div>
            </div>
            <div className="shrink-0 text-sm font-medium text-foreground tabular-nums">
              {formatEtb(pkg.standardPriceEtb)}
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-between border-t border-dashed border-border pt-3.5 text-sm">
            <span className="text-muted-foreground">
              Package discount ({calc.savingsPct}% off)
            </span>
            <span className="font-medium text-foreground tabular-nums">
              − {formatEtb(calc.savingsEtb)}
            </span>
          </div>

          <div className="mt-3.5 flex items-center justify-between border-t border-border pt-3.5">
            <span className="text-sm font-medium text-foreground">Total</span>
            <span className="text-xl font-semibold tracking-[-0.015em] text-foreground tabular-nums">
              {formatEtb(calc.totalEtb)}
            </span>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle
              className="size-3.5 text-accent"
              weight="fill"
              aria-hidden="true"
            />
            One-time payment
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle
              className="size-3.5 text-accent"
              weight="fill"
              aria-hidden="true"
            />
            No hidden fees
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle
              className="size-3.5 text-accent"
              weight="fill"
              aria-hidden="true"
            />
            Everything above included
          </span>
        </div>
      </section>

      {/* Next steps */}
      <section className="border-b border-border px-5 py-6 sm:px-8 sm:py-7">
        <SectionLabel title="Next steps" />

        <ol className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {NEXT_STEPS.map((step, index) => (
            <li
              key={step.title}
              className="flex items-start gap-3 print:break-inside-avoid"
            >
              <span className="mt-0.5 font-mono text-xs text-muted-foreground tabular-nums">
                0{index + 1}
              </span>
              <div className="min-w-0">
                <div className="text-sm font-medium text-foreground">
                  {step.title}
                </div>
                <div className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
                  {step.detail}
                </div>
              </div>
            </li>
          ))}
        </ol>

        <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
          Projected results are estimates, not guarantees. Package price is
          one-time and all-inclusive. Link clicks and creative production are
          quoted separately if needed.
        </p>
      </section>

      {/* Actions */}
      <div className="px-5 py-6 sm:px-8 print:hidden">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <a
            href={approvalMailto}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-sm bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity duration-150 hover:opacity-90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <EnvelopeSimple
              className="size-4"
              weight="bold"
              aria-hidden="true"
            />
            <span>Approve by email</span>
          </a>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-sm border border-border bg-surface-elevated px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:border-border-strong hover:bg-surface active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <FilePdf
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <span>Download PDF</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadDocx}
            disabled={docxState === "working"}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-sm border border-border bg-surface-elevated px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:border-border-strong hover:bg-surface active:scale-[0.98] disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <FileDoc
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <span>{docxLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyProposal}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-sm border border-border bg-surface-elevated px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:border-border-strong hover:bg-surface active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {copyState === "copied" ? (
              <Check
                className="size-4 text-accent"
                weight="bold"
                aria-hidden="true"
              />
            ) : (
              <Copy
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
            )}
            <span>{copyLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-sm px-2 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:ml-auto"
          >
            {linkState === "copied" ? (
              <Check className="size-3.5 text-accent" weight="bold" aria-hidden="true" />
            ) : (
              <LinkSimple className="size-3.5" aria-hidden="true" />
            )}
            <span>{linkLabel}</span>
          </button>
        </div>
      </div>

      {/* Contact footer */}
      <footer className="grid gap-3 border-t border-border bg-surface/40 px-5 py-5 sm:grid-cols-3 sm:px-8 print:break-inside-avoid print:bg-transparent">
        <a
          href={`mailto:${CONTACT.email}`}
          className="inline-flex items-center gap-2 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <EnvelopeSimple
            className="size-3.5 shrink-0"
            weight="duotone"
            aria-hidden="true"
          />
          <span>{CONTACT.email}</span>
        </a>
        <a
          href={CONTACT.telegram}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <TelegramLogo
            className="size-3.5 shrink-0"
            weight="duotone"
            aria-hidden="true"
          />
          <span>Telegram {CONTACT.telegramHandle}</span>
        </a>
        <a
          href={`tel:${CONTACT.phone}`}
          className="inline-flex items-center gap-2 text-[13px] text-muted-foreground transition-colors hover:text-foreground tabular-nums"
        >
          <PhoneCall
            className="size-3.5 shrink-0"
            weight="duotone"
            aria-hidden="true"
          />
          <span>{CONTACT.phoneDisplay}</span>
        </a>
      </footer>
    </article>
  );
}
