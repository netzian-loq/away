/**
 * Example readings for the "Why it feels smoother" chart on the home page.
 *
 * ILLUSTRATIVE, and labelled as such on the page: these are not one client's
 * benchmark. They show the shape of what tuning changes (average up, and the
 * 1% and 0.1% lows up by much more, which is what removes the stutter), at
 * magnitudes in the range a full tune is aimed at. Change them freely; the
 * percentages and the drawn lines are all derived from these numbers.
 */
export interface GameReading {
  id: string;
  name: string;
  /** Frames per second: average, 1% low, 0.1% low. */
  stock: { avg: number; low1: number; low01: number };
  tuned: { avg: number; low1: number; low01: number };
}

export const FRAME_TIME_GAMES: GameReading[] = [
  {
    id: "fortnite",
    name: "Fortnite",
    stock: { avg: 246, low1: 121, low01: 76 },
    tuned: { avg: 402, low1: 289, low01: 214 },
  },
  {
    id: "valorant",
    name: "Valorant",
    stock: { avg: 384, low1: 188, low01: 112 },
    tuned: { avg: 618, low1: 431, low01: 306 },
  },
  {
    id: "cs2",
    name: "CS2",
    stock: { avg: 291, low1: 139, low01: 84 },
    tuned: { avg: 458, low1: 316, low01: 228 },
  },
];

/** Milliseconds a frame takes at a given frame rate. */
export function frameTimeMs(fps: number): number {
  return 1000 / fps;
}

/** Whole-number percentage change from `from` to `to`, signed. */
export function percentChange(from: number, to: number): number {
  return Math.round(((to - from) / from) * 100);
}

/** Small seeded PRNG, so the server and the browser draw the same lines. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A run of frame times for one game. Stock wanders around its average frame
 * time and spikes now and then toward its 1% and 0.1% lows, which is what a
 * stutter is; tuned sits near its own average with almost no spread.
 */
export function frameSeries(game: GameReading, kind: "stock" | "tuned", count = 140): number[] {
  const seed = [...game.id].reduce((sum, ch) => sum * 31 + ch.charCodeAt(0), kind === "stock" ? 7 : 13);
  const rand = mulberry32(seed);
  const r = game[kind];
  const base = frameTimeMs(r.avg);
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    if (kind === "tuned") {
      out.push(base * (1 + (rand() - 0.5) * 0.06));
      continue;
    }
    const roll = rand();
    if (roll < 0.035) out.push(frameTimeMs(r.low01) * (0.9 + rand() * 0.25));
    else if (roll < 0.11) out.push(frameTimeMs(r.low1) * (0.85 + rand() * 0.3));
    else out.push(base * (0.82 + rand() * 0.42));
  }
  return out;
}
