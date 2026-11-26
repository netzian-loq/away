import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MaskReveal, MaskRevealLines } from "./mask-reveal";

describe("MaskReveal", () => {
  it("clips its content behind an overflow-hidden mask", () => {
    const { container } = render(
      <MaskReveal>
        <em>Tuned</em>
      </MaskReveal>,
    );
    expect(screen.getByText("Tuned")).toBeInTheDocument();
    expect((container.firstElementChild as HTMLElement).style.overflow).toBe("hidden");
  });

  it("rises a sentence word by word but keeps it whole for readers", () => {
    const { container } = render(<MaskReveal>Tuned for speed</MaskReveal>);
    // One readable sentence, in a visually hidden span.
    expect(screen.getByText("Tuned for speed")).toHaveClass("sr-only");
    // Three animated words, each behind its own mask, hidden from readers.
    const visual = container.querySelector('[aria-hidden="true"]')!;
    const masks = [...visual.querySelectorAll<HTMLElement>("span")].filter((el) => el.style.overflow === "hidden");
    expect(masks.map((el) => el.textContent)).toEqual(["Tuned", "for", "speed"]);
  });

  it("renders inline elements when asked for a span", () => {
    const { container } = render(<MaskReveal as="span">Inline</MaskReveal>);
    expect(container.firstElementChild?.tagName).toBe("SPAN");
  });
});

describe("MaskRevealLines", () => {
  it("renders every line in order", () => {
    const { container } = render(<MaskRevealLines lines={["First line", "Second line"]} />);
    const readable = [...container.querySelectorAll(".sr-only")].map((el) => el.textContent);
    expect(readable).toEqual(["First line", "Second line"]);
  });
});
