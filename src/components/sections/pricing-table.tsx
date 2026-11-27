import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { MaskReveal } from "@/components/motion/mask-reveal";
import { buttonVariants } from "@/components/ui/button";
import { EXTREME_UPGRADE, PRICING_TIERS, activeSale, popularityBadge } from "@/content/pricing";
import { MIN_SHOWN_SAVING, basePrice, partsTotal, savingOn } from "@/content/catalog";
import { DealCountdown } from "@/components/sections/deal-countdown";
import { BASE_CURRENCY, chargedNote, formatIn, formatPrice, type DisplayCurrency } from "@/lib/money";

export function PricingTable({ currency = BASE_CURRENCY }: { currency?: DisplayCurrency }) {
  return (
    <section id="pricing" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            <MaskReveal as="span" innerClassName="text-gradient">
              Bundles that save you more.
            </MaskReveal>
          </h2>
          <p className="mt-4 text-muted-foreground">Stack services and pay less. Need something custom? Just ask and we build to spec.</p>
          <p className="mt-3 text-sm text-muted-foreground">
            Every package can be upgraded to {EXTREME_UPGRADE.name} at checkout for{" "}
            <span className="text-electric">
              +{formatPrice(EXTREME_UPGRADE.price, currency)}
            </span>
            .
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {PRICING_TIERS.map((tier, i) => {
            const parts = partsTotal(tier);
            const saving = savingOn(tier);
            const badge = popularityBadge(tier);
            // A running sale outranks the popularity badge on the same card:
            // the time limit is the thing to see first.
            const sale = activeSale(tier.slug);
            const price = basePrice(tier);
            const anchor = sale
              ? { was: tier.price, save: tier.price - price }
              : saving >= MIN_SHOWN_SAVING && parts !== null
                ? { was: parts, save: saving }
                : null;

            return (
              <Reveal key={tier.name} delay={i * 0.06}>
              <div
                className={`hover-lift spotlight-card relative flex h-full flex-col rounded-3xl p-6 ${
                  tier.featured
                    ? "glass-strong border border-electric/40"
                    : tier.runnerUp
                      ? "glass border border-electric/25"
                      : "glass border border-white/5"
                }`}
              >
                {/* First place is the filled pill; second place is outlined, so
                    the two never read as equals. The outlined one sits on an
                    opaque background-coloured fill because it straddles the
                    card's top border. */}
                {sale && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-[var(--electric-fill)] to-[var(--electric-deep)] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--on-electric)] shadow-[0_8px_24px_-8px_var(--electric-glow)]">
                    {sale.label}
                  </span>
                )}
                {badge && !sale && (
                  <span
                    className={`absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
                      tier.featured
                        ? "bg-gradient-to-r from-[var(--electric-fill)] to-[var(--electric-deep)] text-[var(--on-electric)]"
                        : "border border-electric/50 bg-background text-electric"
                    }`}
                  >
                    {badge}
                  </span>
                )}
                <div className="font-display text-lg font-semibold">{tier.name}</div>

                {/* The anchor, and the reason this section leads the page:
                    a package only reads as a deal next to what its parts
                    cost separately. Both numbers are derived from the same
                    catalog the checkout prices from, so neither can drift
                    away from what is actually charged. */}
                {/* During a sale the anchor is the package's own regular
                    price, so the struck number and the saving agree. */}
                {anchor !== null && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm text-muted-foreground line-through">
                      {formatIn(anchor.was, currency)}
                    </span>
                    <span className="rounded-full border border-cyan-accent/40 bg-cyan-accent/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-cyan-accent">
                      Save {formatIn(anchor.save, currency)}
                    </span>
                  </div>
                )}

                <div className="mt-2 font-display text-4xl font-bold text-gradient">
                  {formatPrice(price, currency)}
                </div>
                {chargedNote(price, currency) && (
                  <div className="mt-1 text-xs text-muted-foreground">
                    {chargedNote(price, currency)}
                  </div>
                )}
                {sale && (
                  <div className="mt-2 space-y-1 text-xs">
                    <div className="text-foreground/85">
                      {formatPrice(sale.extremePrice, currency)} with {EXTREME_UPGRADE.name}
                    </div>
                    <DealCountdown endsAt={sale.endsAt} className="block text-electric" />
                  </div>
                )}
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{tier.description}</p>
                <ul className="mt-5 flex-1 space-y-2.5">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-foreground/90">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-electric" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/checkout?item=${tier.slug}`}
                  className={buttonVariants({
                    variant: tier.featured ? "primary" : "outline",
                    className: "mt-7 w-full",
                  })}
                >
                  Choose
                </Link>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Down to the single services, not up: the packages are the top of
            the page now, so the person still reading here is the one who
            wants less than a package rather than more. */}
        <Reveal className="mt-12 flex flex-col items-center gap-3 text-center">
          <p className="text-sm text-muted-foreground">
            Only need one thing? Every service is sold on its own too.
          </p>
          <Link
            href="#services-teaser"
            className="inline-flex min-h-11 items-center gap-2 px-3 text-sm font-semibold text-electric hover:underline"
          >
            See single services <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
