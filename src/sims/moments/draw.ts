import type { Palette } from "@/components/lesson/palette";
import { FF, makePen } from "@/components/lesson/use-canvas";

/** A 2 m beam from x = −1 to +1 m, pivot at p, beam weight Wb at its centre, loads hung at x1, x2. */
export type Beam = { p: number; Wb: number; w1: number; x1: number; w2: number; x2: number };

export function moments(b: Beam) {
  const items = [
    { F: b.w1, x: b.x1 },
    { F: b.w2, x: b.x2 },
    { F: b.Wb, x: 0 },
  ];
  let cw = 0,
    acw = 0;
  for (const it of items) {
    const m = it.F * (it.x - b.p);
    if (m > 0) cw += m;
    else acw -= m;
  }
  return { cw, acw, net: cw - acw, pivotForce: b.w1 + b.w2 + b.Wb };
}

export function drawBeam(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, b: Beam) {
  const { seg, txt, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const M = moments(b);
  const k = (W - 120) / 2.2; // px per metre
  const cx = W / 2,
    py = H * 0.42;
  const pxp = cx + b.p * k;
  const tilt = Math.abs(M.net) < 0.02 ? 0 : Math.sign(M.net) * Math.min(0.2, 0.04 + Math.abs(M.net) * 0.02);
  // pivot
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.moveTo(pxp, py + 6);
  ctx.lineTo(pxp - 18, py + 40);
  ctx.lineTo(pxp + 18, py + 40);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  seg(pxp - 40, py + 40, pxp + 40, py + 40);
  // beam (rotated about the pivot)
  const P = (x: number) => ({ x: pxp + (x - b.p) * k * Math.cos(tilt), y: py + (x - b.p) * k * Math.sin(tilt) });
  const a = P(-1),
    e = P(1);
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.strokeStyle = C.mute;
  seg(a.x, a.y, e.x, e.y);
  ctx.lineCap = "butt";
  // scale marks
  ctx.lineWidth = 1;
  for (let x = -1; x <= 1.0001; x += 0.25) {
    const q = P(x);
    ctx.strokeStyle = C.bg;
    seg(q.x, q.y - 4, q.x, q.y + 4);
  }
  // loads
  const load = (F: number, x: number, col: string, name: string) => {
    if (F <= 0) return;
    const q = P(x);
    const top = q.y + 6,
      by = top + 36;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.5;
    seg(q.x, top, q.x, by);
    const s = 16 + Math.sqrt(F) * 4;
    ctx.fillStyle = col;
    ctx.fillRect(q.x - s / 2, by, s, s);
    txt(`${name} ${F} N`, q.x, by + s + 14, col, "center", "600 12px " + FF);
    txt(`${(x - b.p >= 0 ? "" : "−")}${Math.abs(x - b.p).toFixed(2)} m`, q.x, q.y - 18, C.mute, "center", "11px " + FF);
  };
  load(b.w1, b.x1, C.blue, "W₁");
  load(b.w2, b.x2, C.red, "W₂");
  if (b.Wb > 0) {
    const q = P(0);
    arrow(q.x, q.y, q.x, q.y + 50, C.ink, 2.5, true);
    txt(`beam ${b.Wb} N`, q.x + 6, q.y + 60, C.ink, "left", "12px " + FF);
  }
  txt("pivot", pxp, py + 54, C.ink, "center", "12px " + FF);
  txt(
    Math.abs(M.net) < 0.02 ? "Balanced: clockwise moments = anticlockwise moments" : M.net > 0 ? "Net clockwise moment: the beam turns clockwise" : "Net anticlockwise moment: the beam turns anticlockwise",
    12,
    18,
    Math.abs(M.net) < 0.02 ? C.ink : C.red,
    "left",
    "600 13px " + FF,
  );
}
