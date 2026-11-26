import { BootSkip } from "@/components/layout/boot-skip";

/** The POST lines, in order, and when each one prints (seconds from paint). */
const LINES: { label: string; value: string; at: number }[] = [
  { label: "CPU", value: "OK", at: 0.42 },
  { label: "MEMORY", value: "OK", at: 0.59 },
  { label: "GPU", value: "OK", at: 0.76 },
  { label: "NETWORK", value: "OK", at: 0.93 },
  { label: "AwayOS", value: "LOADED", at: 1.1 },
];

/** More dots than any line can show; the row clips the rest. */
const DOTS = ".".repeat(90);

/**
 * BIOS-style boot screen for the first page of a visit, after the one on
 * zaqeraitweaks.net: a POST log prints line by line, the Away A and name come
 * up under it with a loading bar, and the screen closes to a line across the
 * middle and is gone.
 *
 * It is server-rendered and timed entirely in CSS (`.boot` in globals.css), so
 * it paints with the first frame and cannot get stuck: if no script ever runs
 * it still plays out and hides itself. It only shows when the inline script in
 * the root layout has put `booting` on <html>, which it does on every full
 * page load and never for crawlers. Moving between pages inside the site does
 * not reload, so it does not replay there. A click or a key skips it (BootSkip).
 */
export function BootScreen() {
  return (
    <div aria-hidden="true" className="boot">
      <div className="boot-in">
        <div className="boot-log font-mono">
          <div style={{ "--d": "0.15s" } as React.CSSProperties}>
            <span className="boot-ok">AWAY TWEAKS BIOS</span>
            <span>v3.3 · POST</span>
          </div>
          {LINES.map((line) => (
            <div key={line.label} style={{ "--d": `${line.at}s` } as React.CSSProperties}>
              <span>{line.label}</span>
              <span className="boot-dots">{DOTS}</span>
              <span className="boot-ok boot-val">{line.value}</span>
            </div>
          ))}
          <span className="boot-cursor" />
        </div>

        <div className="boot-brand">
          {/* A plain img: it has to be ready with the first frame, and
              next/image would wrap it in a lazy loader. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/away-a-192.webp" alt="" width={84} height={84} className="boot-mark" />
          <div>
            <div className="boot-name font-display">AWAY TWEAKS</div>
            <div className="boot-sub font-mono">PC Optimization · AwayOS</div>
          </div>
        </div>

        <div className="boot-meter font-mono">
          <div className="boot-bar">
            <i />
          </div>
          <span className="boot-pct" />
        </div>
      </div>
      <span className="boot-skip font-mono">click to skip</span>
      <BootSkip />
    </div>
  );
}
