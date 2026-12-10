// 2NO2(g) ⇌ N2O4(g)   ΔH < 0
// Concentrations in mol/L, volume in L, temperature in K, time in s.
// K and ΔH follow real data (Kc ≈ 167 L/mol at 25 °C, ΔH ≈ −57 kJ/mol).
// The real reaction reaches equilibrium in microseconds, so the rate constants
// are slowed down to make the approach visible; their temperature dependence
// (Arrhenius, Ea(reverse) − Ea(forward) = −ΔH) is kept, so heating still speeds
// both directions up and the reverse one more.

export const R = 8.314;
export const T0 = 298.15;
export const DH = -57000; // J/mol for 2NO2 -> N2O4
export const K0 = 167; // L/mol at T0
export const EA_REV = 60000; // J/mol, N2O4 -> 2NO2 (so Ea forward = 3 kJ/mol)
export const KREV0 = 0.08; // s^-1 at T0 (slowed for display)
export const CAT_FACTOR = 10;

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

/** p in kPa: n (mol) · R · T / V (L) gives kPa directly. */
export const pressure = (s: ChemState) => ((s.nA + s.nB + s.nAr) * R * s.T) / s.V;

/** Equilibrium c(N2O4) for total NO2-equivalent concentration cT: K(cT − 2x)² = x, smaller root. */
export function eqCB(cT: number, K: number) {
  const a = 4 * K,
    b = -(4 * K * cT + 1),
    c = K * cT * cT;
  const d = Math.max(0, b * b - 4 * a * c);
  return (-b - Math.sqrt(d)) / (2 * a);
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
    const lam = 4 * kf * cA + kr + 1e-9;
    const h = Math.min(left, 0.1 / lam, 0.02);
    let dB = (kf * cA * cA - kr * cB) * h * s.V;
    dB = Math.max(-s.nB, Math.min(dB, s.nA / 2));
    s.nB += dB;
    s.nA -= 2 * dB;
    left -= h;
  }
}

export const BASE: ChemState = equilibrate({ nA: 0.04, nB: 0, nAr: 0, V: 1, T: T0, cat: false });
