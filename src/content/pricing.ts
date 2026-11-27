export interface PricingTier {
  /** Stable id the checkout sends; prices are looked up from it server-side. */
  slug: string;
  name: string;
  price: number;
  description: string;
  features: string[];
  /**
   * The one package the site leads with: highlighted card, primary button,
   * the large cell on partner pages and the default checkout pick.
   */
  featured?: boolean;
  /**
   * Second-place badge only ("2nd most popular"). Unlike `featured` it moves
   * no layout and changes no default, so it can sit on any package.
   */
  runnerUp?: boolean;
}

/** The popularity badge a package carries, if any. */
export function popularityBadge(tier: Pick<PricingTier, "featured" | "runnerUp">): string | null {
  if (tier.featured) return "Most popular";
  if (tier.runnerUp) return "2nd most popular";
  return null;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    slug: "standard",
    name: "Standard",
    price: 38,
    runnerUp: true,
    description: "Essential optimization package for noticeable performance gains.",
    features: ["Windows Tuning", "BIOS Full Tuning"],
  },
  {
    slug: "entry-level",
    name: "Low Entry Level",
    price: 50,
    description: "Great starting point with GPU overclocking included.",
    features: ["Windows Tuning", "BIOS Full Tuning", "GPU Overclocking"],
  },
  {
    slug: "high-entry-level",
    name: "High Entry Level",
    price: 55,
    description: "CPU-focused package for processor-intensive workloads.",
    features: ["Windows Tuning", "BIOS Full Tuning", "CPU Overclocking"],
  },
  {
    slug: "pro-level",
    name: "Pro Level",
    price: 70,
    featured: true,
    description: "Complete CPU and GPU overclocking for serious gamers.",
    features: ["Windows Tuning", "BIOS Full Tuning", "CPU Overclocking", "GPU Overclocking"],
  },
  {
    slug: "extreme-level",
    name: "Extreme Level",
    price: 105,
    description: "Maximum performance with full CPU, GPU and RAM overclocking.",
    features: [
      "Windows Tuning",
      "BIOS Full Tuning",
      "CPU Overclocking",
      "GPU Overclocking",
      "RAM Overclocking",
    ],
  },
];

/**
 * Optional upgrade on any package: swap the Windows tune it includes for the
 * extreme one.
 *
 * Priced as an upgrade, not as the item — standalone the difference is 5€
 * (25 → 30), inside a package it is 4€. It applies to packages only; a
 * single service is bought as the extreme version directly, and offering the
 * upgrade there would be selling the same thing twice.
 */
export const EXTREME_UPGRADE = {
  slug: "extreme-windows",
  name: "Extreme Windows Tuning",
  price: 4,
  note: "Kernel, scheduler and dxgkrnl tuning, aggressive service strip, per-game configuration.",
} as const;

/**
 * Time-limited package prices. While one is running, every payment path and
 * every price on the site uses it (through `basePrice` / `priceFor` in
 * catalog.ts), and the moment `endsAt` passes they all fall back to the
 * regular price on their own: no deploy is needed to end a sale.
 */
export interface PackageSale {
  slug: string;
  /** Package price during the sale, euros. */
  price: number;
  /** Price with the Extreme Windows Tuning upgrade during the sale. */
  extremePrice: number;
  /** ISO time the sale starts (inclusive) and ends (exclusive). */
  startsAt: string;
  endsAt: string;
  label: string;
}

/** Owner, 2026-11-27: "make for 24h standard pack 30 and 35 with extreme
 *  windows tuning". Ends 28 Nov 14:00 Italy time. */
export const PACKAGE_SALES: PackageSale[] = [
  {
    slug: "standard",
    price: 30,
    extremePrice: 35,
    startsAt: "2026-11-27T12:00:00Z",
    endsAt: "2026-11-28T13:00:00Z",
    label: "24h deal",
  },
];

/** The sale running on a package right now, if any. */
export function activeSale(slug: string, now: number = Date.now()): PackageSale | null {
  return (
    PACKAGE_SALES.find(
      (sale) => sale.slug === slug && now >= Date.parse(sale.startsAt) && now < Date.parse(sale.endsAt),
    ) ?? null
  );
}

/** Currency every package is priced and charged in. */
export const CURRENCY = "EUR";

/** Server-side price lookup — the browser only ever sends a slug. */
export function findTier(slug: string | null | undefined) {
  if (!slug) return null;
  return PRICING_TIERS.find((tier) => tier.slug === slug.trim().toLowerCase()) ?? null;
}
