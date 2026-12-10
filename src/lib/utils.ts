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
