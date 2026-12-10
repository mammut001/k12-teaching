import type { Palette } from "@/components/lesson/palette";
import { FF, makePen } from "@/components/lesson/use-canvas";

import { conc, VMAX, WINDOW, type Sample, type SimData } from "./model";

/** NO2 red-brown; brighter on the dark theme. Chosen from the page background so no extra theme token is needed. */
function gasRGB(C: Palette): [number, number, number] {
  const m = C.bg.match(/\d+(\.\d+)?/g)?.map(Number) ?? [255, 255, 255];
  const lum = (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255;
  return lum < 0.4 ? [217, 119, 63] : [165, 72, 26];
}
export const gasColor = (C: Palette, a = 1) => {
  const [r, g, b] = gasRGB(C);
  return `rgba(${r},${g},${b},${a})`;
};

const sig = (x: number, n = 3) => (isFinite(x) ? String(+x.toPrecision(n)) : "∞");

function niceStep(max: number, n = 4) {
  const raw = max / n;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}

/** The syringe in its water bath: gas colour follows c(NO2), dots follow the amounts in mol. */
export function drawSyringe(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, d: SimData) {
  const { txt } = makePen(ctx, C);
  const s = d.s,
    tc = s.T - 273.15;
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);

  const bx0 = 50,
    bx1 = W - 34,
    Lg = bx1 - 10 - bx0;
  const bh = Math.min(118, H * 0.44),
    cy = H * 0.47,
    by0 = cy - bh / 2,
    by1 = cy + bh / 2;
  const xp = bx0 + (Lg * s.V) / VMAX;

  // water bath, tinted blue when cold and warm when hot
  const dT = tc - 25;
  ctx.beginPath();
  ctx.roundRect(bx0 - 30, by0 - 26, bx1 - bx0 + 34, bh + 52, 12);
  ctx.save();
  ctx.globalAlpha = dT < 0 ? Math.min(0.3, (-dT / 25) * 0.3) : Math.min(0.55, (dT / 55) * 0.55);
  ctx.fillStyle = dT < 0 ? C.blue : C.track;
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 1;
  ctx.stroke();
  const bath = tc <= 10 ? "冰水浴" : tc >= 40 ? "热水浴" : "水浴";
  txt(`${bath} ${Math.round(tc)} ℃`, bx0 - 22, by1 + 14, C.ink, "left", "600 13px " + FF);
  const notes = [s.cat ? "已加催化剂" : "", s.nAr > 0 ? `Ar ${sig(s.nAr, 2)} mol（不参与反应，未画出）` : ""].filter(Boolean);
  if (notes.length) txt(notes.join(" · "), bx1 - 4, by1 + 14, C.ink, "right", "600 12px " + FF);

  // nozzle and cap
  ctx.fillStyle = C.panel;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(bx0 - 20, cy - 7, 20, 14, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = C.mute;
  ctx.beginPath();
  ctx.roundRect(bx0 - 27, cy - 10, 8, 20, 2);
  ctx.fill();

  // gas: absorbance grows with c(NO2), not with the amount
  const { cA } = conc(s);
  ctx.fillStyle = C.bg;
  ctx.fillRect(bx0, by0, bx1 - bx0, bh);
  ctx.fillStyle = gasColor(C, Math.min(0.9, 1 - Math.exp(-cA * 45)));
  ctx.fillRect(bx0, by0, xp - bx0, bh);

  // molecules
  const ix0 = bx0 + 8,
    ix1 = xp - 8,
    iy0 = by0 + 8,
    iy1 = by1 - 8;
  for (const m of d.dots) {
    const px = ix0 + m.u * Math.max(1, ix1 - ix0),
      py = iy0 + m.v * (iy1 - iy0);
    if (!m.b) {
      ctx.beginPath();
      ctx.arc(px, py, 4.6, 0, 7);
      ctx.fillStyle = gasColor(C);
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = C.bg;
      ctx.stroke();
    } else {
      const ox = Math.cos(m.a) * 3.6,
        oy = Math.sin(m.a) * 3.6;
      for (const k of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(px + k * ox, py + k * oy, 4, 0, 7);
        ctx.fillStyle = C.bg;
        ctx.fill();
        ctx.lineWidth = 1.3;
        ctx.strokeStyle = C.ink;
        ctx.stroke();
      }
    }
  }

  // barrel and volume scale
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(bx0, by0, bx1 - bx0, bh);
  ctx.fillStyle = C.ink;
  ctx.fillRect(bx1 - 2, by0 - 12, 4, bh + 24);
  for (const vv of [0.5, 1, 1.5, 2]) {
    const tx = bx0 + (Lg * vv) / VMAX;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tx, by0);
    ctx.lineTo(tx, by0 + 9);
    ctx.stroke();
    txt(`${vv} L`, tx, by0 - 12, C.mute, "center");
  }

  // piston and rod
  ctx.fillStyle = C.mute;
  ctx.fillRect(xp, by0 + 1, 9, bh - 2);
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.fillRect(xp + 9, cy - 5, W - xp - 9, 10);
  ctx.restore();

  // legend
  const ly = by1 + 44;
  ctx.beginPath();
  ctx.arc(bx0 - 18, ly, 4.6, 0, 7);
  ctx.fillStyle = gasColor(C);
  ctx.fill();
  txt("NO₂（红棕色）", bx0 - 9, ly, C.ink);
  const lx = bx0 + 104;
  for (const k of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(lx + k * 3.6, ly, 4, 0, 7);
    ctx.fillStyle = C.bg;
    ctx.fill();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = C.ink;
    ctx.stroke();
  }
  txt("N₂O₄（无色）", lx + 12, ly, C.ink);
  if (W > 520) txt("每个点约 0.001 mol", W - 12, ly, C.mute, "right");
}

/** Concentration–time and rate–time graphs, with a dashed mark at every change of conditions. */
export function drawGraphs(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, d: SimData) {
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  // On narrow screens the legend gets its own line under the title.
  const narrow = W < 560;
  const L = 54,
    Rm = 12,
    top1 = narrow ? 48 : 30,
    gap = narrow ? 64 : 46,
    bot = 26,
    titleY = narrow ? 34 : 16;
  const ph = (H - top1 - gap - bot) / 2;
  const t1 = Math.max(WINDOW, d.t),
    t0 = t1 - WINDOW;
  const X = (t: number) => L + ((t - t0) / WINDOW) * (W - L - Rm);
  const vis = d.hist.filter((h) => h.t >= t0 - 0.2);

  type Line = { get: (h: Sample) => number; col: string; dash: number[]; name: string };
  const panels: { top: number; title: string; unit: string; lines: Line[]; scale: number; floor: number }[] = [
    {
      top: top1,
      title: "浓度–时间图",
      unit: "c / mol·L⁻¹",
      lines: [
        { get: (h) => h.cA, col: gasColor(C), dash: [], name: "c(NO₂)" },
        { get: (h) => h.cB, col: C.blue, dash: [], name: "c(N₂O₄)" },
      ],
      scale: 1,
      floor: 0.01,
    },
    {
      top: top1 + ph + gap,
      title: "速率–时间图",
      unit: "v / 10⁻³ mol·L⁻¹·s⁻¹",
      lines: [
        { get: (h) => h.vf, col: C.red, dash: [], name: "v正" },
        { get: (h) => h.vr, col: C.blue, dash: [7, 5], name: "v逆" },
      ],
      scale: 1000,
      floor: 0.5,
    },
  ];

  for (const P of panels) {
    let mx = P.floor;
    for (const h of vis) for (const l of P.lines) mx = Math.max(mx, l.get(h) * P.scale);
    const step = niceStep(mx * 1.12);
    const ymax = Math.ceil((mx * 1.12) / step) * step;
    const Y = (v: number) => P.top + ph - (v / ymax) * ph;

    txt(P.title, narrow ? 8 : L, P.top - titleY, C.ink, "left", "600 13px " + FF);
    txt(P.unit, (narrow ? 8 : L) + 92, P.top - titleY, C.mute);
    let lx = W - Rm;
    for (const l of [...P.lines].reverse()) {
      ctx.font = "600 13px " + FF;
      const w = ctx.measureText(l.name).width;
      txt(l.name, lx, P.top - 16, l.col, "right", "600 13px " + FF);
      ctx.strokeStyle = l.col;
      ctx.lineWidth = 2.5;
      ctx.setLineDash(l.dash);
      seg(lx - w - 28, P.top - 16, lx - w - 6, P.top - 16);
      ctx.setLineDash([]);
      lx -= w + 40;
    }

    ctx.lineWidth = 1;
    for (let v = 0; v <= ymax + 1e-12; v += step) {
      ctx.strokeStyle = C.line;
      seg(L, Y(v), W - Rm, Y(v));
      txt(sig(v), L - 6, Y(v), C.mute, "right", "11px " + FF);
    }
    ctx.strokeStyle = C.ink;
    ctx.beginPath();
    ctx.moveTo(L, P.top);
    ctx.lineTo(L, P.top + ph);
    ctx.lineTo(W - Rm, P.top + ph);
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.rect(L, P.top - 2, W - Rm - L, ph + 4);
    ctx.clip();
    for (const l of P.lines) {
      ctx.strokeStyle = l.col;
      ctx.lineWidth = 2.4;
      ctx.setLineDash(l.dash);
      ctx.beginPath();
      vis.forEach((h, i) => {
        const px = X(h.t),
          py = Y(l.get(h) * P.scale);
        if (i) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  for (let t = Math.ceil(t0 / 5) * 5; t <= t1 + 1e-9; t += 5) {
    if (X(t) > W - Rm - 34) continue;
    txt(`${t}`, X(t), H - bot + 13, C.mute, "center", "11px " + FF);
  }
  txt("t / s", W - Rm, H - bot + 13, C.mute, "right", "11px " + FF);

  const rows: number[] = [];
  for (const e of d.marks.filter((m) => m.t >= t0 && m.t <= t1)) {
    const ex = X(e.t);
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    seg(ex, top1, ex, H - bot);
    ctx.setLineDash([]);
    ctx.font = "12px " + FF;
    const w = ctx.measureText(e.label).width;
    let row = 0;
    while (rows[row] !== undefined && rows[row] > ex - 4) row++;
    rows[row] = ex + w + 8;
    const right = ex + w + 6 > W - Rm;
    txt(e.label, right ? ex - 4 : ex + 4, top1 + 10 + row * 15, C.ink, right ? "right" : "left");
  }
}
