export type Mode = "series" | "parallel" | "divider" | "emf";
export type Sensor = "fixed" | "ldr" | "ntc";
export type Circ = { E: number; R1: number; R2: number; r: number; R: number; sensor: Sensor; light: number; temp: number };

export const ldrR = (light: number) => 1000 * Math.pow(100, 1 - light); // 100 kΩ dark → 1 kΩ bright
export const ntcR = (T: number) => 10000 * Math.exp(3950 * (1 / (T + 273.15) - 1 / 298.15)); // 10 kΩ at 25 °C

export function solve(mode: Mode, c: Circ) {
  if (mode === "series") {
    const I = c.E / (c.R1 + c.R2);
    return { I, V1: I * c.R1, V2: I * c.R2, Rt: c.R1 + c.R2, I1: I, I2: I };
  }
  if (mode === "parallel") {
    const I1 = c.E / c.R1,
      I2 = c.E / c.R2;
    return { I: I1 + I2, I1, I2, V1: c.E, V2: c.E, Rt: (c.R1 * c.R2) / (c.R1 + c.R2) };
  }
  if (mode === "divider") {
    const R2 = c.sensor === "ldr" ? ldrR(c.light) : c.sensor === "ntc" ? ntcR(c.temp) : c.R2;
    const I = c.E / (c.R1 + R2);
    return { I, I1: I, I2: I, V1: I * c.R1, V2: I * R2, Rt: c.R1 + R2, R2 };
  }
  const I = c.E / (c.R + c.r);
  return { I, I1: I, I2: I, V1: I * c.R, V2: I * c.r, Rt: c.R + c.r, Pout: I * I * c.R, eta: c.R / (c.R + c.r) };
}

export const fmtR = (R: number) => (R >= 1000 ? `${+(R / 1000).toFixed(R >= 10000 ? 0 : 1)} kΩ` : `${+R.toFixed(1)} Ω`);
