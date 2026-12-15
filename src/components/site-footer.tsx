"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Coffee,
  Copy,
  EnvelopeSimple,
  GithubLogo,
  LinkedinLogo,
  Phone,
  TelegramLogo,
  XLogo,
} from "@phosphor-icons/react";
import { Monogram } from "@/components/monogram";
import { LogoContextMenu } from "@/components/logo-context-menu";

const EMAIL = "itsraeyy@gmail.com";
const TELEGRAM = "https://t.me/itsraey";
const PHONE = "+251928406415";

const SOCIALS = [
  { label: "GitHub", href: "https://github.com/itsraeyyy", Icon: GithubLogo },
  { label: "Telegram (@itsraey)", href: TELEGRAM, Icon: TelegramLogo },
  { label: "X / Twitter", href: "https://x.com/itsraeyyy", Icon: XLogo },
  { label: "LinkedIn", href: "https://linkedin.com/in/raeytesfaye", Icon: LinkedinLogo },
] as const;

export function SiteFooter() {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-6 space-y-5">
            <LogoContextMenu>
              <div className="inline-flex items-center gap-2.5">
                <Monogram size={22} />
                <span className="font-mono text-xs uppercase tracking-[0.12em] text-foreground">
                  Raey Tesfaye
                </span>
              </div>
            </LogoContextMenu>
            <p className="max-w-md text-sm leading-[1.7] text-muted-foreground text-pretty">
              Independent founder, software builder, and product-minded engineer
              based in Addis Ababa, Ethiopia. Making things I want to exist.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={`mailto:${EMAIL}`}
                className="inline-flex h-9 items-center gap-2 rounded-sm bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-opacity duration-150 hover:opacity-90 active:scale-[0.96]"
              >
                <EnvelopeSimple className="size-3.5" weight="bold" aria-hidden="true" />
                <span>{EMAIL}</span>
              </a>
              <button
                type="button"
                onClick={handleCopy}
                aria-label={copied ? "Email copied to clipboard" : "Copy email address"}
                className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-border bg-surface/60 px-3 text-xs font-medium text-foreground transition-colors duration-150 hover:border-border-strong hover:bg-surface active:scale-[0.96]"
              >
                {copied ? (
                  <>
                    <Check className="size-3.5 text-accent" weight="bold" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5 text-muted-foreground" aria-hidden="true" />
                    <span>Copy email</span>
                  </>
                )}
              </button>
              <a
                href={`tel:${PHONE}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-border bg-surface/60 px-3 text-xs font-medium text-foreground transition-colors hover:border-border-strong tabular-nums"
              >
                <Phone className="size-3.5 text-muted-foreground" aria-hidden="true" />
                <span>{PHONE}</span>
              </a>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3.5">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
              Index
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/projects" className="text-muted-foreground hover:text-foreground transition-colors">
                  Projects
                </Link>
              </li>
              <li>
                <Link href="/client-work" className="text-muted-foreground hover:text-foreground transition-colors">
                  Client Work
                </Link>
              </li>
              <li>
                <Link href="/writing" className="text-muted-foreground hover:text-foreground transition-colors">
                  Writing
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-muted-foreground hover:text-foreground transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-muted-foreground hover:text-foreground transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3.5">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
              Connect
            </h3>
            <ul className="space-y-2.5 text-sm">
              {SOCIALS.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Icon className="size-3.5" aria-hidden="true" />
                    <span>{label}</span>
                    <ArrowUpRight className="size-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted-foreground tabular-nums">
            © {new Date().getFullYear()} Raey Tesfaye
          </p>
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
            <Coffee className="size-3.5 text-accent" weight="duotone" aria-hidden="true" />
            <span>Powered by coffee</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
