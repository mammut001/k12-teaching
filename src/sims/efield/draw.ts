import type { Palette } from "@/components/lesson/palette";
import { FF, makePen } from "@/components/lesson/use-canvas";

export const K = 9e9;
/** World is 1.0 m wide; charges in μC. */
export type Q = { x: number; y: number; q: number };
export type FOpts = { lines: boolean; equi: boolean };

export function field(qs: Q[], x: number, y: number) {
  let ex = 0,
    ey = 0,
    v = 0;
  for (const c of qs) {
    const dx = x - c.x,
      dy = y - c.y,
      r2 = Math.max(dx * dx + dy * dy, 1e-6),
      r = Math.sqrt(r2);
    const e = (K * c.q * 1e-6) / r2;
    ex += (e * dx) / r;
    ey += (e * dy) / r;
    v += (K * c.q * 1e-6) / r;
  }
  return { ex, ey, E: Math.hypot(ex, ey), V: v };
}

export function view(W: number, H: number) {
  const s = W; // px per metre
  return { s, hW: H / s };
}

export function drawField(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, qs: Q[], test: { x: number; y: number }, o: FOpts) {
  const { txt, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { s } = view(W, H);
  const P = (x: number, y: number) => ({ x: x * s, y: y * s });
  // equipotentials (marching squares on a coarse grid)
  if (o.equi) {
    const n = 4,
      cols = Math.ceil(W / n) + 1,
      rows = Math.ceil(H / n) + 1;
    const V: number[] = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) V.push(field(qs, (i * n) / s, (j * n) / s).V);
    const levels = [-4e5, -2e5, -1e5, -5e4, -2.5e4, 2.5e4, 5e4, 1e5, 2e5, 4e5];
    ctx.lineWidth = 1;
    ctx.strokeStyle = C.mute;
    ctx.setLineDash([3, 3]);
    for (const lv of levels) {
      ctx.beginPath();
      for (let j = 0; j < rows - 1; j++)
        for (let i = 0; i < cols - 1; i++) {
          const a = V[j * cols + i],
            b = V[j * cols + i + 1],
            c = V[(j + 1) * cols + i + 1],
            d = V[(j + 1) * cols + i];
          const pts: [number, number][] = [];
          const ed = (v1: number, v2: number, x1: number, y1: number, x2: number, y2: number) => {
            if ((v1 - lv) * (v2 - lv) < 0) {
              const t = (lv - v1) / (v2 - v1);
              pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
            }
          };
          const x0 = i * n,
            y0 = j * n;
          ed(a, b, x0, y0, x0 + n, y0);
          ed(b, c, x0 + n, y0, x0 + n, y0 + n);
          ed(c, d, x0 + n, y0 + n, x0, y0 + n);
          ed(d, a, x0, y0 + n, x0, y0);
          if (pts.length >= 2) {
            ctx.moveTo(pts[0][0], pts[0][1]);
            ctx.lineTo(pts[1][0], pts[1][1]);
          }
        }
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  // field lines from positive charges (or into negatives if there are none)
  if (o.lines) {
    const pos = qs.filter((c) => c.q > 0);
    const seeds = pos.length ? pos : qs.filter((c) => c.q < 0);
    const sign = pos.length ? 1 : -1;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.2;
    for (const c of seeds) {
      const n = Math.round(12 * Math.abs(c.q) / 2) || 6;
      for (let k = 0; k < n; k++) {
        const a = (2 * Math.PI * (k + 0.5)) / n;
        let x = c.x + (0.02 * Math.cos(a)),
          y = c.y + 0.02 * Math.sin(a);
        ctx.beginPath();
        ctx.moveTo(x * s, y * s);
        let mid: [number, number, number, number] | null = null;
        for (let st = 0; st < 700; st++) {
          const f = field(qs, x, y);
          if (f.E === 0) break;
          const h = 0.004;
          x += (sign * h * f.ex) / f.E;
          y += (sign * h * f.ey) / f.E;
          ctx.lineTo(x * s, y * s);
          if (st === 40) mid = [x * s, y * s, (sign * f.ex) / f.E, (sign * f.ey) / f.E];
          if (x < -0.05 || x > W / s + 0.05 || y < -0.05 || y > H / s + 0.05) break;
          if (qs.some((q) => q !== c && Math.hypot(q.x - x, q.y - y) < 0.015)) break;
        }
        ctx.stroke();
        if (mid) {
          const [mx, my, dx, dy] = mid;
          ctx.fillStyle = C.ink;
          ctx.beginPath();
          ctx.moveTo(mx + dx * 6, my + dy * 6);
          ctx.lineTo(mx - dx * 4 - dy * 4, my - dy * 4 + dx * 4);
          ctx.lineTo(mx - dx * 4 + dy * 4, my - dy * 4 - dx * 4);
          ctx.fill();
        }
      }
    }
  }
  // charges
  for (const c of qs) {
    const p = P(c.x, c.y);
    ctx.fillStyle = c.q > 0 ? C.red : C.blue;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 13, 0, 7);
    ctx.fill();
    txt(c.q > 0 ? "+" : "−", p.x, p.y, "#fff", "center", "700 18px " + FF);
    txt(`${c.q > 0 ? "+" : "−"}${Math.abs(c.q)} μC`, p.x, p.y + 26, c.q > 0 ? C.red : C.blue, "center", "600 12px " + FF);
  }
  // test charge and the force on it
  const f = field(qs, test.x, test.y);
  const tp = P(test.x, test.y);
  if (f.E > 0) {
    const L = Math.min(110, 18 * Math.log10(1 + f.E / 500));
    arrow(tp.x, tp.y, tp.x + (f.ex / f.E) * L, tp.y + (f.ey / f.E) * L, C.red, 3, true);
  }
  ctx.fillStyle = C.bg;
  ctx.beginPath();
  ctx.arc(tp.x, tp.y, 7, 0, 7);
  ctx.fill();
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2;
  ctx.stroke();
  txt("q", tp.x + 10, tp.y - 12, C.red, "left", 'italic 600 15px "Times New Roman",serif');
  txt("拖动电荷或试探电荷 q", 12, 16, C.mute, "left", "12px " + FF);
}
