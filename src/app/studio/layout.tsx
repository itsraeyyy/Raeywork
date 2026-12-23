import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Studio",
    template: "%s — Studio",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function StudioRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
