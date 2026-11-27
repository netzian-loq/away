import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PricingTable } from "./pricing-table";
import { PACKAGE_SALES, PRICING_TIERS } from "@/content/pricing";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

describe("PricingTable", () => {
  it("renders every tier with its price", () => {
    render(<PricingTable />);
    for (const tier of PRICING_TIERS) {
      expect(screen.getByText(tier.name)).toBeInTheDocument();
      expect(screen.getByText(`${tier.price}€`)).toBeInTheDocument();
    }
  });

  it("marks the featured tier as most popular", () => {
    render(<PricingTable />);
    expect(screen.getByText("Most popular")).toBeInTheDocument();
  });

  it("marks Standard as the 2nd most popular, once", () => {
    render(<PricingTable />);
    const badge = screen.getByText("2nd most popular");
    expect(badge.closest("div")).toHaveTextContent("Standard");
  });

  describe("during the Standard sale", () => {
    const sale = PACKAGE_SALES.find((x) => x.slug === "standard")!;
    afterEach(() => vi.setSystemTime(new Date("2030-01-01T00:00:00Z")));

    it("shows the deal price, the Extreme price, the regular price struck and a countdown", () => {
      vi.setSystemTime(new Date(Date.parse(sale.startsAt) + 60_000));
      render(<PricingTable />);
      expect(screen.getByText(sale.label)).toBeInTheDocument();
      expect(screen.getByText("30€")).toBeInTheDocument();
      expect(screen.getByText("35€ with Extreme Windows Tuning")).toBeInTheDocument();
      expect(screen.getByText("38€")).toHaveClass("line-through");
      expect(screen.getByText(/Ends in/)).toBeInTheDocument();
    });
  });
});
