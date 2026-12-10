export type Mode = 'endless' | 'waves';
export type Kind = 'basic' | 'fast' | 'tank';

export const MODES: readonly Mode[] = ['endless', 'waves'];

export interface Wave {
  basic: number;
  fast: number;
  tank: number;
  /** Seconds between spawns inside the wave. */
  interval: number;
}

/** Predefined waves: the win condition is clearing the last one. */
export const WAVES: readonly Wave[] = [
  { basic: 12, fast: 0, tank: 0, interval: 0.9 },
  { basic: 18, fast: 0, tank: 0, interval: 0.8 },
  { basic: 20, fast: 6, tank: 0, interval: 0.7 },
  { basic: 24, fast: 10, tank: 0, interval: 0.6 },
  { basic: 20, fast: 10, tank: 3, interval: 0.6 },
  { basic: 30, fast: 14, tank: 4, interval: 0.5 },
  { basic: 30, fast: 18, tank: 6, interval: 0.5 },
  { basic: 40, fast: 20, tank: 8, interval: 0.45 },
  { basic: 40, fast: 24, tank: 10, interval: 0.4 },
  { basic: 50, fast: 30, tank: 14, interval: 0.35 },
];

/** The next wave starts when the field is clear, or this long after the previous one started. */
export const WAVE_MAX_TIME = 40;
/** Enemy stats in Waves mode scale as if this many seconds had passed per wave. */
export const WAVE_DIFFICULTY_STEP = 18;
export const WAVES_SEED = 20251;

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fixed spawn order for a wave (0-based): counts are predefined, the order is a seeded shuffle. */
export function waveQueue(index: number): Kind[] {
  const w = WAVES[index];
  const q: Kind[] = [...Array<Kind>(w.basic).fill('basic'), ...Array<Kind>(w.fast).fill('fast'), ...Array<Kind>(w.tank).fill('tank')];
  const rnd = mulberry32(WAVES_SEED + index);
  for (let i = q.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [q[i], q[j]] = [q[j], q[i]];
  }
  return q;
}
