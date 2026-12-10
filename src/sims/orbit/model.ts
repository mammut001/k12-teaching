/** Earth with g = 9.8 m/s² at R = 6400 km, so GM = gR². Distances in metres, times in seconds. */
export const RE = 6.4e6;
export const GM = 9.8 * RE * RE;

export const circV = (r: number) => Math.sqrt(GM / r);
export const circT = (r: number) => 2 * Math.PI * Math.sqrt((r * r * r) / GM);
export const escV = (r: number) => Math.sqrt((2 * GM) / r);

export type Path = { pts: [number, number][]; dt: number; fate: "crash" | "orbit" | "escape" };

/** Newton's cannon: launch horizontally from r0 at speed v and integrate (velocity Verlet). */
export function cannon(v: number, r0 = RE * 1.03): Path {
  const dt = 20;
  let x = 0,
    y = r0,
    vx = v,
    vy = 0;
  const acc = (px: number, py: number) => {
    const r = Math.hypot(px, py),
      k = -GM / (r * r * r);
    return [k * px, k * py] as const;
  };
  let [ax, ay] = acc(x, y);
  const pts: [number, number][] = [[x, y]];
  let fate: Path["fate"] = "orbit";
  let angle = 0;
  for (let i = 0; i < 8000; i++) {
    x += vx * dt + 0.5 * ax * dt * dt;
    y += vy * dt + 0.5 * ay * dt * dt;
    const [nax, nay] = acc(x, y);
    vx += 0.5 * (ax + nax) * dt;
    vy += 0.5 * (ay + nay) * dt;
    ax = nax;
    ay = nay;
    pts.push([x, y]);
    const r = Math.hypot(x, y);
    if (r < RE) {
      fate = "crash";
      break;
    }
    if (r > RE * 25) {
      fate = "escape";
      break;
    }
    const a = Math.atan2(x, y);
    if (i > 10 && angle < 0 && a >= 0) break; // one full revolution
    angle = a;
  }
  return { pts, dt, fate };
}
