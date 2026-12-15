import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PROJECTS, getProjectBySlug } from "@/lib/projects";
import { StageBadge } from "@/components/stage-badge";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import {
  DesktopBrowserFrame,
  OverlappingDesktopMobile,
  ScrollablePreviewFrame,
} from "@/components/screenshot-showcase";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };

  return {
    title: project.name,
    description: `${project.tagline} ${project.summary}`,
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const { caseStudy } = project;

  return (
    <article className="divide-y divide-border">
      {/* Header */}
      <header className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Back to projects</span>
        </Link>

        <div className="flex flex-wrap items-center gap-3 mb-4">
          <StageBadge stage={project.stage} />
          {project.statusLabel && (
            <span className="rounded-sm border border-border bg-surface px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-foreground">
              {project.statusLabel}
            </span>
          )}
          <span className="font-mono text-xs text-muted-foreground">
            {project.category}
          </span>
          <span className="text-border-strong" aria-hidden="true">·</span>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {project.year}
          </span>
        </div>

        <h1 className="font-serif text-4xl leading-[1.08] tracking-[-0.02em] text-foreground sm:text-6xl">
          {project.name}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground text-pretty">
          {project.tagline} {project.summary}
        </p>

        {project.slug === "andebet" && (
          <div className="mt-8 grid grid-cols-1 gap-4 rounded-md border border-border bg-surface/50 p-5 sm:grid-cols-3">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                Status
              </div>
              <div className="mt-1 text-sm font-medium text-accent">
                Live Commercial Product
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                Verified Traction
              </div>
              <div className="mt-1 text-sm font-medium text-foreground tabular-nums">
                1,000+ Users · Paying Customers
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                Languages
              </div>
              <div className="mt-1 text-sm font-medium text-foreground">
                Amharic, Afaan Oromo, Tigrinya, English
              </div>
            </div>
          </div>
        )}

        {project.slug === "smoooth" && (
          <div className="mt-8 rounded-md border border-dashed border-border-strong bg-surface/40 p-5 space-y-1.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-accent">
              Development Status · Work in Progress
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Smoooth is an active R&amp;D and engineering project under
              development—not yet a finished or commercially launched product.
              This case study documents the architectural thesis, early
              primitives, and ongoing systems exploration.
            </p>
          </div>
        )}

        {/* Metadata bar */}
        <div className="mt-10 grid grid-cols-1 gap-6 border-y border-border py-5 sm:grid-cols-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
              Role
            </div>
            <div className="mt-1 text-sm font-medium text-foreground">
              {project.role}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
              Stack
            </div>
            <div className="mt-1 text-sm text-foreground">
              {project.stack.join(", ")}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
              Links
            </div>
            <div className="mt-1 flex flex-wrap gap-3">
              {project.url && (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
                >
                  <span>Live product</span>
                  <ArrowUpRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                </a>
              )}
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-medium text-foreground hover:underline"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                </a>
              )}
              {!project.url && !project.github && (
                <span className="text-sm text-muted-foreground">Internal / Private</span>
              )}
            </div>
          </div>
        </div>

        {/* Live screenshots for Andebet (Website + Dashboard) */}
        {project.slug === "andebet" && project.screenshots && (
          <div className="mt-12 space-y-10">
            <OverlappingDesktopMobile
              desktopSrc={project.screenshots.desktop}
              desktopAlt="Andebet AI live desktop product at andebetai.com"
              mobileSrc={project.screenshots.mobile || project.screenshots.desktop}
              mobileAlt="Andebet AI mobile view"
              urlLabel="andebetai.com"
              href={project.url}
            />
            {project.screenshots.dashboard && (
              <DesktopBrowserFrame
                src={project.screenshots.dashboard}
                alt="Andebet AI Studio workspace dashboard"
                urlLabel="andebetai.com · Studio Dashboard"
                caption="Andebet Studio workspace — Transcribe, Translate, Summarize, Analyze, and Extract data"
              />
            )}
            {project.screenshots.section && (
              <DesktopBrowserFrame
                src={project.screenshots.section}
                alt="Andebet AI problem & Ethiopian language context section"
                urlLabel="andebetai.com · Product Context"
                caption="Why Ethiopian speech intelligence requires purpose-built orthography & acoustic handling"
              />
            )}
            {project.screenshots.full && (
              <ScrollablePreviewFrame
                src={project.screenshots.full}
                alt="Full-page capture of andebetai.com"
                urlLabel="andebetai.com"
                caption="Scroll inside frame to explore the full live Andebet AI product site"
              />
            )}
          </div>
        )}
        {/* Real WIP website screenshots for Smoooth */}
        {project.slug === "smoooth" && project.screenshots && (
          <div className="mt-10 space-y-8">
            <DesktopBrowserFrame
              src={project.screenshots.desktop}
              alt="Smoooth website prototype at smoooth.dev"
              urlLabel="smoooth.dev"
              href={project.url}
              caption="Smoooth — Work-in-progress web surface"
            />
            {project.screenshots.section && (
              <DesktopBrowserFrame
                src={project.screenshots.section}
                alt="Smoooth interface preview"
                urlLabel="smoooth.dev · Interface"
              />
            )}
          </div>
        )}
      </header>

      {/* Case Study Body */}
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-14">
        <section className="space-y-3 editorial-measure">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
            01 / Overview
          </span>
          <p className="text-base leading-[1.65] text-foreground text-pretty">
            {caseStudy.overview}
          </p>
        </section>

        <section className="space-y-3 editorial-measure">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
            02 / Context &amp; Problem
          </span>
          <p className="text-base leading-[1.65] text-muted-foreground text-pretty">
            {caseStudy.contextAndProblem}
          </p>
        </section>

        <section className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
              03 / Role &amp; Responsibilities
            </span>
            <ul className="space-y-2.5 text-sm leading-[1.6] text-muted-foreground">
              {caseStudy.roleAndResponsibilities.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 size-1 rounded-full bg-accent shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
              04 / Constraints &amp; Challenges
            </span>
            <ul className="space-y-2.5 text-sm leading-[1.6] text-muted-foreground">
              {caseStudy.constraintsAndChallenges.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 size-1 rounded-full bg-border-strong shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="space-y-3 editorial-measure">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
            05 / Product &amp; Design Decisions
          </span>
          <ul className="space-y-2.5 text-sm leading-[1.65] text-muted-foreground">
            {caseStudy.productAndDesignDecisions.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-2 size-1 rounded-full bg-accent shrink-0" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-6">
          <div className="space-y-3 editorial-measure">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
              06 / Engineering &amp; Architecture
            </span>
            <p className="text-sm leading-[1.65] text-muted-foreground text-pretty">
              {caseStudy.engineeringAndArchitecture.summary}
            </p>
          </div>

          <ArchitectureDiagram kind={project.architectureKind} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {caseStudy.engineeringAndArchitecture.components.map((comp) => (
              <div
                key={comp.name}
                className="rounded-sm border border-border bg-background p-4 space-y-1.5"
              >
                <div className="font-mono text-xs font-medium text-foreground">
                  {comp.name}
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {comp.responsibility}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3 editorial-measure">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
            07 / Execution
          </span>
          <ul className="space-y-2 text-sm leading-[1.6] text-muted-foreground">
            {caseStudy.execution.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-2 size-1 rounded-full bg-foreground shrink-0" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
            08 / Outcomes &amp; Verified Status
          </span>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-sm border border-border bg-surface/40 p-5 space-y-2">
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-foreground">
                Shipped
              </div>
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                {caseStudy.outcomes.shipped.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
            {caseStudy.outcomes.inProgress.length > 0 && (
              <div className="rounded-sm border border-border bg-surface/40 p-5 space-y-2">
                <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-accent">
                  In Progress
                </div>
                <ul className="space-y-1.5 text-sm text-muted-foreground">
                  {caseStudy.outcomes.inProgress.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          {caseStudy.outcomes.placeholders &&
            caseStudy.outcomes.placeholders.length > 0 && (
              <div className="rounded-sm border border-dashed border-border bg-surface/20 p-4 space-y-1 font-mono text-xs text-muted-foreground">
                {caseStudy.outcomes.placeholders.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            )}
        </section>

        <section className="space-y-3 editorial-measure">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
            09 / Lessons Learned
          </span>
          <ul className="space-y-2 text-sm leading-[1.6] text-muted-foreground">
            {caseStudy.lessonsLearned.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-2 size-1 rounded-full bg-accent shrink-0" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}
