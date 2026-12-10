// 2NO2(g) ⇌ N2O4(g)   ΔH < 0
// Concentrations in mol/L, volume in L, temperature in K, time in s.
// K and ΔH follow real data (Kc ≈ 167 L/mol at 25 °C, ΔH ≈ −57 kJ/mol).
// The real reaction reaches equilibrium almost instantly, so the rate constants
// are slowed down to make the approach visible. Their temperature dependence
// (Arrhenius, Ea(reverse) − Ea(forward) = −ΔH) is kept, so heating speeds up
// both directions and the reverse one more.

export const R = 8.314;
export const T0 = 298.15;
export const DH = -57000; // J/mol for 2NO2 -> N2O4
export const K0 = 167; // L/mol at T0
export const EA_REV = 60000; // J/mol for N2O4 -> 2NO2, so Ea(forward) = 3 kJ/mol
export const KREV0 = 0.08; // s^-1 at T0, slowed for display
export const CAT_FACTOR = 10;
export const VMIN = 0.5;
export const VMAX = 2;
export const WINDOW = 30; // seconds shown on the graphs
const DOT_MOL = 0.001; // one drawn molecule ≈ 0.001 mol

export type ChemState = {
  nA: number; // mol NO2
  nB: number; // mol N2O4
  nAr: number; // mol Ar (inert)
  V: number; // L
  T: number; // K
  cat: boolean;
};

export const Kc = (T: number) => K0 * Math.exp((-DH / R) * (1 / T - 1 / T0));
export const kRev = (T: number, cat: boolean) =>
  KREV0 * Math.exp((-EA_REV / R) * (1 / T - 1 / T0)) * (cat ? CAT_FACTOR : 1);
export const kFwd = (T: number, cat: boolean) => Kc(T) * kRev(T, cat);

export const conc = (s: ChemState) => ({ cA: s.nA / s.V, cB: s.nB / s.V });

export function rates(s: ChemState) {
  const { cA, cB } = conc(s);
  return { vf: kFwd(s.T, s.cat) * cA * cA, vr: kRev(s.T, s.cat) * cB };
}

export function quotient(s: ChemState) {
  const { cA, cB } = conc(s);
  return cA > 0 ? cB / (cA * cA) : Infinity;
}

/** Total pressure in kPa: n (mol) · R · T / V (L) comes out in kPa directly. */
export const pressure = (s: ChemState) => ((s.nA + s.nB + s.nAr) * R * s.T) / s.V;

/** Equilibrium c(N2O4) for a total NO2-equivalent concentration cT: K(cT − 2x)² = x, smaller root. */
export function eqCB(cT: number, K: number) {
  const a = 4 * K,
    b = -(4 * K * cT + 1),
    c = K * cT * cT;
  return (-b - Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a);
}

export function equilibrate(s: ChemState): ChemState {
  const nTot = s.nA + 2 * s.nB;
  const cB = eqCB(nTot / s.V, Kc(s.T));
  return { ...s, nB: cB * s.V, nA: nTot - 2 * cB * s.V };
}

/** Advance s by dt seconds in place (explicit Euler with adaptive substeps). */
export function advance(s: ChemState, dt: number) {
  let left = dt;
  let guard = 0;
  while (left > 1e-12 && guard++ < 20000) {
    const kf = kFwd(s.T, s.cat),
      kr = kRev(s.T, s.cat);
    const cA = s.nA / s.V,
      cB = s.nB / s.V;
    const h = Math.min(left, 0.1 / (4 * kf * cA + kr + 1e-9), 0.02);
    let dB = (kf * cA * cA - kr * cB) * h * s.V;
    dB = Math.max(-s.nB, Math.min(dB, s.nA / 2));
    s.nB += dB;
    s.nA -= 2 * dB;
    left -= h;
  }
}

/** 25 ℃, 1 L, 0.04 mol of NO2 (as monomer) at equilibrium. */
export const BASE: ChemState = equilibrate({ nA: 0.04, nB: 0, nAr: 0, V: 1, T: T0, cat: false });

export type Snapshot = {
  t: number;
  cA: number;
  cB: number;
  vf: number;
  vr: number;
  K: number;
  Q: number;
  p: number;
  state: "eq" | "fwd" | "rev";
};

export function snapshot(s: ChemState, t: number): Snapshot {
  const { cA, cB } = conc(s);
  const { vf, vr } = rates(s);
  const rel = (vf - vr) / Math.max(vf, vr, 1e-12);
  return {
    t,
    cA,
    cB,
    vf,
    vr,
    K: Kc(s.T),
    Q: quotient(s),
    p: pressure(s),
    state: Math.abs(rel) < 0.01 ? "eq" : rel > 0 ? "fwd" : "rev",
  };
}

/* ---------- running simulation: history, event marks, drawn molecules ---------- */

export type Sample = { t: number; cA: number; cB: number; vf: number; vr: number };
export type Mark = { t: number; kind: string; from: number; label: string };
export type Dot = { b: boolean; u: number; v: number; du: number; dv: number; a: number; da: number };
export type SimData = { s: ChemState; t: number; hist: Sample[]; marks: Mark[]; dots: Dot[]; lastSample: number };

function newDot(b: boolean, u = Math.random(), v = Math.random()): Dot {
  const ang = Math.random() * Math.PI * 2;
  return { b, u, v, du: Math.cos(ang) * 0.35, dv: Math.sin(ang) * 0.35, a: Math.random() * 6.28, da: (Math.random() - 0.5) * 3 };
}

export function sample(d: SimData) {
  const { cA, cB } = conc(d.s);
  const { vf, vr } = rates(d.s);
  d.hist.push({ t: d.t, cA, cB, vf, vr });
  d.lastSample = d.t;
  while (d.hist.length && d.hist[0].t < d.t - WINDOW - 6) d.hist.shift();
  while (d.marks.length && d.marks[0].t < d.t - WINDOW - 6) d.marks.shift();
}

/** Add a vertical mark on the graphs. Dragging a slider keeps updating one mark instead of adding many. */
export function mark(d: SimData, kind: string, from: number, label: (from: number) => string) {
  const last = d.marks[d.marks.length - 1];
  if (last && last.kind === kind && d.t - last.t < 1.5 && (kind === "T" || kind === "V")) last.label = label(last.from);
  else d.marks.push({ t: d.t, kind, from, label: label(from) });
}

/** Keep one dot per ~0.001 mol: pair up NO2 into N2O4 or split them as the amounts change. */
export function syncDots(d: SimData) {
  const tA = Math.round(d.s.nA / DOT_MOL);
  const tB = Math.round(d.s.nB / DOT_MOL);
  const A = () => d.dots.filter((x) => !x.b);
  const B = () => d.dots.filter((x) => x.b);
  for (let guard = 0; guard < 200; guard++) {
    const a = A(),
      b = B();
    if (a.length >= tA + 2 && b.length < tB) {
      const [d1, d2] = a;
      d.dots = d.dots.filter((x) => x !== d1 && x !== d2);
      d.dots.push(newDot(true, (d1.u + d2.u) / 2, (d1.v + d2.v) / 2));
    } else if (a.length <= tA - 2 && b.length > tB) {
      const x = b[0];
      d.dots = d.dots.filter((y) => y !== x);
      d.dots.push(newDot(false, x.u, x.v), newDot(false, Math.min(1, x.u + 0.03), x.v));
    } else break;
  }
  let a = A(),
    b = B();
  while (a.length < tA) {
    d.dots.push(newDot(false));
    a = A();
  }
  while (a.length > tA) {
    const x = a[a.length - 1];
    d.dots = d.dots.filter((y) => y !== x);
    a = A();
  }
  while (b.length < tB) {
    d.dots.push(newDot(true));
    b = B();
  }
  while (b.length > tB) {
    const x = b[b.length - 1];
    d.dots = d.dots.filter((y) => y !== x);
    b = B();
  }
}

export function moveDots(d: SimData, dt: number) {
  for (const x of d.dots) {
    x.u += x.du * dt * 0.5;
    x.v += x.dv * dt;
    x.a += x.da * dt;
    if (x.u < 0) {
      x.u = -x.u;
      x.du = Math.abs(x.du);
    }
    if (x.u > 1) {
      x.u = 2 - x.u;
      x.du = -Math.abs(x.du);
    }
    if (x.v < 0) {
      x.v = -x.v;
      x.dv = Math.abs(x.dv);
    }
    if (x.v > 1) {
      x.v = 2 - x.v;
      x.dv = -Math.abs(x.dv);
    }
  }
}

/** Fresh 25 ℃ equilibrium with `warm` seconds of flat history so the graphs aren't empty. */
export function makeData(warm = 3): SimData {
  const d: SimData = { s: { ...BASE }, t: 0, hist: [], marks: [], dots: [], lastSample: -1 };
  sample(d);
  for (let i = 0; i < warm * 20; i++) {
    advance(d.s, 0.05);
    d.t += 0.05;
    sample(d);
  }
  syncDots(d);
  return d;
}
