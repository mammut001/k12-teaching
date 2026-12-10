"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";
import { fm } from "@/lib/utils";

import { alpha, deg, plainText, rad } from "../_kit";
import { clock, dateText, decl, halfDay, KEY, latText } from "../yundong/sim";

/** Sun altitude and azimuth (degrees; azimuth from north, clockwise) at local solar time t. */
export function sunPos(lat: number, dec: number, t: number) {
  const h = rad(15 * (t - 12));
  const sa = Math.sin(rad(lat)) * Math.sin(rad(dec)) + Math.cos(rad(lat)) * Math.cos(rad(dec)) * Math.cos(h);
  const alt = deg(Math.asin(Math.max(-1, Math.min(1, sa))));
  const ca = Math.cos(rad(alt)) * Math.cos(rad(lat));
  let az: number;
  if (Math.abs(ca) < 1e-9) az = lat > 0 ? 180 : 0;
  else {
    const c = (Math.sin(rad(dec)) - Math.sin(rad(alt)) * Math.sin(rad(lat))) / ca;
    az = deg(Math.acos(Math.max(-1, Math.min(1, c))));
    if (h > 0) az = 360 - az;
  }
  return { alt, az };
}
export const noonAlt = (lat: number, dec: number) => 90 - Math.abs(lat - dec);
/** Sunrise azimuth from north (degrees), or null for polar day / night. */
export function riseAz(lat: number, dec: number) {
  const c = Math.sin(rad(dec)) / Math.cos(rad(lat));
  if (Math.abs(c) > 1) return null;
  return deg(Math.acos(c));
}
/** Gaokao wording: 正东/正南/… when (almost) exact, otherwise the quadrant (东北, 东南, 西南, 西北). */
export function dirName(az: number) {
  const a = ((az % 360) + 360) % 360;
  const exact = [
    [0, "正北"],
    [90, "正东"],
    [180, "正南"],
    [270, "正西"],
    [360, "正北"],
  ] as const;
  for (const [v, n] of exact) if (Math.abs(a - v) < 1.5) return n;
  return a < 90 ? "东北" : a < 180 ? "东南" : a < 270 ? "西南" : "西北";
}

export type GzCfg = { lat: number; n: number; t: number; h: number };
const START: GzCfg = { lat: 40, n: KEY.winter, t: 12, h: 30 };

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: GzCfg) {
  const { txt, seg, dot, arrow } = makePen(ctx, C);
  ctx.clearRect(0, 0, W, H);
  const dec = decl(c.n);
  const wide = W >= 640;
  const R = Math.min(wide ? W * 0.22 : W * 0.36, wide ? H * 0.4 : H * 0.22);
  const cx = wide ? W * 0.27 : W / 2,
    cy = wide ? H / 2 + 6 : R + 34;

  /* ── left: the sky seen from above (a polar plot of azimuth and altitude) ── */
  const P = (alt: number, az: number) => {
    const r = (R * (90 - alt)) / 90;
    return [cx + r * Math.sin(rad(az)), cy - r * Math.cos(rad(az))] as [number, number];
  };
  ctx.fillStyle = alpha(C.blue, 0.06);
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, 7);
  ctx.fill();
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 1;
  for (const a of [30, 60]) {
    ctx.beginPath();
    ctx.arc(cx, cy, (R * (90 - a)) / 90, 0, 7);
    ctx.stroke();
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, 7);
  ctx.stroke();
  ctx.strokeStyle = C.line;
  seg(cx - R, cy, cx + R, cy);
  seg(cx, cy - R, cx, cy + R);
  txt("北", cx, cy - R - 12, C.ink, "center", "bold 13px " + FF);
  txt("南", cx, cy + R + 13, C.ink, "center", "bold 13px " + FF);
  txt("东", cx + R + 12, cy, C.ink, "center", "bold 13px " + FF);
  txt("西", cx - R - 12, cy, C.ink, "center", "bold 13px " + FF);
  for (const a of [30, 60]) {
    const [x, y] = P(a, 315);
    txt(`${a}°`, x - 2, y - 7, C.mute, "center", "10px " + FF);
  }

  // the sun's path above the horizon
  const half = halfDay(c.lat, dec) / 15;
  const sun = "#e0902a";
  if (half > 0) {
    ctx.strokeStyle = sun;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    let first = true;
    for (let k = 0; k <= 240; k++) {
      const t = 12 - half + (2 * half * k) / 240;
      const s = sunPos(c.lat, dec, t);
      const [x, y] = P(Math.max(0, s.alt), s.az);
      if (first) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      first = false;
    }
    ctx.stroke();
    // hour ticks
    for (let t = Math.ceil(12 - half); t <= 12 + half; t += 2) {
      const s = sunPos(c.lat, dec, t);
      if (s.alt < 0) continue;
      const [x, y] = P(s.alt, s.az);
      dot(x, y, 2.6, sun);
      txt(String(t), x, y - 10, C.mute, "center", "10px " + FF);
    }
  }
  const s = sunPos(c.lat, dec, c.t);
  const up = s.alt > 0;
  if (up) {
    const [x, y] = P(s.alt, s.az);
    dot(x, y, 8, sun, C.ink);
    // shadow of a pole at the centre: opposite the sun, length cot(alt)
    const L = Math.min(R * 0.95, (R * 0.32) / Math.tan(rad(Math.max(s.alt, 2))));
    const sx = cx - L * Math.sin(rad(s.az)),
      sy = cy + L * Math.cos(rad(s.az));
    ctx.strokeStyle = alpha(C.ink, 0.75);
    ctx.lineWidth = 4;
    seg(cx, cy, sx, sy);
    dot(cx, cy, 4, C.red);
    txt("影子", (cx + sx) / 2 + 8, (cy + sy) / 2, C.ink, "left", "12px " + FF);
  } else {
    txt("太阳在地平线以下", cx, cy + R * 0.55, C.mute, "center", "13px " + FF);
  }
  const ra = riseAz(c.lat, dec);
  if (ra !== null && half > 0 && half < 12) {
    const [x, y] = P(0, ra);
    arrow(x + (x - cx) * 0.18, y + (y - cy) * 0.18, x, y, C.red, 1.8);
    txt("日出", x + (x - cx) * 0.24, y + (y - cy) * 0.24, C.red, "center", "12px " + FF);
  }
  txt("天空俯视图：圆心是天顶，圆周是地平线", cx, wide ? H - 16 : cy + R + 32, C.mute, "center", "11px " + FF);

  /* ── right: the noon cross-section, building and spacing ── */
  const bx = wide ? W * 0.56 : 20,
    bw = wide ? W * 0.42 : W - 40;
  const top = wide ? 40 : cy + R + 64,
    gy = wide ? H - 60 : H - 64;
  const Hn = noonAlt(c.lat, dec);
  const scale = Math.min((gy - top - 30) / c.h, bw / (c.h * 3.4));
  const bh = c.h * scale;
  const x0 = bx + 10;
  ctx.fillStyle = alpha(C.ink, 0.1);
  ctx.fillRect(bx, gy, bw, 8);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.4;
  seg(bx, gy, bx + bw, gy);
  // the sun is due south at noon if it is north of the direct ray, due north otherwise
  const sunSouth = c.lat >= dec; // the drawing always puts the sun on the left
  const ok = Hn > 0;
  ctx.fillStyle = alpha(C.blue, 0.35);
  ctx.fillRect(x0, gy - bh, 26, bh);
  ctx.strokeRect(x0, gy - bh, 26, bh);
  txt(`楼高 ${c.h} m`, x0, gy - bh - 36, C.ink, "left", "12px " + FF);
  if (ok) {
    const shadow = c.h / Math.tan(rad(Hn));
    const sp = shadow * scale;
    const fits = x0 + 26 + sp <= bx + bw - 30;
    const sEnd = fits ? x0 + 26 + sp : bx + bw - 30;
    // ray over the roof
    ctx.strokeStyle = sun;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    const back = Math.min(50, sp * 0.3);
    seg(x0 + 26 - back, gy - bh - back * Math.tan(rad(Hn)), sEnd, fits ? gy : gy - (x0 + 26 + sp - sEnd) * Math.tan(rad(Hn)));
    ctx.setLineDash([]);
    ctx.fillStyle = alpha(C.ink, 0.22);
    ctx.fillRect(x0 + 26, gy - 3, sEnd - x0 - 26, 6);
    if (fits) {
      ctx.fillStyle = alpha(C.red, 0.3);
      ctx.fillRect(sEnd, gy - bh * 0.8, 22, bh * 0.8);
      ctx.strokeStyle = C.red;
      ctx.strokeRect(sEnd, gy - bh * 0.8, 22, bh * 0.8);
      txt(`间距 ≥ ${fm(shadow)} m`, (x0 + 26 + sEnd) / 2, gy + 22, C.red, "center", "bold 12px " + FF);
    } else txt(`影长 ${fm(shadow)} m（超出画面）`, bx + bw / 2, gy + 22, C.red, "center", "bold 12px " + FF);
    // the angle at the tip of the shadow
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1;
    if (fits) {
      ctx.beginPath();
      ctx.arc(sEnd, gy, 26, Math.PI + 0.001, Math.PI + rad(Hn) * 1, false);
      ctx.stroke();
      txt(`H = ${fm(Hn)}°`, sEnd - 32, gy - 12, C.ink, "right", "12px " + FF);
    }
    // solar panel on the roof, tilted to face the noon sun
    const tilt = 90 - Hn;
    const px = x0 + 13,
      py = gy - bh - 3,
      pl = 24;
    ctx.strokeStyle = C.blue;
    ctx.lineWidth = 3;
    // low edge toward the sun (left), raised edge away from it, so the panel faces the noon sun
    seg(px - (pl / 2) * Math.cos(rad(tilt)), py, px + (pl / 2) * Math.cos(rad(tilt)), py - pl * Math.sin(rad(tilt)));
    plainText(ctx, `太阳在正${sunSouth ? "南" : "北"}方`, bx + bw - 4, top + 6, C.mute, "right", "12px " + FF);
  } else txt("这一天太阳不升起（极夜）", bx + bw / 2, (top + gy) / 2, C.mute, "center", "13px " + FF);
  txt("正午剖面：前排楼的影子与楼间距", bx + bw / 2, wide ? H - 16 : H - 14, C.mute, "center", "11px " + FF);
}

export type GzHandle = { go: (c: Partial<GzCfg>) => void };

export function GkGuangzhaoSim({ ref }: { ref?: React.Ref<GzHandle> }) {
  const [c, setC] = React.useState<GzCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<GzCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, c), [c]);
  const dec = decl(c.n);
  const Hn = noonAlt(c.lat, dec);
  const ra = riseAz(c.lat, dec);
  const half = halfDay(c.lat, dec) / 15;
  const s = sunPos(c.lat, dec, c.t);
  const polar = half <= 0 || half >= 12;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[640px] overflow-hidden rounded-lg border bg-background md:h-[460px]">
          <canvas ref={canvasRef} role="img" aria-label="左：天空俯视图，画出一天中太阳的位置和标杆影子；右：正午剖面，画出前排楼的影子、最小楼间距和太阳能板倾角" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">时间用地方时；不计大气折射和地形遮挡。日期按平年，直射点纬度在四个节气准确、中间按正弦近似。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <LabeledSlider label="纬度" ariaLabel="纬度" value={c.lat} display={latText(c.lat)} min={-60} max={60} step={1} onChange={(lat) => set({ lat })} />
        <LabeledSlider label="日期" ariaLabel="日期" value={c.n} display={dateText(c.n)} min={1} max={365} step={1} onChange={(n) => set({ n })} />
        <div className="flex flex-wrap gap-2">
          {[
            ["春分", KEY.spring],
            ["夏至", KEY.summer],
            ["秋分", KEY.autumn],
            ["冬至", KEY.winter],
          ].map(([l, n]) => (
            <Button key={l} size="sm" variant={c.n === n ? "fire" : "outline"} onClick={() => set({ n: n as number })}>
              {l}
            </Button>
          ))}
        </div>
        <LabeledSlider label="地方时" ariaLabel="地方时" value={c.t} display={clock(c.t)} min={0} max={24} step={0.25} onChange={(t) => set({ t })} />
        <LabeledSlider label="前排楼高" ariaLabel="楼高" value={c.h} display={`${c.h} m`} min={10} max={60} step={1} onChange={(h) => set({ h })} />
        <Readout
          cols={2}
          cells={[
            { label: "直射点", value: latText(dec), tone: "red" },
            { label: "正午太阳高度", value: Hn > 0 ? `${fm(Hn)}°` : "不升起", tone: "red" },
            { label: "日出方位", value: polar ? "—" : ra === null ? "—" : dirName(ra), tone: "blue" },
            { label: "昼长", value: half >= 12 ? "24 h" : half <= 0 ? "0 h" : `${fm(2 * half)} h`, tone: "blue" },
            { label: "此刻影子朝向", value: s.alt > 0 ? dirName(s.az + 180) : "—" },
            { label: "此刻影长 / 楼高", value: s.alt > 0.5 ? fm(1 / Math.tan(rad(s.alt))) : "—" },
            { label: "最小楼间距", value: Hn > 0 ? `${fm(c.h / Math.tan(rad(Hn)))} m` : "—" },
            { label: "太阳能板倾角", value: Hn > 0 ? `${fm(90 - Hn)}°` : "—" },
          ]}
        />
      </div>
    </div>
  );
}
