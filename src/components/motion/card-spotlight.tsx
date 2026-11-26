"use client";

import { useEffect } from "react";

/**
 * Pointer light that exists only on a card, never on the page.
 *
 * There used to be a soft violet glow trailing the pointer everywhere. It is
 * gone: the light now appears only while the pointer is over an element tagged
 * `.spotlight-card` (the packages, the service cards, the CTA panels), as a
 * pool under the pointer plus a lit stretch of the card's border that follows
 * it, the way zaqeraitweaks.net does it. The look lives in globals.css; this
 * only feeds the card its pointer position as `--mx` / `--my`.
 *
 * One listener on the document, one rAF per frame at most, and the write goes
 * to the hovered card alone, so a 120Hz mouse cannot restyle a card more than
 * once a frame. Skipped on touch-only devices and under `perf-lite`.
 */
export function CardSpotlight() {
  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return;
    if (document.documentElement.classList.contains("perf-lite")) return;

    let card: HTMLElement | null = null;
    let x = 0;
    let y = 0;
    let frame = 0;

    const write = () => {
      frame = 0;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${x - rect.left}px`);
      card.style.setProperty("--my", `${y - rect.top}px`);
    };

    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      const hovered = (event.target as Element | null)?.closest?.(".spotlight-card");
      card = hovered instanceof HTMLElement ? hovered : null;
      if (card && !frame) frame = requestAnimationFrame(write);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
