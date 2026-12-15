import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  EnvelopeSimple,
  FolderOpen,
  GithubLogo,
  Phone,
  RocketLaunch,
  Stack,
  TelegramLogo,
  User,
  Waveform,
  XLogo,
} from "@phosphor-icons/react/dist/ssr";
import { PROJECTS } from "@/lib/projects";
import { CLIENT_ENGAGEMENTS } from "@/lib/client-work";
import { getGitHubActivity } from "@/lib/github";
import { Monogram } from "@/components/monogram";
import { ProjectShowcaseRow } from "@/components/project-showcase-row";
import { GitHubActivity } from "@/components/github-activity";
import { TechStackShowcase } from "@/components/tech-stack-showcase";
import { HeroReveal } from "@/components/hero-motion";

export default async function HomePage() {
  const andebet = PROJECTS.find((p) => p.slug === "andebet")!;
  const smoooth = PROJECTS.find((p) => p.slug === "smoooth")!;
  const githubData = await getGitHubActivity();

  return (
    <div className="divide-y divide-border">
      {/* 2-Column Balanced Hero */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left: Identity, Positioning & CTAs */}
          <div className="lg:col-span-7 min-w-0 space-y-7">
            <HeroReveal delay={0}>
              <div className="flex flex-wrap items-center gap-4">
                <Monogram size={44} className="text-foreground" />
                <div className="space-y-1.5">
                  <h1 className="text-3xl font-semibold tracking-[-0.02em] text-foreground sm:text-4xl">
                    Raey Tesfaye
                  </h1>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                    <a
                      href="https://github.com/itsraeyyy"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
                    >
                      <GithubLogo className="size-3.5" aria-hidden="true" />
                      <span>GitHub</span>
                    </a>
                    <a
                      href="https://t.me/itsraey"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
                    >
                      <TelegramLogo className="size-3.5" aria-hidden="true" />
                      <span>@itsraey</span>
                    </a>
                    <a
                      href="https://x.com/itsraeyyy"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
                    >
                      <XLogo className="size-3.5" aria-hidden="true" />
                      <span>Twitter</span>
                    </a>
                    <a
                      href="mailto:itsraeyy@gmail.com"
                      className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
                    >
                      <EnvelopeSimple className="size-3.5" aria-hidden="true" />
                      <span>itsraeyy@gmail.com</span>
                    </a>
                  </div>
                </div>
              </div>
            </HeroReveal>

            <HeroReveal delay={0.06} className="space-y-4">
              <p className="text-2xl font-medium tracking-[-0.015em] text-foreground sm:text-3xl sm:leading-[1.28]">
                Making things I want to exist.
              </p>
              <p className="text-base leading-[1.7] text-muted-foreground text-pretty">
                I&apos;m a founder and product-minded engineer building software,
                AI systems, and digital products from Addis Ababa.
              </p>
            </HeroReveal>

            <HeroReveal delay={0.11} className="flex flex-wrap items-center gap-3">
              <Link
                href="/projects"
                className="inline-flex h-10 items-center gap-2 rounded-sm bg-primary px-4 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 active:scale-[0.97]"
              >
                <FolderOpen className="size-4" weight="duotone" aria-hidden="true" />
                <span>Explore projects</span>
              </Link>
              <Link
                href="/client-work"
                className="inline-flex h-10 items-center gap-2 rounded-sm border border-border bg-surface/70 px-4 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface active:scale-[0.97]"
              >
                <Briefcase className="size-4" weight="duotone" aria-hidden="true" />
                <span>Client work</span>
              </Link>
              <Link
                href="/about"
                className="inline-flex h-10 items-center gap-2 rounded-sm border border-border bg-surface/70 px-4 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface active:scale-[0.97]"
              >
                <User className="size-4" weight="duotone" aria-hidden="true" />
                <span>About</span>
              </Link>
            </HeroReveal>
          </div>

          {/* Right: Live Proof — Andebet 1,000+ Users + GitHub Contribution Chart */}
          <HeroReveal delay={0.05} className="lg:col-span-5 min-w-0 space-y-4">
            <Link
              href="/projects/andebet"
              className="group flex items-center justify-between gap-4 rounded-md border border-border bg-surface-elevated p-5 transition-colors hover:border-border-strong"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-sm border border-border bg-surface text-accent">
                  <Waveform className="size-5" weight="duotone" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      Andebet AI
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-sm bg-accent-muted px-1.5 py-0.5 font-mono text-[10px] text-accent">
                      Live
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    Ethiopian-language audio intelligence
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-xl font-semibold tracking-[-0.02em] text-foreground tabular-nums">
                  1,000+
                </div>
                <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
                  Active users
                </div>
              </div>
            </Link>

            <GitHubActivity data={githubData} compact />
          </HeroReveal>
        </div>
      </section>

      {/* Section 1: Founder Projects */}
      <section
        aria-labelledby="projects-heading"
        className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10 space-y-16"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
              <RocketLaunch className="size-3.5" weight="duotone" aria-hidden="true" />
              <span>Founder Products</span>
            </div>
            <h2
              id="projects-heading"
              className="text-2xl font-semibold tracking-[-0.015em] text-foreground sm:text-3xl"
            >
              Products I&apos;m building
            </h2>
          </div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <span>All projects</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="space-y-24">
          <ProjectShowcaseRow
            slug={andebet.slug}
            name={andebet.name}
            badge="Founder Product · Live"
            metrics={[
              { value: "1,000+", label: "Active users" },
              { value: "Paying", label: "Commercial customers" },
            ]}
            description={andebet.summary}
            tags={["AI / Speech", "Ethiopian Languages", "Fullstack", "API"]}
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
            badge="Founder Product · Work in Progress"
            statusText="Active R&D · Agent-native backend infrastructure"
            description={smoooth.summary}
            tags={["Infrastructure", "AI Agents", "TypeScript", "Go"]}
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
        </div>
      </section>

      {/* Section 2: Client & Organizational Work — Full-Weight Showcase Rows */}
      <section
        aria-labelledby="client-work-heading"
        className="bg-surface/45"
      >
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10 space-y-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
                <Briefcase className="size-3.5" weight="duotone" aria-hidden="true" />
                <span>Client &amp; Organizational Delivery</span>
              </div>
              <h2
                id="client-work-heading"
                className="text-2xl font-semibold tracking-[-0.015em] text-foreground sm:text-3xl"
              >
                Work delivered for organizations
              </h2>
            </div>
            <Link
              href="/client-work"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <span>All client work</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-24">
            {CLIENT_ENGAGEMENTS.map((item, idx) => (
              <ProjectShowcaseRow
                key={item.slug}
                slug={item.slug}
                name={item.client}
                badge={`Client Work · ${item.engagementType}`}
                statusText={`${item.industry} · ${item.year}`}
                description={item.summary}
                tags={item.stack}
                media={[
                  {
                    label: "Website",
                    src: item.screenshots.desktop,
                    alt: `${item.client} live website screenshot`,
                  },
                  ...(item.screenshots.section
                    ? [
                        {
                          label: "Section",
                          src: item.screenshots.section,
                          alt: `${item.client} inner section screenshot`,
                        },
                      ]
                    : []),
                ]}
                caseStudyHref={`/client-work/${item.slug}`}
                liveUrl={item.url}
                liveLabel={item.urlLabel}
                reversed={idx % 2 === 1}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Interactive Tech Stack with Real Brand Logos */}
      <section
        aria-labelledby="stack-heading"
        className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10 space-y-10"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
              <Stack className="size-3.5" weight="duotone" aria-hidden="true" />
              <span>Tools &amp; Stack</span>
            </div>
            <h2
              id="stack-heading"
              className="text-2xl font-semibold tracking-[-0.015em] text-foreground sm:text-3xl"
            >
              Technologies I build with
            </h2>
          </div>
        </div>

        <TechStackShowcase />
      </section>

      {/* Section 4: Focused Closing Contact */}
      <section className="bg-surface/45">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:px-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl space-y-2.5">
              <h2 className="text-2xl font-semibold tracking-[-0.015em] text-foreground sm:text-3xl">
                Want to build something together?
              </h2>
              <p className="text-sm leading-[1.7] text-muted-foreground text-pretty">
                Reach out directly by email, Telegram, or phone.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="mailto:itsraeyy@gmail.com"
                className="inline-flex h-10 items-center gap-2 rounded-sm bg-primary px-4 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 active:scale-[0.97]"
              >
                <EnvelopeSimple className="size-4" weight="bold" aria-hidden="true" />
                <span>itsraeyy@gmail.com</span>
              </a>
              <a
                href="https://t.me/itsraey"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-sm border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:border-border-strong active:scale-[0.97]"
              >
                <TelegramLogo className="size-4 text-accent" weight="duotone" aria-hidden="true" />
                <span>@itsraey</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
              <a
                href="tel:+251928406415"
                className="inline-flex h-10 items-center gap-2 rounded-sm border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:border-border-strong tabular-nums active:scale-[0.97]"
              >
                <Phone className="size-4 text-accent" weight="duotone" aria-hidden="true" />
                <span>+251 928 406 415</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
