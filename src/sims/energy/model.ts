/** A small block sliding along a track y(x) (metres) under gravity, optionally with friction. */
export const g = 10;
/** g used for each course: 人教版 takes 10, Edexcel IAL takes 9.81. */
export const gOf = (lang: "zh" | "ial") => (lang === "ial" ? 9.81 : 10);
export const XMAX = 10;

export type Track = { id: string; zh: string; en: string; y: (x: number) => number };
export const TRACKS: Track[] = [
  { id: "bowl", zh: "碗形", en: "Bowl", y: (x) => 0.16 * (x - 5) * (x - 5) },
  {
    id: "hill",
    zh: "坡道 + 小丘",
    en: "Ramp and hump",
    y: (x) => (x < 3 ? 5 * (1 - x / 3) ** 2 : 0) + 1.8 * Math.exp(-(((x - 6.2) / 0.9) ** 2)) + (x > 8.6 ? 3 * (x - 8.6) ** 2 : 0),
  },
];

export const slope = (tr: Track, x: number) => (tr.y(x + 1e-4) - tr.y(x - 1e-4)) / 2e-4;

export type EState = { x: number; dir: 1 | -1; v: number; Q: number; stopped: boolean };

/** Advance by dt using energy bookkeeping; friction does μ m g cosθ of work per metre of track. */
export function step(tr: Track, s: EState, E0: number, m: number, mu: number, dt: number, g = 10): EState {
  if (s.stopped) return s;
  let { x, dir, Q } = s;
  const sub = 20,
    h = dt / sub;
  let v = s.v;
  for (let i = 0; i < sub; i++) {
    const k = slope(tr, x),
      c = 1 / Math.sqrt(1 + k * k);
    const vv = Math.max(v, 0.05);
    let nx = x + dir * vv * c * h;
    nx = Math.max(0.02, Math.min(XMAX - 0.02, nx));
    const ds = Math.abs(nx - x) / c;
    const nQ = Q + mu * m * g * c * ds;
    const KE = E0 - nQ - m * g * tr.y(nx);
    if (KE <= 0) {
      // turning point: reverse, unless friction holds it (static check: tanθ ≤ μ)
      dir = dir === 1 ? -1 : 1;
      v = 0;
      if (Math.abs(k) <= mu + 1e-9 && mu > 0) return { x, dir, v: 0, Q, stopped: true };
      continue;
    }
    x = nx;
    Q = nQ;
    v = Math.sqrt((2 * KE) / m);
  }
  if (mu > 0 && v < 0.02 && Math.abs(slope(tr, x)) < 0.05) return { x, dir, v: 0, Q, stopped: true };
  return { x, dir, v, Q, stopped: false };
}
