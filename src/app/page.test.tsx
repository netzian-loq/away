import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "./page";

describe("HomePage", () => {
  it("renders the hero heading before the pricing heading in document order", async () => {
    render(await HomePage());
    const headings = [
      ...screen.getAllByRole("heading", { level: 1 }),
      ...screen.getAllByRole("heading", { level: 2 }),
    ];
    const heroIndex = headings.findIndex((h) =>
      /Stop losing fights to your own PC/i.test(h.textContent ?? ""),
    );
    // By accessible name: the visible heading is split into animated words
    // (aria-hidden) beside one readable copy of the sentence.
    const pricingIndex = headings.indexOf(screen.getByRole("heading", { name: "Bundles that save you more." }));
    expect(heroIndex).toBeGreaterThanOrEqual(0);
    expect(pricingIndex).toBeGreaterThan(heroIndex);
  });
});
