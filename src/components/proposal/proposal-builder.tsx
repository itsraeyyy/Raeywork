"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { ArrowDown } from "@phosphor-icons/react";
import { Monogram } from "@/components/monogram";
import { ThemeToggle } from "@/components/theme-toggle";
import { GoalPicker } from "@/components/proposal/goal-picker";
import { PackagePicker } from "@/components/proposal/package-picker";
import { ProposalDocument } from "@/components/proposal/proposal-document";
import {
  buildProposalSearchParams,
  buildProposalSummary,
  buildShareUrl,
  calculateProposal,
  formatEtb,
  parseProposalState,
  type GoalId,
  type PackageId,
  type ProposalState,
} from "@/lib/ads-proposal";

function ProposalTopBar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/80 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
        <div className="flex min-w-0 items-center gap-2.5">
          <Monogram size={22} emphasis />
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-foreground">
            Raey Tesfaye
          </span>
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}

function SectionIntro({
  title,
  hint,
  id,
}: {
  title: string;
  hint: string;
  id: string;
}) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <h2
        id={id}
        className="text-xl font-semibold tracking-[-0.015em] text-foreground sm:text-[22px]"
      >
        {title}
      </h2>
      <p className="text-[13px] leading-relaxed text-muted-foreground sm:text-right">
        {hint}
      </p>
    </div>
  );
}

export function ProposalBuilder() {
  const searchParams = useSearchParams();
  const [state, setState] = React.useState<ProposalState>(() =>
    parseProposalState(searchParams)
  );

  React.useEffect(() => {
    const query = buildProposalSearchParams(state).toString();
    const next = `${window.location.pathname}${query ? `?${query}` : ""}${
      window.location.hash
    }`;
    window.history.replaceState(null, "", next);
  }, [state]);

  const calc = React.useMemo(() => calculateProposal(state), [state]);
  const summary = React.useMemo(
    () => buildProposalSummary(state, calc, buildShareUrl(state)),
    [state, calc]
  );

  const handlePackageSelect = React.useCallback((packageId: PackageId) => {
    setState((prev) => ({ ...prev, packageId }));
  }, []);

  const handleGoalSelect = React.useCallback((goal: GoalId) => {
    setState((prev) => ({ ...prev, goal }));
  }, []);

  const handleClientNameChange = React.useCallback((clientName: string) => {
    setState((prev) => ({ ...prev, clientName }));
  }, []);

  const pkg = calc.pkg;

  return (
    <div className="proposal-page flex min-h-dvh flex-col bg-background print:block print:min-h-0">
      <ProposalTopBar />

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl flex-1 px-5 pb-24 pt-10 sm:px-8 sm:pt-12 md:pb-16 lg:px-10 print:max-w-none print:p-0"
      >
        {/* Intro */}
        <section className="max-w-2xl print:hidden">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
            Campaign proposal
          </p>
          <h1 className="mt-3 text-balance text-3xl font-semibold leading-[1.15] tracking-[-0.02em] text-foreground sm:text-4xl">
            A clear plan to get you seen.
          </h1>
          <p className="mt-3 max-w-lg text-[15px] leading-[1.65] text-muted-foreground text-pretty">
            Pick a package and a focus. I handle the campaign from setup to
            reporting.
          </p>
        </section>

        {/* Packages */}
        <section
          className="mt-10 sm:mt-12 print:hidden"
          aria-labelledby="package-heading"
        >
          <SectionIntro
            title="Choose a package"
            hint="Bigger packages save you more."
            id="package-heading"
          />
          <div className="mt-5">
            <PackagePicker
              selectedId={state.packageId}
              goal={state.goal}
              onSelect={handlePackageSelect}
            />
          </div>
          <p className="mt-3.5 text-xs leading-relaxed text-muted-foreground">
            Every package includes TikTok, Facebook and Instagram — fully
            managed, start to finish.
          </p>
        </section>

        {/* Focus */}
        <section
          className="mt-10 sm:mt-12 print:hidden"
          aria-labelledby="focus-heading"
        >
          <SectionIntro
            title="Choose your focus"
            hint="This becomes the headline result below."
            id="focus-heading"
          />
          <div className="mt-5">
            <GoalPicker selectedId={state.goal} onSelect={handleGoalSelect} />
          </div>
        </section>

        {/* Proposal */}
        <section
          className="mt-12 sm:mt-16 print:mt-0"
          aria-labelledby="proposal-section-heading"
        >
          <div className="print:hidden">
            <SectionIntro
              title="Your proposal"
              hint="Updates with your choices."
              id="proposal-section-heading"
            />
          </div>

          <div className="mt-5 print:mt-0">
            <ProposalDocument
              state={state}
              calc={calc}
              summary={summary}
              onClientNameChange={handleClientNameChange}
            />
          </div>
        </section>
      </main>

      {/* Mobile sticky summary */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 backdrop-blur-md md:hidden print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <div className="min-w-0">
            <div className="truncate text-xs font-medium text-foreground">
              {pkg.name}{" "}
              <span className="font-normal text-muted-foreground">
                · {formatEtb(pkg.priceEtb)}
              </span>
            </div>
            <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
              {calc.goalOption.label} · Save {formatEtb(calc.savingsEtb)}
            </div>
          </div>
          <a
            href="#proposal"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-sm border border-border bg-surface-elevated px-3 text-xs font-medium text-foreground transition-colors duration-150 hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span>View proposal</span>
            <ArrowDown
              className="size-3.5 text-muted-foreground"
              weight="bold"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </div>
  );
}
