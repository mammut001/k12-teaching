import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a number: integers without decimals, otherwise up to 2 decimals (1 above 10). */
export function fm(x: number): string {
  if (Math.abs(x - Math.round(x)) < 0.005) return String(Math.round(x));
  return Math.abs(x) < 10 ? String(+x.toFixed(2)) : String(+x.toFixed(1));
}

/** Replace a hyphen-minus with a real minus sign for display. */
export const minus = (s: string | number) => String(s).replace("-", "−");

const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** Scientific notation for display: 6.56×10⁵, −2.1×10⁻³; ordinary numbers stay plain. */
export function sci(x: number, d = 2): string {
  if (!Number.isFinite(x)) return String(x);
  if (x === 0) return "0";
  let e = Math.floor(Math.log10(Math.abs(x)));
  if (e >= -2 && e < 4) return minus(+x.toPrecision(d + 1));
  let m = +(x / 10 ** e).toFixed(d);
  if (Math.abs(m) >= 10) {
    m /= 10;
    e += 1;
  }
  const ex = String(e).replace("-", "⁻").replace(/\d/g, (c) => SUPS[+c]);
  return `${minus(m.toFixed(d))}×10${ex}`;
}
