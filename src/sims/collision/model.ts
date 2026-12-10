/** Air-track collisions in one dimension. Positions in metres on a 2 m track. */
export type CMode = "collide" | "explode" | "wall";
export type Cfg = { mA: number; mB: number; uA: number; uB: number; e: number; E: number; m: number; u: number; hard: boolean };
export const TRACK = 2,
  W = 0.18;
export const K = { soft: 150, hard: 2400 };

export function collide(c: Cfg) {
  const s = c.mA + c.mB,
    P = c.mA * c.uA + c.mB * c.uB;
  return { vA: (P - c.mB * c.e * (c.uA - c.uB)) / s, vB: (P + c.mA * c.e * (c.uA - c.uB)) / s };
}
export function explode(c: Cfg) {
  const s = c.mA + c.mB;
  return { vA: -Math.sqrt((2 * c.E * c.mB) / (c.mA * s)), vB: Math.sqrt((2 * c.E * c.mA) / (c.mB * s)) };
}
const ke = (m: number, v: number) => 0.5 * m * v * v;

export type Snap = {
  xA: number;
  xB: number;
  vA: number;
  vB: number;
  done: boolean;
  hit: boolean;
  before: { pA: number; pB: number; kA: number; kB: number };
  after: { pA: number; pB: number; kA: number; kB: number };
};

/** State at time t for the two-cart modes. */
export function twoCarts(mode: "collide" | "explode", c: Cfg, t: number): Snap {
  let xA0 = 0.45,
    xB0 = 1.25,
    uA = c.uA,
    uB = c.uB,
    v = collide(c),
    tc = Infinity;
  if (mode === "explode") {
    xA0 = TRACK / 2 - W / 2;
    xB0 = TRACK / 2 + W / 2;
    uA = 0;
    uB = 0;
    v = explode(c);
    tc = 0.15;
  } else if (uA - uB > 1e-9) tc = (xB0 - xA0 - W) / (uA - uB);
  const before = { pA: c.mA * uA, pB: c.mB * uB, kA: ke(c.mA, uA), kB: ke(c.mB, uB) };
  const after = { pA: c.mA * v.vA, pB: c.mB * v.vB, kA: ke(c.mA, v.vA), kB: ke(c.mB, v.vB) };
  const at = (tt: number) => {
    if (tt <= tc) return { xA: xA0 + uA * tt, xB: xB0 + uB * tt, vA: uA, vB: uB, hit: false };
    const xa = xA0 + uA * tc,
      xb = xB0 + uB * tc;
    return { xA: xa + v.vA * (tt - tc), xB: xb + v.vB * (tt - tc), vA: v.vA, vB: v.vB, hit: true };
  };
  const out = (s: { xA: number; xB: number }) => s.xA - W / 2 < 0 || s.xB + W / 2 > TRACK || s.xA + W / 2 > TRACK || s.xB - W / 2 < 0;
  let s = at(t),
    done = false;
  if (out(s)) {
    // freeze at the moment the first cart reaches the end of the track
    let lo = 0,
      hi = t;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (out(at(mid))) hi = mid;
      else lo = mid;
    }
    s = at(lo);
    done = true;
  }
  return { ...s, done, before, after };
}

/** A cart bouncing elastically off a spring bumper at the right-hand end. */
export function wall(c: Cfg, t: number) {
  const k = c.hard ? K.hard : K.soft;
  const w = Math.sqrt(k / c.m),
    tau = Math.PI / w;
  const x0 = 0.5,
    xc = TRACK - 0.25 - W / 2; // front of the cart meets the bumper here
  const t0 = (xc - x0) / c.u;
  if (t < t0) return { x: x0 + c.u * t, v: c.u, F: 0, t0, tau, Fmax: c.u * Math.sqrt(k * c.m), done: false };
  if (t < t0 + tau) {
    const tt = t - t0;
    return { x: xc + (c.u / w) * Math.sin(w * tt), v: c.u * Math.cos(w * tt), F: c.u * Math.sqrt(k * c.m) * Math.sin(w * tt), t0, tau, Fmax: c.u * Math.sqrt(k * c.m), done: false };
  }
  const x = xc - c.u * (t - t0 - tau);
  return { x: Math.max(W / 2, x), v: -c.u, F: 0, t0, tau, Fmax: c.u * Math.sqrt(k * c.m), done: x <= W / 2 };
}
