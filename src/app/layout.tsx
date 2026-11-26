import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { HOME_TITLE, OG_BASE, SITE } from "@/content/site";
import { Nav } from "@/components/layout/nav";
import { Footer } from "@/components/layout/footer";
import { AmbientBackground } from "@/components/layout/ambient-background";
import { BootScreen } from "@/components/layout/boot-screen";
import { CardSpotlight } from "@/components/motion/card-spotlight";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { RouteCurtain } from "@/components/motion/route-curtain";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  // Preloaded: the boot screen is set in it and is the first thing painted on
  // a visit.
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: HOME_TITLE,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name }],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  // No title or description here: a page without its own openGraph then has
  // Next fill both from that page's own title and description, instead of
  // every such page announcing itself as the home page.
  openGraph: OG_BASE,
  twitter: {
    card: "summary_large_image",
  },
};

// Runs before first paint: flags a machine with no real GPU behind the canvas
// (software rasterisers like SwiftShader or llvmpipe) so the heavier motion
// layers — Lenis smooth scroll, the cursor glow, the scroll-linked effects —
// skip themselves rather than jank on hardware that can't afford them.
//
// Capability only. This deliberately does NOT check prefers-reduced-motion,
// which it used to: this project runs on a Windows VM that reports `reduce`
// unconditionally, so folding the preference in here silently disabled the
// entire scroll engine on the one machine the site is built and reviewed on.
// The `prefers-reduced-motion` media query in globals.css still stands down
// CSS animation and transitions for anyone who genuinely asks for it.
const PERF_LITE_INIT = `(function(){try{var r=document.documentElement;var c=document.createElement('canvas');var gl=c.getContext('webgl')||c.getContext('experimental-webgl');if(!gl){r.classList.add('perf-lite');return;}var e=gl.getExtension('WEBGL_debug_renderer_info');var n=e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'';if(/swiftshader|llvmpipe|software|microsoft basic render/i.test(String(n))){r.classList.add('perf-lite');}}catch(_){}})();`;

// Runs before first paint, right before the boot screen in the markup: shows
// the BIOS boot screen on every full page load (owner's call; it used to show
// once per session and he never saw it again after the first). Moving between
// pages inside the site is client-side and never reloads, so it does not
// replay there. Never for crawlers or automated browsers: they would index or
// time a cover.
const BOOT_INIT = `(function(){try{var n=navigator;if(n.webdriver||/bot|crawl|spider|slurp|lighthouse|pagespeed|headless/i.test(n.userAgent))return;document.documentElement.classList.add('booting');}catch(_){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-background text-foreground antialiased">
        <script dangerouslySetInnerHTML={{ __html: PERF_LITE_INIT }} />
        <script dangerouslySetInnerHTML={{ __html: BOOT_INIT }} />
        <BootScreen />
        <div aria-hidden="true" className="curtain">
          {/* A plain img: this has to paint with the very first frame, and
              next/image would add a lazy-loading wrapper around it. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/away-a-192.webp" alt="" width={112} height={112} className="h-28 w-28" />
        </div>
        <RouteCurtain />
        <SmoothScroll />
        <ScrollProgress />
        <AmbientBackground />
        <CardSpotlight />
        <Nav />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
