"use client";

import { domAnimation, LazyMotion, m } from "framer-motion";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}

// `m` + LazyMotion with the DOM animation feature set instead of `motion`:
// `motion.*` bundles every feature (drag, layout animation and the rest) into
// the client JS of each page, and these reveals only use in-view animation.
//
// The entrance is zaqeraitweaks.net's: a longer rise out of a soft blur that
// sharpens as it lands, on an expo-out ease. The filter is cleared to `none`
// once it has played, not left at blur(0px): any filter on an ancestor makes
// it the backdrop root for the blurred panels inside it, and holds a
// compositor layer for nothing.
export function Reveal({ children, delay = 0, className, y = 28 }: RevealProps) {
  return (
    <LazyMotion features={domAnimation}>
      <m.div
        className={className}
        initial={{ opacity: 0, y, filter: "blur(6px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
        viewport={{ once: true, amount: 0.12, margin: "0px 0px -6% 0px" }}
        transition={{ duration: 0.95, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}
