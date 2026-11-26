"use client";

import { useRef } from "react";
import { useScrollTrack } from "@/lib/use-scroll-track";
import type { TrackOptions } from "@/lib/scroll-engine";

/** Section top at the viewport top → section bottom at the viewport bottom. */
const RANGE: TrackOptions = { from: ["start", 0], to: ["end", 1], overscan: 0.3 };

interface ZoomWordProps {
  word: string;
  sub: string;
}

/**
 * Zoom-through word, after zaqeraitweaks.net: a tall section with a pinned
 * stage, and one huge word that starts filling the screen and pulls back to
 * its true size as you scroll through, while the violet light behind it
 * fades and the line underneath arrives at the end.
 *
 * Everything is written as custom properties on the pinned stage from the
 * scroll engine's single frame loop; the look is `.zoom-word` in globals.css.
 * Under `perf-lite` the engine hands over the finished state (progress 1), so
 * the word simply sits at rest with its line showing.
 */
export function ZoomWord({ word, sub }: ZoomWordProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);

  useScrollTrack(
    sectionRef,
    RANGE,
    (p) => {
      const pin = pinRef.current;
      if (!pin) return;
      // The zoom finishes at 62% of the way through, so the word holds still
      // at rest for the last stretch while its line arrives.
      const z = Math.min(1, p / 0.62);
      const e = 1 - Math.pow(1 - z, 3);
      pin.style.setProperty("--zs", (9 - 8 * e).toFixed(3));
      pin.style.setProperty("--zx", `${(35 + 30 * p).toFixed(1)}%`);
      pin.style.setProperty("--zf", (1 - e * 0.55).toFixed(3));
      pin.style.setProperty("--zo", Math.min(1, Math.max(0, (p - 0.58) / 0.2)).toFixed(3));
    },
    1,
  );

  return (
    <section ref={sectionRef} className="zoom-word" aria-label={`${word} ${sub}`}>
      <div ref={pinRef} className="zoom-word-pin">
        <div aria-hidden="true" className="zoom-word-fill" />
        <div>
          <p aria-hidden="true" className="zoom-word-word font-display">
            {word}
          </p>
          <p className="zoom-word-sub">{sub}</p>
        </div>
      </div>
    </section>
  );
}
