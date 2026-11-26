"use client";

import { useEffect } from "react";

/**
 * Lets a click or a key end the boot screen early. All it does is put
 * `boot-skip` on <html>; the stylesheet restarts the exit animation with no
 * delay. Without this the screen still finishes on its own timeline.
 */
export function BootSkip() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("booting")) return;
    // The screen is gone by BOOT_END_MS after navigation start (the CSS
    // timeline). Past that a skip would restart the exit animation and flash
    // the screen back, so the listeners are dropped and late events ignored.
    const BOOT_END_MS = 2600;
    const remove = () => {
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
    function skip() {
      if (performance.now() < BOOT_END_MS) root.classList.add("boot-skip");
      remove();
    }
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    const timer = window.setTimeout(remove, Math.max(0, BOOT_END_MS - performance.now()));
    return () => {
      window.clearTimeout(timer);
      remove();
    };
  }, []);

  return null;
}
