/** A cart pulling paper tape through a 50 Hz timer: a dot every 0.02 s, a counting point every 0.1 s. */
export const DOT = 0.02;
export const T = 0.1;
export const N_COUNT = 6; // intervals x1..x6
export const T_TOTAL = T * N_COUNT;

export type TapeParams = { v0: number; a: number };

export function stopTime(p: TapeParams) {
  return p.a < 0 && p.v0 > 0 ? -p.v0 / p.a : Infinity;
}

/** Position along the tape in metres at time t (the cart stays put after stopping). */
export function pos(p: TapeParams, t: number) {
  const ts = Math.min(t, stopTime(p));
  return p.v0 * ts + 0.5 * p.a * ts * ts;
}

export function vel(p: TapeParams, t: number) {
  return t >= stopTime(p) ? 0 : p.v0 + p.a * t;
}

export function spacings(p: TapeParams) {
  const xs: number[] = [];
  for (let i = 1; i <= N_COUNT; i++) xs.push(pos(p, i * T) - pos(p, (i - 1) * T));
  return xs; // metres
}

/** Successive-difference (逐差法) estimate of a from six spacings. */
export function aFromTape(xs: number[]) {
  return (xs[3] + xs[4] + xs[5] - xs[0] - xs[1] - xs[2]) / (9 * T * T);
}
