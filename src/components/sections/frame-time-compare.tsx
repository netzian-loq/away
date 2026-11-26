"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Icon3d } from "@/components/ui/icon-3d";
import { cn } from "@/lib/utils";
import { FRAME_TIME_GAMES, frameSeries, frameTimeMs, percentChange, type GameReading } from "@/content/frame-time";

const W = 1000;
const H = 300;
const PAD_TOP = 18;
const PAD_BOTTOM = 14;

const VIEWS = [
  { id: "stock", label: "Stock", split: 1 },
  { id: "compare", label: "Compare", split: 0.5 },
  { id: "tuned", label: "Tuned", split: 0 },
] as const;

/** Frame times to SVG path data, on a shared millisecond scale. */
function toPath(series: number[], maxMs: number, smooth: boolean): string {
  const x = (i: number) => (i / (series.length - 1)) * W;
  const y = (ms: number) => H - PAD_BOTTOM - (ms / maxMs) * (H - PAD_TOP - PAD_BOTTOM);
  if (!smooth) return series.map((ms, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(ms).toFixed(1)}`).join("");
  let d = `M0 ${y(series[0]).toFixed(1)}`;
  for (let i = 1; i < series.length; i++) {
    const cx = (x(i - 1) + x(i)) / 2;
    d += `Q${x(i - 1).toFixed(1)} ${y(series[i - 1]).toFixed(1)} ${cx.toFixed(1)} ${((y(series[i - 1]) + y(series[i])) / 2).toFixed(1)}`;
  }
  return `${d}T${W} ${y(series[series.length - 1]).toFixed(1)}`;
}

function yFor(ms: number, maxMs: number) {
  return H - PAD_BOTTOM - (ms / maxMs) * (H - PAD_TOP - PAD_BOTTOM);
}

/** Counts from `from` to `to` once `run` turns true, eased out. */
function useCountUp(from: number, to: number, run: boolean, decimals = 0) {
  const [value, setValue] = useState(to);
  useEffect(() => {
    if (!run) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 900);
      const e = 1 - Math.pow(1 - k, 3);
      setValue(from + (to - from) * e);
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [from, to, run]);
  return value.toFixed(decimals);
}

function Reading({
  label,
  stock,
  tuned,
  unit,
  decimals = 0,
  run,
}: {
  label: string;
  stock: number;
  tuned: number;
  unit?: string;
  decimals?: number;
  run: boolean;
}) {
  const shown = useCountUp(stock, tuned, run, decimals);
  const change = percentChange(stock, tuned);
  return (
    <div className="flex items-start justify-between gap-4 border-t border-white/8 py-3.5 first:border-t-0">
      <div className="min-w-0">
        <div className="text-sm font-medium text-foreground">{label}</div>
        <span className="mt-1.5 inline-block rounded-md bg-[var(--electric-deep)] px-1.5 py-0.5 font-mono text-[11px] text-[oklch(0.82_0.1_290)] ring-1 ring-electric/25">
          {change > 0 ? "+" : ""}
          {change}%
        </span>
      </div>
      <div className="text-right">
        <div className="font-display text-2xl leading-none font-bold tabular-nums">
          {shown}
          {unit ? <span className="ml-0.5 text-xs font-medium text-muted-foreground">{unit}</span> : null}
        </div>
        <div className="mt-1.5 text-[11px] text-muted-foreground/80 tabular-nums line-through decoration-white/30">
          stock {stock.toFixed(decimals)}
        </div>
      </div>
    </div>
  );
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-xl bg-white/[0.03] p-1 ring-1 ring-white/8">
      {options.map((option) => {
        const on = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(option.id)}
            className={cn(
              "min-h-9 rounded-lg px-3.5 text-sm font-medium transition-[background,color,box-shadow] duration-300",
              on
                ? "bg-gradient-to-b from-[var(--electric-fill)] to-[var(--electric-deep)] text-[var(--on-electric)] shadow-[0_8px_20px_-10px_var(--electric-glow),inset_0_1px_0_rgb(255_255_255/0.14)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * "Why it feels smoother", after zaqeraitweaks.net: a frame-time trace for a
 * game, stock on one side of a draggable line and tuned on the other, with the
 * example readings beside it counting up when it comes into view.
 *
 * The data is illustrative and the section says so (see content/frame-time).
 * Lines are SVG drawn from a seeded series, so server and browser agree; the
 * split is a CSS clip on two stacked layers, which is what lets the Stock /
 * Compare / Tuned buttons glide the line instead of jumping it.
 */
export function FrameTimeCompare() {
  const [gameId, setGameId] = useState<string>(FRAME_TIME_GAMES[0].id);
  const [split, setSplit] = useState(0.5);
  const [dragging, setDragging] = useState(false);
  const [shown, setShown] = useState(false);
  const scopeRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const game = FRAME_TIME_GAMES.find((g) => g.id === gameId) as GameReading;

  const { stockPath, tunedPath, tunedArea, maxMs } = useMemo(() => {
    const stock = frameSeries(game, "stock");
    const tuned = frameSeries(game, "tuned");
    const max = Math.max(...stock) * 1.12;
    const tunedLine = toPath(tuned, max, true);
    return {
      stockPath: toPath(stock, max, false),
      tunedPath: tunedLine,
      tunedArea: `${tunedLine}L${W} ${H}L0 ${H}Z`,
      maxMs: max,
    };
  }, [game]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const view = split >= 0.99 ? "stock" : split <= 0.01 ? "tuned" : split === 0.5 ? "compare" : "custom";

  const splitFrom = (clientX: number) => {
    const rect = scopeRef.current?.getBoundingClientRect();
    if (!rect) return;
    setSplit(Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)));
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    splitFrom(event.clientX);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging) splitFrom(event.clientX);
  };
  const onPointerUp = () => setDragging(false);

  const onKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = event.shiftKey ? 0.2 : 0.05;
    if (event.key === "ArrowLeft") setSplit((s) => Math.max(0, s - step));
    else if (event.key === "ArrowRight") setSplit((s) => Math.min(1, s + step));
    else if (event.key === "Home") setSplit(0);
    else if (event.key === "End") setSplit(1);
    else return;
    event.preventDefault();
  };

  const pct = split * 100;
  const glide = dragging ? "" : "transition-[clip-path,left] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]";
  const guides = [frameTimeMs(game.stock.low1), frameTimeMs(game.stock.avg)];

  return (
    <div ref={rootRef} className="glass rounded-3xl p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div className="flex min-w-0 items-center gap-4">
          <Icon3d name="monitor" size={56} className="-my-2" />
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold sm:text-[1.7rem]">Why it feels smoother</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Drag the line. Stock frame times spike; a tuned PC holds them flat.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Segmented
            label="Game"
            options={FRAME_TIME_GAMES.map((g) => ({ id: g.id, label: g.name }))}
            value={gameId}
            onChange={setGameId}
          />
          <Segmented
            label="View"
            options={VIEWS.map((v) => ({ id: v.id, label: v.label }))}
            value={view as (typeof VIEWS)[number]["id"]}
            onChange={(id) => setSplit(VIEWS.find((v) => v.id === id)!.split)}
          />
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_17.5rem]">
        <div
          ref={scopeRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="relative h-64 cursor-ew-resize touch-pan-y overflow-hidden rounded-2xl bg-black/50 ring-1 ring-white/8 select-none sm:h-80"
        >
          {/* Reference lines, labelled in milliseconds. */}
          <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            {guides.map((ms) => (
              <line
                key={ms}
                x1="0"
                x2={W}
                y1={yFor(ms, maxMs)}
                y2={yFor(ms, maxMs)}
                stroke="rgb(255 255 255 / 0.07)"
                strokeDasharray="4 6"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          {guides.map((ms) => (
            <span
              key={ms}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 -translate-y-full pb-0.5 font-mono text-[10.5px] text-white/35"
              style={{ top: `${(yFor(ms, maxMs) / H) * 100}%` }}
            >
              {ms.toFixed(1)} ms
            </span>
          ))}

          {/* Stock, left of the line. */}
          <div aria-hidden="true" className={cn("absolute inset-0", glide)} style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}>
            <div
              className="absolute inset-0 transition-[clip-path] duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ clipPath: shown ? "inset(0 0 0 0)" : "inset(0 100% 0 0)" }}
            >
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-full w-full">
                <path d={stockPath} fill="none" stroke="rgb(255 255 255 / 0.78)" strokeWidth="1.4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
          </div>

          {/* Tuned, right of the line. */}
          <div aria-hidden="true" className={cn("absolute inset-0", glide)} style={{ clipPath: `inset(0 0 0 ${pct}%)` }}>
            <div
              className="absolute inset-0 transition-[clip-path] duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ clipPath: shown ? "inset(0 0 0 0)" : "inset(0 100% 0 0)" }}
            >
              <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_70%_100%,oklch(0.3_0.16_289/0.45),transparent_70%)]" />
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="relative h-full w-full">
                <defs>
                  <linearGradient id="ft-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.55 0.2 290)" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="oklch(0.55 0.2 290)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d={tunedArea} fill="url(#ft-area)" />
                <path d={tunedPath} fill="none" stroke="oklch(0.6 0.2 290 / 0.35)" strokeWidth="9" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                <path d={tunedPath} fill="none" stroke="oklch(0.8 0.13 290)" strokeWidth="2.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
          </div>

          <span className="pointer-events-none absolute top-3 left-3 rounded-lg bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-white/65">
            Stock frame time
          </span>
          <span className="pointer-events-none absolute top-3 right-3 rounded-lg bg-[var(--electric-deep)] px-2.5 py-1 text-xs font-medium text-[oklch(0.86_0.08_290)] ring-1 ring-electric/30">
            Away tuned
          </span>

          {/* The line and its handle. */}
          <div className={cn("pointer-events-none absolute inset-y-0 -translate-x-1/2", glide)} style={{ left: `${pct}%` }}>
            <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[oklch(0.85_0.08_290)] shadow-[0_0_14px_2px_oklch(0.55_0.2_290/0.8)]" />
            <button
              type="button"
              role="slider"
              aria-label="Drag to compare stock and tuned frame time"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(pct)}
              aria-valuetext={`${Math.round(pct)}% stock`}
              onKeyDown={onKey}
              className="pointer-events-auto absolute top-1/2 left-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full bg-[oklch(0.12_0.03_290)] ring-1 ring-[oklch(0.8_0.1_290/0.6)] shadow-[0_0_0_6px_oklch(0.4_0.18_290/0.18),0_0_28px_oklch(0.5_0.2_290/0.6)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true">
                <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
              </svg>
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-white/[0.02] px-4 py-2 ring-1 ring-white/8">
          <div className="flex items-center justify-between pt-2 pb-1">
            <span className="text-[13px] text-muted-foreground">Example readings</span>
            <span className="rounded-md bg-white/[0.05] px-2 py-0.5 text-xs font-medium ring-1 ring-white/10">{game.name}</span>
          </div>
          <Reading key={`${game.id}-avg`} label="Average FPS" stock={game.stock.avg} tuned={game.tuned.avg} run={shown} />
          <Reading
            key={`${game.id}-ft`}
            label="Frame time"
            stock={frameTimeMs(game.stock.avg)}
            tuned={frameTimeMs(game.tuned.avg)}
            unit="ms"
            decimals={2}
            run={shown}
          />
          <Reading key={`${game.id}-1`} label="1% low" stock={game.stock.low1} tuned={game.tuned.low1} run={shown} />
          <Reading key={`${game.id}-01`} label="0.1% low" stock={game.stock.low01} tuned={game.tuned.low01} run={shown} />
        </div>
      </div>

      <p className="mt-4 text-xs text-muted-foreground/70">
        Illustrative frame-time data, not a specific client&apos;s benchmark. Real results depend on your hardware and game.
      </p>
    </div>
  );
}
