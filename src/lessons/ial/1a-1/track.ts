import type { Palette } from "@/components/lesson/palette";
import { FF, makePen } from "@/components/lesson/use-canvas";

/** Simplified 400 m track: two 100 m straights and two 100 m semicircular bends, run anticlockwise, north up. */
export const R = 100 / Math.PI;
export const LAP = 400;
export const DT = 2;

export type TrackOpts = { s: boolean; c: boolean; v: boolean; dv: boolean };

export function at(d: number) {
  d = ((d % LAP) + LAP) % LAP;
  let x: number, y: number, dx: number, dy: number, f: number;
  if (d < 100) {
    x = d;
    y = 0;
    dx = 1;
    dy = 0;
  } else if (d < 200) {
    f = -Math.PI / 2 + (d - 100) / R;
    x = 100 + R * Math.cos(f);
    y = R + R * Math.sin(f);
    dx = -Math.sin(f);
    dy = Math.cos(f);
  } else if (d < 300) {
    x = 100 - (d - 200);
    y = 2 * R;
    dx = -1;
    dy = 0;
  } else {
    f = Math.PI / 2 + (d - 300) / R;
    x = R * Math.cos(f);
    y = R + R * Math.sin(f);
    dx = -Math.sin(f);
    dy = Math.cos(f);
  }
  return { x, y, dx, dy };
}

/** Position at distance d along the lap; a full lap ends back at the start. */
export const pos = (d: number) => (d >= LAP ? { x: 0, y: 0, dx: 1, dy: 0 } : at(d));

export const onBend = (d: number) => {
  const m = ((d % LAP) + LAP) % LAP;
  return d < LAP && ((m >= 100 && m < 200) || m >= 300);
};

/** Average acceleration over the next DT seconds at constant speed v. */
export function accel(d: number, v: number) {
  const a = at(d),
    b = at(d + v * DT);
  const v1: [number, number] = [v * a.dx, v * a.dy];
  const v2: [number, number] = [v * b.dx, v * b.dy];
  const dm = Math.hypot(v2[0] - v1[0], v2[1] - v1[1]);
  return { v1, v2, dm, a: dm / DT };
}

export function dirText(e: number, n: number) {
  if (Math.hypot(e, n) < 0.05) return "—";
  if (Math.abs(n) < 0.05) return e > 0 ? "正东" : "正西";
  if (Math.abs(e) < 0.05) return n > 0 ? "正北" : "正南";
  const a = (Math.atan2(Math.abs(n), Math.abs(e)) * 180) / Math.PI;
  return `${e > 0 ? "东" : "西"}偏${n > 0 ? "北" : "南"} ${a.toFixed(1)}°`;
}

function stadium(rad: number) {
  const p: [number, number][] = [];
  for (let i = 0; i <= 20; i++) p.push([i * 5, R - rad]);
  for (let i = 1; i <= 48; i++) {
    const f = -Math.PI / 2 + (Math.PI * i) / 48;
    p.push([100 + rad * Math.cos(f), R + rad * Math.sin(f)]);
  }
  for (let i = 1; i <= 20; i++) p.push([100 - i * 5, R + rad]);
  for (let i = 1; i <= 48; i++) {
    const f = Math.PI / 2 + (Math.PI * i) / 48;
    p.push([rad * Math.cos(f), R + rad * Math.sin(f)]);
  }
  return p;
}

export function drawTrack(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  C: Palette,
  dist: number,
  v: number,
  opt: TrackOpts,
) {
  const { seg, txt, arrow } = makePen(ctx, C);
  const x0 = -(R + 9),
    ww = 100 + 2 * (R + 9),
    wh = 2 * (R + 9);
  const s = Math.min((W - 32) / ww, (H - 60) / wh);
  const ox = (W - ww * s) / 2 - x0 * s,
    oy = H / 2 + R * s;
  const X = (x: number) => ox + x * s;
  const Y = (y: number) => oy - y * s;
  const poly = (p: [number, number][], close: boolean) => {
    ctx.beginPath();
    p.forEach((q, i) => (i ? ctx.lineTo(X(q[0]), Y(q[1])) : ctx.moveTo(X(q[0]), Y(q[1]))));
    if (close) ctx.closePath();
  };

  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.track;
  poly(stadium(R + 8), true);
  ctx.fill();
  ctx.fillStyle = C.field;
  poly(stadium(R - 1.5), true);
  ctx.fill();
  ctx.strokeStyle = C.lane;
  ctx.lineWidth = 1;
  for (let k = 0; k < 5; k++) {
    poly(stadium(R - 1.5 + k * 2.375), true);
    ctx.stroke();
  }
  ctx.lineWidth = 3;
  seg(X(0), Y(1.5), X(0), Y(-8));
  txt("起点 A", X(0), Y(-8) + 14, C.ink, "center", "600 13px " + FF);
  const marks: [number, number, number, number, number, number][] = [
    [100, 100, 0, 1.5, -8, 14],
    [200, 100, 2 * R, 2 * R - 1.5, 2 * R + 8, -14],
    [300, 0, 2 * R, 2 * R - 1.5, 2 * R + 8, -14],
  ];
  for (const m of marks) {
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.5;
    seg(X(m[1]), Y(m[3]), X(m[1]), Y(m[4]));
    txt(m[0] + " m", X(m[1]), Y(m[4]) + m[5], C.mute, "center");
  }

  const d = Math.min(dist, LAP);
  if (d > 0) {
    const p: [number, number][] = [];
    for (let u = 0; u < d; u += 2) {
      const q = at(u);
      p.push([q.x, q.y]);
    }
    const q = pos(d);
    p.push([q.x, q.y]);
    ctx.strokeStyle = C.red;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";
    poly(p, false);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  const q = pos(d),
    bx = X(q.x),
    by = Y(q.y);

  if (opt.c && Math.hypot(q.x, q.y) > 0.5) {
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = C.blue;
    ctx.lineWidth = 1.5;
    seg(X(0), Y(0), bx, Y(0));
    seg(bx, Y(0), bx, by);
    ctx.setLineDash([]);
    if (Math.abs(q.x) > 4) txt("东 " + q.x.toFixed(1) + " m", (X(0) + bx) / 2, Y(0) - 12, C.blue, "center");
    if (Math.abs(q.y) > 4) {
      const rt = bx > W / 2;
      txt("北 " + q.y.toFixed(1) + " m", bx + (rt ? -8 : 8), (Y(0) + by) / 2, C.blue, rt ? "right" : "left");
    }
  }
  if (opt.s && Math.hypot(q.x, q.y) > 0.5) {
    arrow(X(0), Y(0), bx, by, C.blue, 3, true);
    const mx = (X(0) + bx) / 2,
      my = (Y(0) + by) / 2,
      L = Math.hypot(bx - X(0), by - Y(0)),
      nx = -(by - Y(0)) / L,
      ny = (bx - X(0)) / L;
    txt("s = " + Math.hypot(q.x, q.y).toFixed(1) + " m", mx + nx * 16, my + ny * 16, C.blue, "center", "600 14px " + FF);
  }

  const kv = Math.max(5, Math.min(9, s * 1.5));
  if (opt.dv && d < LAP) {
    const A = accel(d, v);
    const t1x = bx + A.v1[0] * kv,
      t1y = by - A.v1[1] * kv,
      t2x = bx + A.v2[0] * kv,
      t2y = by - A.v2[1] * kv;
    ctx.setLineDash([5, 4]);
    arrow(bx, by, t2x, t2y, C.mute, 2, true);
    ctx.setLineDash([]);
    if (A.dm > 0.05) {
      arrow(t1x, t1y, t2x, t2y, C.ink, 2.5, true);
      txt("Δv", (t1x + t2x) / 2 + (t2x > t1x ? 0 : -14), (t1y + t2y) / 2 - 12, C.ink, "center", 'italic 600 15px "Times New Roman",serif');
    } else txt("Δv = 0", t1x, t1y + (q.dx !== 0 ? 16 : 0), C.ink, "center", "600 13px " + FF);
    txt("v₂", t2x + (A.v2[0] >= 0 ? 8 : -8), t2y + 10, C.mute, A.v2[0] >= 0 ? "left" : "right", "600 13px " + FF);
  }
  if ((opt.v || opt.dv) && d < LAP) {
    arrow(bx, by, bx + q.dx * v * kv, by - q.dy * v * kv, C.red, 3, true);
    txt(
      opt.dv ? "v₁" : "v",
      bx + q.dx * v * kv + q.dx * 12 + (q.dy !== 0 ? 10 : 0),
      by - q.dy * v * kv - q.dy * 12 - (q.dx !== 0 ? 11 : 0),
      C.red,
      "center",
      opt.dv ? "600 13px " + FF : 'italic 600 16px "Times New Roman",serif',
    );
  }
  ctx.beginPath();
  ctx.arc(bx, by, 7, 0, 7);
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = C.bg;
  ctx.stroke();

  const nx = W - 26,
    ny = 26;
  ctx.strokeStyle = C.ink;
  ctx.fillStyle = C.ink;
  ctx.lineWidth = 1.5;
  seg(nx, ny + 18, nx, ny - 6);
  ctx.beginPath();
  ctx.moveTo(nx, ny - 12);
  ctx.lineTo(nx - 5, ny - 3);
  ctx.lineTo(nx + 5, ny - 3);
  ctx.closePath();
  ctx.fill();
  txt("N", nx - 14, ny - 6, C.ink, "center", "600 13px " + FF);
}
