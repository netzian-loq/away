import type { Metadata } from "next";
import { Hero } from "@/components/sections/hero";
import { Manifesto } from "@/components/sections/manifesto";
import { ZoomWord } from "@/components/motion/zoom-word";
import { FrameTimeCompare } from "@/components/sections/frame-time-compare";
import { ServicesTeaser } from "@/components/sections/services-teaser";
import { WhyUs } from "@/components/sections/why-us";
import { PricingTable } from "@/components/sections/pricing-table";
import { VouchesCTA } from "@/components/sections/vouches-cta";
import { SoftwareLinks } from "@/components/sections/software-links";
import { FreeUtility } from "@/components/sections/free-utility";
import { FinalCTA } from "@/components/sections/final-cta";
import { JsonLd } from "@/components/seo/json-ld";
import { Reveal } from "@/components/motion/reveal";
import { HOME_TITLE, OG_BASE, SITE } from "@/content/site";
import { getDisplayCurrency } from "@/lib/currency.server";

export const metadata: Metadata = {
  // Absolute: HOME_TITLE already ends in the brand, the layout template would
  // add it a second time.
  title: { absolute: HOME_TITLE },
  description: SITE.description,
  alternates: { canonical: SITE.url },
  openGraph: {
    ...OG_BASE,
    title: HOME_TITLE,
    description: SITE.description,
    url: SITE.url,
  },
};

export default async function HomePage() {
  // Resolved once per request and handed down, so the thirty-odd prices on
  // this page all agree with each other.
  const currency = await getDisplayCurrency();

  return (
    <>
      <JsonLd />
      <Hero />
      {/* What is for sale comes first, directly under the hero.
          ------------------------------------------------------------------
          Both commercial sections used to sit behind the manifesto and the
          video, which put two full-height sections of atmosphere between
          someone arriving and anything they could actually buy.

          Packages lead, single services follow. A package is the larger
          order and the better deal, and it only reads as a deal next to what
          its parts cost separately — which is exactly what the section below
          it lists. Leading with the singles inverted that: it anchored every
          visitor on the cheapest line before they saw a bundle.

          The keyword marquee that used to sit here was removed separately: an
          infinite 26s scroll of "FPS BOOST · LOW LATENCY · …" repeated the
          services section as decoration, and never stopped moving. */}
      <PricingTable currency={currency} />
      {/* The apps come straight after the packages (owner: "put our own tools
          right after the packages"), ahead of the single services. */}
      <SoftwareLinks />
      <ServicesTeaser currency={currency} />
      <ZoomWord word="Unlocked." sub="BIOS, Windows, CPU, GPU and RAM, tuned as one." />
      <Manifesto />
      {/* Took the place of the "See AwayOS in action" video (owner's call). */}
      <section id="smoother" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <FrameTimeCompare />
          </Reveal>
        </div>
      </section>
      <WhyUs />
      <VouchesCTA />
      <FreeUtility />
      <FinalCTA />
    </>
  );
}
