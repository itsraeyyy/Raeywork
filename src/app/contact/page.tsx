import type { Metadata } from "next";
import {
  ArrowUpRight,
  EnvelopeSimple,
  GithubLogo,
  LinkedinLogo,
  Phone,
  TelegramLogo,
  XLogo,
} from "@phosphor-icons/react/dist/ssr";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Raey Tesfaye via email (itsraeyy@gmail.com), Telegram (@itsraey), or phone (+251928406415).",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
      <div className="max-w-2xl space-y-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
          Contact
        </span>
        <h1 className="text-4xl font-semibold leading-[1.1] tracking-[-0.02em] text-foreground sm:text-5xl">
          Let&apos;s build something worth existing.
        </h1>
        <p className="text-base leading-[1.7] text-muted-foreground text-pretty">
          Whether you are a founder shaping a new product, an organization
          needing software built end-to-end, or someone thinking about AI and
          infrastructure—reach out directly.
        </p>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
        <a
          href="mailto:itsraeyy@gmail.com"
          className="group rounded-md border border-border bg-surface-elevated p-6 space-y-4 transition-colors hover:border-border-strong"
        >
          <div className="inline-flex size-10 items-center justify-center rounded-sm border border-border bg-surface text-accent">
            <EnvelopeSimple className="size-5" weight="duotone" aria-hidden="true" />
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
              Email
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-base font-medium text-foreground group-hover:text-accent transition-colors">
              <span>itsraeyy@gmail.com</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </div>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Best for project inquiries, product work, and detailed briefs.
          </p>
        </a>

        <a
          href="https://t.me/itsraey"
          target="_blank"
          rel="noreferrer"
          className="group rounded-md border border-border bg-surface-elevated p-6 space-y-4 transition-colors hover:border-border-strong"
        >
          <div className="inline-flex size-10 items-center justify-center rounded-sm border border-border bg-surface text-accent">
            <TelegramLogo className="size-5" weight="duotone" aria-hidden="true" />
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
              Telegram
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-base font-medium text-foreground group-hover:text-accent transition-colors">
              <span>@itsraey</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </div>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Fastest for quick conversations and direct messaging.
          </p>
        </a>

        <a
          href="tel:+251928406415"
          className="group rounded-md border border-border bg-surface-elevated p-6 space-y-4 transition-colors hover:border-border-strong"
        >
          <div className="inline-flex size-10 items-center justify-center rounded-sm border border-border bg-surface text-accent">
            <Phone className="size-5" weight="duotone" aria-hidden="true" />
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
              Phone
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-base font-medium text-foreground tabular-nums group-hover:text-accent transition-colors">
              <span>+251 928 406 415</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </div>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Available during Addis Ababa hours (GMT+3).
          </p>
        </a>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-border pt-8 text-sm text-muted-foreground">
        <a
          href="https://github.com/itsraeyyy"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 hover:text-foreground transition-colors"
        >
          <GithubLogo className="size-4" aria-hidden="true" />
          <span>github.com/itsraeyyy</span>
        </a>
        <a
          href="https://x.com/itsraeyyy"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 hover:text-foreground transition-colors"
        >
          <XLogo className="size-4" aria-hidden="true" />
          <span>x.com/itsraeyyy</span>
        </a>
        <a
          href="https://linkedin.com/in/raeytesfaye"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 hover:text-foreground transition-colors"
        >
          <LinkedinLogo className="size-4" aria-hidden="true" />
          <span>LinkedIn</span>
        </a>
      </div>
    </div>
  );
}
