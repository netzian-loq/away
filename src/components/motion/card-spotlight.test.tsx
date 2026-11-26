import { fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CardSpotlight } from "./card-spotlight";

describe("CardSpotlight", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("renders nothing of its own: no page-wide cursor layer", () => {
    const { container } = render(<CardSpotlight />);
    expect(container).toBeEmptyDOMElement();
  });

  it("feeds the hovered card its pointer position", () => {
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });
    render(
      <>
        <CardSpotlight />
        <div className="spotlight-card" data-testid="card">
          <span data-testid="inside">Pro Level</span>
        </div>
      </>,
    );
    const card = document.querySelector<HTMLElement>("[data-testid=card]")!;
    card.getBoundingClientRect = () => ({ left: 100, top: 50 }) as DOMRect;
    fireEvent.pointerMove(document.querySelector("[data-testid=inside]")!, { clientX: 160, clientY: 90 });
    expect(card.style.getPropertyValue("--mx")).toBe("60px");
    expect(card.style.getPropertyValue("--my")).toBe("40px");
  });
});
