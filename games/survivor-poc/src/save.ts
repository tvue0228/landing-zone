import type { Lang } from './i18n';
import type { Mode } from './modes';

export interface ModeBest {
  /** Endless: longest survival. Waves: fastest victory (0 = not won yet). */
  time: number;
  kills: number;
}

export interface SaveData {
  best: Record<Mode, ModeBest>;
  lang?: Lang;
  muted: boolean;
}

const KEY = 'survivor-poc.save.v1';
const defaults = (): SaveData => ({
  best: { endless: { time: 0, kills: 0 }, waves: { time: 0, kills: 0 } },
  muted: false,
});

// localStorage can throw (private mode, blocked site data): always degrade to in-memory.
let memory: SaveData | null = null;

export function load(): SaveData {
  if (memory) return memory;
  const d = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    const p = (raw ? JSON.parse(raw) : {}) as Partial<SaveData>;
    memory = {
      lang: p.lang,
      muted: p.muted ?? d.muted,
      best: { endless: { ...d.best.endless, ...p.best?.endless }, waves: { ...d.best.waves, ...p.best?.waves } },
    };
  } catch {
    memory = d;
  }
  return memory;
}

export function save(patch: Partial<SaveData>): SaveData {
  memory = { ...load(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    /* storage unavailable: keep the in-memory copy */
  }
  return memory;
}
