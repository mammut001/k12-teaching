/** Piecewise straight-line motion: each segment may reset the velocity, then accelerates uniformly. */
export type Seg = { d: number; v?: number; a?: number };
export type Preset = { id: string; zh: string; en: string; segs: Seg[] };

export const T_END = 10;
const DT = 0.01;

export const PRESETS: Preset[] = [
  { id: "uniform", zh: "匀速前进", en: "Steady", segs: [{ d: 10, v: 3 }] },
  { id: "stopgo", zh: "走走停停", en: "Stop–go", segs: [{ d: 4, v: 3 }, { d: 3, v: 0 }, { d: 3, v: 4 }] },
  { id: "back", zh: "往返", en: "There and back", segs: [{ d: 5, v: 4 }, { d: 5, v: -4 }] },
  { id: "accel", zh: "匀加速起步", en: "Speeding up", segs: [{ d: 10, v: 0, a: 0.6 }] },
  { id: "brake", zh: "刹车", en: "Braking", segs: [{ d: 10, v: 6, a: -0.6 }] },
  { id: "updown", zh: "先加速后减速", en: "Up then down", segs: [{ d: 5, v: 0, a: 1 }, { d: 5, a: -1 }] },
  { id: "reverse", zh: "倒车再前进", en: "Reverse, then forward", segs: [{ d: 3, v: -2 }, { d: 7, v: 3 }] },
];

export type Model = { t: number[]; x: number[]; v: number[]; a: number[]; dist: number[]; xr: [number, number]; vr: [number, number] };

export function build(p: Preset): Model {
  const n = Math.round(T_END / DT);
  const t: number[] = [],
    x: number[] = [],
    v: number[] = [],
    a: number[] = [],
    dist: number[] = [];
  let si = 0,
    segStart = 0,
    cv = p.segs[0].v ?? 0,
    cx = 0,
    cd = 0;
  for (let i = 0; i <= n; i++) {
    const ti = i * DT;
    while (si < p.segs.length - 1 && ti >= segStart + p.segs[si].d - 1e-9) {
      segStart += p.segs[si].d;
      si++;
      if (p.segs[si].v !== undefined) cv = p.segs[si].v!;
    }
    const ai = p.segs[si].a ?? 0;
    t.push(ti);
    x.push(cx);
    v.push(cv);
    a.push(ai);
    dist.push(cd);
    const nv = cv + ai * DT;
    const dx = ((cv + nv) / 2) * DT;
    cx += dx;
    cd += Math.abs(dx);
    cv = nv;
  }
  const nice = (lo: number, hi: number, st: number): [number, number] => [Math.floor(lo / st) * st, Math.ceil(hi / st) * st];
  const xr = nice(Math.min(0, ...x) - 2, Math.max(...x) + 2, 5);
  const vr = nice(Math.min(0, ...v) - 1, Math.max(0, ...v) + 1, 1);
  return { t, x, v, a, dist, xr, vr };
}

export function at(m: Model, t: number) {
  const i = Math.max(0, Math.min(m.t.length - 1, Math.round(t / DT)));
  return { x: m.x[i], v: m.v[i], a: m.a[i], dist: m.dist[i] };
}
