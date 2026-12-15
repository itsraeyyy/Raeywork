import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, RocketLaunch } from "@phosphor-icons/react/dist/ssr";
import { PROJECTS } from "@/lib/projects";
import { ProjectIcon } from "@/components/project-marks";
import { ProjectShowcaseRow } from "@/components/project-showcase-row";
import { StageBadge } from "@/components/stage-badge";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Founder-led products, infrastructure, and software builds by Raey Tesfaye — Andebet AI, Smoooth, ICODIS, GovSync, and Agentsight.",
};

export default function ProjectsPage() {
  const andebet = PROJECTS.find((p) => p.slug === "andebet")!;
  const smoooth = PROJECTS.find((p) => p.slug === "smoooth")!;
  const additional = PROJECTS.filter((p) => !p.featured);

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
      <section className="py-16 sm:py-20 space-y-3">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
          <RocketLaunch className="size-3.5" weight="duotone" aria-hidden="true" />
          <span>Founder Products</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-[-0.02em] text-foreground sm:text-5xl">
          Projects
        </h1>
        <p className="max-w-2xl text-sm leading-[1.7] text-muted-foreground text-pretty">
          Products and software systems I&apos;ve founded and built.
        </p>
      </section>

      <section className="border-t border-border py-16 space-y-24">
        <ProjectShowcaseRow
          slug={andebet.slug}
          name={andebet.name}
          badge="Founder Product · Live"
          metrics={[
            { value: "1,000+", label: "Active users" },
            { value: "Paying", label: "Commercial customers" },
          ]}
          description={andebet.summary}
          tags={andebet.stack.slice(0, 4)}
          media={[
            {
              label: "Website",
              src: "/screenshots/andebet-desktop.webp",
              alt: "Andebet AI live website at andebetai.com",
            },
            {
              label: "Dashboard",
              src: "/screenshots/andebet-dashboard.webp",
              alt: "Andebet AI Studio workspace dashboard",
            },
          ]}
          caseStudyHref={`/projects/${andebet.slug}`}
          liveUrl={andebet.url}
          liveLabel="andebetai.com"
        />

        <ProjectShowcaseRow
          slug={smoooth.slug}
          name={smoooth.name}
          statusText="Work in progress · Active R&D"
          description={smoooth.summary}
          tags={smoooth.stack.slice(0, 4)}
          media={[
            {
              label: "Website",
              src: "/screenshots/smoooth-desktop.webp",
              alt: "Smoooth website prototype at smoooth.dev",
            },
            {
              label: "Interface",
              src: "/screenshots/smoooth-section.webp",
              alt: "Smoooth interface preview",
            },
          ]}
          caseStudyHref={`/projects/${smoooth.slug}`}
          liveUrl={smoooth.url}
          liveLabel="smoooth.dev"
          reversed
        />
      </section>

      <section className="border-t border-border py-16 space-y-8">
        <h2 className="text-xl font-semibold text-foreground">
          Other Systems &amp; Experiments
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {additional.map((project) => (
            <Link
              key={project.slug}
              href={`/projects/${project.slug}`}
              className="group flex flex-col justify-between rounded-md border border-border bg-surface-elevated p-6 transition-colors hover:border-border-strong"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <ProjectIcon slug={project.slug} size="sm" />
                    <h3 className="text-base font-semibold text-foreground group-hover:text-accent transition-colors">
                      {project.name}
                    </h3>
                  </div>
                  <StageBadge stage={project.stage} />
                </div>
                <p className="text-xs leading-[1.65] text-muted-foreground text-pretty">
                  {project.summary}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-border pt-3.5 font-mono text-[11px] text-muted-foreground">
                <span>{project.category}</span>
                <span className="inline-flex items-center gap-1 text-foreground">
                  <span>Case study</span>
                  <ArrowRight className="size-3" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
