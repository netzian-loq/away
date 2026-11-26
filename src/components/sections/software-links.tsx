import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MaskReveal } from "@/components/motion/mask-reveal";
import { Reveal } from "@/components/motion/reveal";
import { OVERTUNER } from "@/content/overtuner";
import { UEFI_KOMPILE } from "@/content/uefi-kompile";

const TOOLS = [
  {
    name: UEFI_KOMPILE.name,
    href: UEFI_KOMPILE.path,
    line: "BIOS tuning tool",
    tagline: UEFI_KOMPILE.tagline,
    image: "/uefi-kompile/main-v2.webp",
    alt: "Uefi-Kompile: the main window and the Preset Manager",
  },
  {
    name: OVERTUNER.name,
    href: OVERTUNER.path,
    line: "Nvidia GPU overclocking and tuning app",
    tagline: OVERTUNER.tagline,
    image: "/overtuner/main.webp",
    alt: "OverTuner: overclocking and game optimization windows",
  },
];

/**
 * The two apps, shown directly under the packages (owner's call: "put our own
 * tools right after the packages"). Each one is a card with its real
 * screenshot, the whole card linking to the product page, so the home page
 * passes its link weight to both.
 */
export function SoftwareLinks() {
  return (
    <section id="tools" aria-labelledby="software-title" className="relative py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 id="software-title" className="font-display text-3xl font-bold sm:text-4xl">
            <MaskReveal as="span" innerClassName="text-gradient">
              Our own tools
            </MaskReveal>
          </h2>
          <p className="mt-4 text-muted-foreground">Software we build and ship ourselves.</p>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {TOOLS.map((tool, i) => (
            <Reveal key={tool.href} delay={i * 0.08} className="min-w-0">
              <Link
                href={tool.href}
                className="group glass spotlight-card hover-lift flex h-full flex-col overflow-hidden rounded-3xl"
              >
                <span className="relative block aspect-[1919/1031] overflow-hidden border-b border-white/8 bg-black">
                  <Image
                    src={tool.image}
                    alt={tool.alt}
                    fill
                    sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                  />
                </span>
                <span className="flex flex-1 items-end justify-between gap-6 p-6 sm:p-7">
                  <span className="min-w-0">
                    <span className="block font-display text-2xl font-bold">{tool.name}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{tool.line}</span>
                    <span className="mt-3 block text-foreground/85">{tool.tagline}</span>
                  </span>
                  <ArrowRight
                    className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:text-electric"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
