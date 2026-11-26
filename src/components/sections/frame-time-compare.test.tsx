import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";
import { FrameTimeCompare } from "./frame-time-compare";
import { FRAME_TIME_GAMES, frameSeries, percentChange } from "@/content/frame-time";

beforeAll(() => {
  // jsdom has no IntersectionObserver.
  globalThis.IntersectionObserver ??= class {
    observe() {}
    disconnect() {}
    unobserve() {}
    takeRecords() {
      return [];
    }
  } as unknown as typeof IntersectionObserver;
});

describe("FrameTimeCompare", () => {
  it("says the data is illustrative", () => {
    render(<FrameTimeCompare />);
    expect(screen.getByText(/Illustrative frame-time data, not a specific client/)).toBeInTheDocument();
  });

  it("switches game and shows that game's readings", () => {
    render(<FrameTimeCompare />);
    fireEvent.click(screen.getByRole("button", { name: "Valorant" }));
    expect(screen.getByRole("button", { name: "Valorant" })).toHaveAttribute("aria-pressed", "true");
    const valorant = FRAME_TIME_GAMES.find((g) => g.id === "valorant")!;
    expect(screen.getByText(`stock ${valorant.stock.avg}`)).toBeInTheDocument();
  });

  it("moves the compare line with the view buttons and the keyboard", () => {
    render(<FrameTimeCompare />);
    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("aria-valuenow", "50");
    fireEvent.click(screen.getByRole("button", { name: "Tuned" }));
    expect(slider).toHaveAttribute("aria-valuenow", "0");
    fireEvent.keyDown(slider, { key: "End" });
    expect(slider).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByRole("button", { name: "Stock" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("frame-time data", () => {
  it("never shows tuning making a number worse", () => {
    for (const g of FRAME_TIME_GAMES) {
      expect(percentChange(g.stock.avg, g.tuned.avg)).toBeGreaterThan(0);
      expect(percentChange(g.stock.low1, g.tuned.low1)).toBeGreaterThan(0);
      expect(percentChange(g.stock.low01, g.tuned.low01)).toBeGreaterThan(0);
    }
  });

  it("draws the same series every time, so server and browser agree", () => {
    const g = FRAME_TIME_GAMES[0];
    expect(frameSeries(g, "stock")).toEqual(frameSeries(g, "stock"));
    const spread = (s: number[]) => Math.max(...s) - Math.min(...s);
    // Tuned holds flat: its spread is a small fraction of stock's.
    expect(spread(frameSeries(g, "tuned"))).toBeLessThan(spread(frameSeries(g, "stock")) / 5);
  });
});
