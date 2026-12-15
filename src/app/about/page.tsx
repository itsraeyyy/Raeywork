import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { getGitHubActivity } from "@/lib/github";
import { GitHubActivity } from "@/components/github-activity";
import { TechStackShowcase } from "@/components/tech-stack-showcase";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Raey Tesfaye — founder, software builder, and product-minded engineer in Addis Ababa, Ethiopia. Tech stack and GitHub activity.",
};

export default async function AboutPage() {
  const githubData = await getGitHubActivity();

  return (
    <div className="divide-y divide-border">
      {/* Intro */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24 lg:px-10">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
          About
        </span>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-[1.1] tracking-[-0.02em] text-foreground sm:text-5xl">
          Making things I want to exist, from Addis Ababa.
        </h1>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4 editorial-measure text-base leading-[1.7] text-muted-foreground text-pretty">
            <p className="text-foreground font-medium">
              I&apos;m Raey Tesfaye — an independent founder, software builder,
              and product-minded engineer based in Addis Ababa, Ethiopia.
            </p>
            <p>
              I started building because I kept finding things I wanted to exist
              and couldn&apos;t find them. Over the past few years, I&apos;ve
              worked across AI audio intelligence, developer infrastructure,
              organizational software, and commercial web platforms—taking real
              problems from a blank page to production.
            </p>
            <p>
              Right now, my primary focus is operating{" "}
              <Link
                href="/projects/andebet"
                className="text-foreground underline underline-offset-4 decoration-border-strong hover:decoration-accent"
              >
                Andebet AI
              </Link>{" "}
              (Ethiopian-language audio intelligence with 1,000+ users) and
              developing{" "}
              <Link
                href="/projects/smoooth"
                className="text-foreground underline underline-offset-4 decoration-border-strong hover:decoration-accent"
              >
                Smoooth
              </Link>{" "}
              (agent-native backend infrastructure).
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-md border border-border bg-surface/50 p-6 space-y-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                Focus Areas
              </div>
              <ul className="grid grid-cols-1 gap-2.5 text-sm text-foreground sm:grid-cols-2">
                {[
                  "Artificial intelligence",
                  "Software engineering",
                  "Product design",
                  "Developer infrastructure",
                  "Machine learning",
                  "Entrepreneurship",
                  "Underserved markets",
                  "Interaction craft",
                ].map((interest) => (
                  <li key={interest} className="flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-accent shrink-0" aria-hidden="true" />
                    <span>{interest}</span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-border pt-4 flex flex-wrap gap-4">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:underline"
                >
                  <span>Work together</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
                <a
                  href="https://github.com/itsraeyyy"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground hover:text-foreground"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Tech Stack */}
      <section id="stack" className="bg-surface/40">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 space-y-8">
          <div className="max-w-2xl space-y-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
              Technology Stack
            </span>
            <h2 className="text-2xl font-semibold tracking-[-0.015em] text-foreground sm:text-3xl">
              Tools I build with
            </h2>
          </div>

          <TechStackShowcase />
        </div>
      </section>

      {/* GitHub Contribution Chart */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 space-y-8">
        <div className="space-y-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
            Activity
          </span>
          <h2 className="text-2xl font-semibold tracking-[-0.015em] text-foreground sm:text-3xl">
            GitHub Contributions
          </h2>
        </div>

        <GitHubActivity data={githubData} />
      </section>
    </div>
  );
}
