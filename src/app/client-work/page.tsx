import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Lock } from "lucide-react";
import { CLIENT_ENGAGEMENTS } from "@/lib/client-work";
import {
  DesktopBrowserFrame,
  OverlappingDesktopMobile,
} from "@/components/screenshot-showcase";

export const metadata: Metadata = {
  title: "Client Work",
  description:
    "Confirmed client and organizational software engagements by Raey Tesfaye — Bego Sitota, Modify PLC, and ICODiS for Prosperity Party.",
};

export default function ClientWorkPage() {
  const [bego, modify, icodis] = CLIENT_ENGAGEMENTS;

  return (
    <div className="divide-y divide-border">
      {/* Header */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
          02 / Client &amp; Organizational Work
        </span>
        <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-[1.08] tracking-[-0.02em] text-foreground sm:text-6xl">
          Public platforms and internal operational software.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-[1.6] text-muted-foreground text-pretty">
          Real shipped work for organizations in Ethiopia—ranging from
          public-facing digital experiences (Bego Sitota, Modify PLC) to
          internal work-management infrastructure (ICODiS).
        </p>
      </section>

      {/* 01 — Bego Sitota: Overlapping Desktop + Mobile Composition */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-5 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
              <span className="text-accent">01</span>
              <span aria-hidden="true">/</span>
              <span>{bego.engagementType}</span>
            </div>
            <h2 className="font-serif text-3xl leading-[1.12] text-foreground sm:text-4xl">
              {bego.client}
            </h2>
            <p className="text-sm leading-[1.65] text-muted-foreground text-pretty">
              {bego.summary}
            </p>
            <div className="space-y-1.5 border-t border-border pt-4 text-xs text-muted-foreground">
              {bego.deliverables.map((d) => (
                <div key={d} className="flex items-start gap-2">
                  <span className="mt-1.5 size-1 rounded-full bg-accent shrink-0" aria-hidden="true" />
                  <span>{d}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={`/client-work/${bego.slug}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-primary px-4 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 active:scale-[0.96]"
              >
                <span>Read case study</span>
                <ArrowRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              </Link>
              <a
                href={bego.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-border bg-surface/60 px-3.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong"
              >
                <span>{bego.urlLabel}</span>
                <ArrowUpRight className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <OverlappingDesktopMobile
              desktopSrc={bego.screenshots.desktop}
              desktopAlt="Bego Sitota live desktop homepage at begositota.com"
              mobileSrc={bego.screenshots.mobile}
              mobileAlt="Bego Sitota mobile viewport at 390px"
              urlLabel={bego.urlLabel}
              href={bego.url}
            />
          </div>
        </div>
      </section>

      {/* 02 — Modify PLC: Full-Width Editorial Split */}
      <section className="bg-surface/40">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
                <span className="text-accent">02</span>
                <span aria-hidden="true">/</span>
                <span>{modify.engagementType}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{modify.year}</span>
              </div>
              <h2 className="font-serif text-3xl leading-[1.12] text-foreground sm:text-4xl">
                {modify.client}
              </h2>
              <p className="max-w-2xl text-sm leading-[1.65] text-muted-foreground text-pretty">
                {modify.summary}
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <Link
                href={`/client-work/${modify.slug}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-primary px-4 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 active:scale-[0.96]"
              >
                <span>Read case study</span>
                <ArrowRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              </Link>
              <a
                href={modify.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong"
              >
                <span>{modify.urlLabel}</span>
                <ArrowUpRight className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              <DesktopBrowserFrame
                src={modify.screenshots.desktop}
                alt="Modify PLC live desktop website at modifyplc.com"
                urlLabel={modify.urlLabel}
                href={modify.url}
                caption="Desktop 1440px — Hero & solar/electrical solutions positioning"
              />
            </div>
            <div className="lg:col-span-4 space-y-4">
              {modify.screenshots.section && (
                <DesktopBrowserFrame
                  src={modify.screenshots.section}
                  alt="Modify PLC inner services section"
                  urlLabel={`${modify.urlLabel} · Section`}
                  caption="Mid-page services & engineering capabilities"
                />
              )}
              <div className="rounded-sm border border-border bg-background p-4 space-y-2">
                <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                  Delivered Scope
                </div>
                <ul className="space-y-1 text-xs text-foreground">
                  {modify.deliverables.map((d) => (
                    <li key={d}>• {d}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03 — ICODiS: Enterprise / Internal Application Treatment */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
              <span className="text-accent">03</span>
              <span aria-hidden="true">/</span>
              <span>{icodis.engagementType}</span>
            </div>
            <h2 className="font-serif text-3xl leading-[1.12] text-foreground sm:text-4xl">
              {icodis.title}
            </h2>
            <p className="text-sm leading-[1.65] text-muted-foreground text-pretty">
              {icodis.summary}
            </p>
          </div>

          <div className="lg:col-span-5 rounded-md border border-border bg-surface/50 p-5 space-y-3">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-accent">
              <Lock className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Software Application vs. Marketing Site</span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {icodis.architectureNotes?.differenceFromMarketingSite}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={`/client-work/${icodis.slug}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-primary px-4 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 active:scale-[0.96]"
              >
                <span>Inspect system breakdown</span>
                <ArrowRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              </Link>
              <a
                href={icodis.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong"
              >
                <span>Public portal</span>
                <ArrowUpRight className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <DesktopBrowserFrame
              src={icodis.screenshots.desktop}
              alt="ICODiS public portal showing commission statistics and petition/tip entry points"
              urlLabel={icodis.urlLabel}
              href={icodis.url}
              caption="Public portal entry — Commission metrics (546,064 members · 448,342 union committees · 14 regions)"
            />
          </div>
          <div className="lg:col-span-5 space-y-4">
            {icodis.screenshots.section && (
              <DesktopBrowserFrame
                src={icodis.screenshots.section}
                alt="ICODiS institutional mission and commission pillars"
                urlLabel={`${icodis.urlLabel} · Structure`}
                caption="Institutional mandate & interactive commission pillars"
              />
            )}
            <div className="rounded-sm border border-dashed border-border bg-surface/30 p-4 font-mono text-[11px] leading-relaxed text-muted-foreground">
              {icodis.architectureNotes?.authNote}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
