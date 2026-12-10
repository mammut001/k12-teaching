import type { Palette } from "./palette";
import { FF, makePen } from "./use-canvas";

export type Box = { x: number; y: number; w: number; h: number };

/**
 * Draw a small graph frame with gridlines, zero lines and tick labels.
 * Returns the data→pixel mappings for plotting inside the box.
 */
export function graph(
  ctx: CanvasRenderingContext2D,
  C: Palette,
  box: Box,
  xr: [number, number],
  yr: [number, number],
  o: { xl: string; yl: string; xs: number; ys: number; title?: string },
) {
  const { seg, txt } = makePen(ctx, C);
  const X = (t: number) => box.x + ((t - xr[0]) / (xr[1] - xr[0])) * box.w;
  const Y = (v: number) => box.y + box.h - ((v - yr[0]) / (yr[1] - yr[0])) * box.h;
  ctx.lineWidth = 1;
  const first = (lo: number, st: number) => Math.ceil(lo / st - 1e-9) * st;
  for (let t = first(xr[0], o.xs); t <= xr[1] + 1e-9; t += o.xs) {
    ctx.lineWidth = 1;
    ctx.strokeStyle = C.grid;
    seg(X(t), box.y, X(t), box.y + box.h);
    txt(String(+t.toFixed(2)), X(t), box.y + box.h + 12, C.mute, "center", "11px " + FF);
  }
  for (let v = first(yr[0], o.ys); v <= yr[1] + 1e-9; v += o.ys) {
    ctx.lineWidth = 1;
    ctx.strokeStyle = Math.abs(v) < 1e-9 ? C.mute : C.grid;
    seg(box.x, Y(v), box.x + box.w, Y(v));
    txt(String(+v.toFixed(2)), box.x - 5, Y(v), C.mute, "right", "11px " + FF);
  }
  ctx.lineWidth = 1;
  ctx.strokeStyle = C.mute;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  txt(o.yl, box.x + 6, box.y + 10, C.ink, "left", "600 12px " + FF);
  txt(o.xl, box.x + box.w - 4, box.y + box.h - 10, C.ink, "right", "600 12px " + FF);
  if (o.title) txt(o.title, box.x + box.w / 2, box.y - 10, C.ink, "center", "600 13px " + FF);
  return { X, Y };
}

/** Plot y=f(t) for t in [a,b] inside a clipped box. */
export function curve(
  ctx: CanvasRenderingContext2D,
  box: Box,
  X: (t: number) => number,
  Y: (v: number) => number,
  f: (t: number) => number,
  a: number,
  b: number,
  n = 200,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const t = a + ((b - a) * i) / n;
    if (i) ctx.lineTo(X(t), Y(f(t)));
    else ctx.moveTo(X(t), Y(f(t)));
  }
  ctx.stroke();
  ctx.restore();
}

/** Pointer position relative to an element, in CSS pixels. */
export function localPoint(e: { clientX: number; clientY: number }, el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}
