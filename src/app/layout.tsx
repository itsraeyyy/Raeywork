import type { Metadata, Viewport } from "next";
import { Lexend, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "@/components/theme-provider";
import { MotionProvider } from "@/components/motion-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

const lexend = Lexend({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-lexend",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FCFCFA" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0B0A" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://raey.work"),
  title: {
    default: "Raey Tesfaye — Founder & Software Builder",
    template: "%s — Raey Tesfaye",
  },
  description:
    "Raey Tesfaye is an independent founder, software builder, and product engineer based in Addis Ababa. Building Andebet AI, Smoooth, and digital products.",
  authors: [{ name: "Raey Tesfaye", url: "https://raey.work" }],
  creator: "Raey Tesfaye",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://raey.work",
    siteName: "Raey Tesfaye",
    title: "Raey Tesfaye — Making things I want to exist.",
    description:
      "Independent founder, software builder, and product engineer. Building Andebet AI and Smoooth.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Raey Tesfaye — Making things I want to exist.",
    description:
      "Independent founder, software builder, and product engineer.",
    creator: "@itsraeyyy",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${lexend.variable} ${geistMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-dvh flex flex-col bg-background text-foreground font-sans bg-crosshair-canvas"
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <MotionProvider>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-sm focus:bg-primary focus:px-3 focus:py-2 focus:text-xs focus:font-medium focus:text-primary-foreground"
            >
              Skip to content
            </a>
            <SiteHeader />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <SiteFooter />
            <Analytics />
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
