import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Lock } from "lucide-react";
import {
  CLIENT_ENGAGEMENTS,
  getClientEngagementBySlug,
} from "@/lib/client-work";
import {
  DesktopBrowserFrame,
  OverlappingDesktopMobile,
  ScrollablePreviewFrame,
} from "@/components/screenshot-showcase";

export function generateStaticParams() {
  return CLIENT_ENGAGEMENTS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const engagement = getClientEngagementBySlug(slug);
  if (!engagement) return { title: "Engagement Not Found" };

  return {
    title: engagement.title,
    description: engagement.summary,
  };
}

export default async function ClientEngagementPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const engagement = getClientEngagementBySlug(slug);
  if (!engagement) notFound();

  return (
    <article className="divide-y divide-border">
      {/* Header */}
      <header className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <Link
          href="/client-work"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Back to client work</span>
        </Link>

        <div className="flex flex-wrap items-center gap-3 mb-4 font-mono text-xs text-muted-foreground">
          <span className="text-accent uppercase tracking-[0.06em]">
            {engagement.engagementType}
          </span>
          <span aria-hidden="true">·</span>
          <span>{engagement.industry}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{engagement.year}</span>
        </div>

        <h1 className="font-serif text-4xl leading-[1.08] tracking-[-0.02em] text-foreground sm:text-5xl">
          {engagement.title}
        </h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground text-pretty">
          {engagement.summary}
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 border-y border-border py-5 sm:grid-cols-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
              Client
            </div>
            <div className="mt-1 text-sm font-medium text-foreground">
              {engagement.client}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
              Access Scope
            </div>
            <div className="mt-1 text-sm text-foreground">
              {engagement.confidentiality}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
              Live URL
            </div>
            <div className="mt-1">
              <a
                href={engagement.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
              >
                <span>{engagement.urlLabel}</span>
                <ArrowUpRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Centerpiece Visual Presentation */}
        <div className="mt-12">
          {engagement.presentationStyle === "overlapping" ? (
            <OverlappingDesktopMobile
              desktopSrc={engagement.screenshots.desktop}
              desktopAlt={`${engagement.client} desktop view`}
              mobileSrc={engagement.screenshots.mobile}
              mobileAlt={`${engagement.client} mobile view`}
              urlLabel={engagement.urlLabel}
              href={engagement.url}
            />
          ) : (
            <DesktopBrowserFrame
              src={engagement.screenshots.desktop}
              alt={`${engagement.client} desktop view`}
              urlLabel={engagement.urlLabel}
              href={engagement.url}
            />
          )}
        </div>
      </header>

      {/* Case Study Narrative */}
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-14">
        <section className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
              01 / Client Need
            </span>
            <p className="text-sm leading-[1.65] text-foreground text-pretty">
              {engagement.clientNeed}
            </p>
          </div>
          <div className="space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
              02 / Problem Solved
            </span>
            <p className="text-sm leading-[1.65] text-muted-foreground text-pretty">
              {engagement.problemSolved}
            </p>
          </div>
        </section>

        {/* ICODiS-specific Application Architecture Section */}
        {engagement.architectureNotes && (
          <section className="rounded-md border border-border bg-surface/40 p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
              <Lock className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Organizational Software Architecture</span>
            </div>
            <p className="text-sm leading-[1.65] text-foreground text-pretty max-w-3xl">
              {engagement.architectureNotes.differenceFromMarketingSite}
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {engagement.architectureNotes.workflows.map((wf) => (
                <div
                  key={wf.name}
                  className="rounded-sm border border-border bg-background p-4 space-y-1.5"
                >
                  <div className="text-sm font-medium text-foreground">
                    {wf.name}
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {wf.detail}
                  </p>
                </div>
              ))}
            </div>
            <p className="rounded-sm border border-dashed border-border bg-background/80 p-3.5 font-mono text-[11px] text-muted-foreground">
              {engagement.architectureNotes.authNote}
            </p>
          </section>
        )}

        {/* Design vs Engineering Split */}
        <section className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
              03 / Design Work
            </span>
            <ul className="space-y-2.5 text-sm leading-[1.6] text-muted-foreground">
              {engagement.designWork.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 size-1 rounded-full bg-accent shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
              04 / Engineering Work
            </span>
            <ul className="space-y-2.5 text-sm leading-[1.6] text-muted-foreground">
              {engagement.engineeringWork.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 size-1 rounded-full bg-foreground shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Scrollable Full-Page & Mobile Inspection */}
        <section className="space-y-6">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
            05 / Full-Page &amp; Responsive Inspection
          </span>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              <ScrollablePreviewFrame
                src={engagement.screenshots.full}
                alt={`Full-page desktop capture of ${engagement.urlLabel}`}
                urlLabel={engagement.urlLabel}
                caption="Scroll inside frame to inspect the complete live page"
              />
            </div>
            <div className="lg:col-span-4 space-y-4">
              <div className="overflow-hidden rounded-md border border-border bg-surface-elevated">
                <div className="border-b border-border bg-surface/80 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
                  Mobile Viewport · 390px
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={engagement.screenshots.mobile}
                  alt={`${engagement.client} mobile view`}
                  className="w-full h-auto block outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Deliverables & Outcomes */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-sm border border-border bg-surface/40 p-5 space-y-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-foreground">
              Final Deliverables
            </span>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              {engagement.deliverables.map((del) => (
                <li key={del}>• {del}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-sm border border-border bg-surface/40 p-5 space-y-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-accent">
              Outcomes &amp; Verification
            </span>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              {engagement.outcomes.map((out) => (
                <li key={out}>• {out}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </article>
  );
}
