import type { Metadata } from "next";
import { ViewTransition } from "react";
import { site } from "@content/site";
import { Footer } from "@/components/site/Footer";
import { InkCursor } from "@/components/site/InkCursor";
import { Nav } from "@/components/site/Nav";
import { headScript } from "@/lib/preload-script";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} · ${site.role}`, template: `%s · ${site.name}` },
  description: site.tagline,
  alternates: { canonical: "/", types: { "application/rss+xml": "/writing/rss.xml" } },
  openGraph: { type: "website", siteName: site.name, locale: "en" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Before first paint: marks JS as available (no flash of static art) and flags a first visit's preloader. */}
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body className="flex min-h-screen flex-col bg-paper text-ink">
        <a
          href="#main"
          className="small-caps sr-only z-50 bg-paper p-3 focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          Skip to content
        </a>
        <Nav />
        <main id="main" className="flex-1">
          <ViewTransition default="ink-wipe">{children}</ViewTransition>
        </main>
        <Footer />
        <InkCursor />
      </body>
    </html>
  );
}
