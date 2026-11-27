"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function format(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

/**
 * Time left on a sale, ticking each second. Empty on the server and on the
 * first client render (the two clocks would never agree to the second), then
 * filled in. When it reaches zero the page is refreshed from the server, which
 * by then prices the package at its regular price again.
 */
export function DealCountdown({ endsAt, className }: { endsAt: string; className?: string }) {
  const router = useRouter();
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const end = Date.parse(endsAt);
    let done = false;
    const tick = () => {
      const remaining = end - Date.now();
      setLeft(remaining);
      if (remaining <= 0 && !done) {
        done = true;
        router.refresh();
      }
    };
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [endsAt, router]);

  return (
    <span className={className} suppressHydrationWarning>
      Ends in <span className="font-mono tabular-nums">{left === null ? "--:--:--" : format(left)}</span>
    </span>
  );
}
