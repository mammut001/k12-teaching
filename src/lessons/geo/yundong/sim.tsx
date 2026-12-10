"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";
import { fm } from "@/lib/utils";

import { alpha, deg, rad } from "../_kit";

export const TILT = 23.44; // 23°26′
/** Key dates (day of year, non-leap): 春分 3/21, 夏至 6/22, 秋分 9/23, 冬至 12/22. */
export const KEY = { spring: 80, summer: 173, autumn: 266, winter: 356 } as const;

/** Latitude of the direct ray, exact on the four key dates and sinusoidal between them. */
export function decl(n: number) {
  const { spring: a, summer: b, autumn: c, winter: d } = KEY;
  if (n >= a && n < b) return TILT * Math.sin(((n - a) / (b - a)) * (Math.PI / 2));
  if (n >= b && n < c) return TILT * Math.cos(((n - b) / (c - b)) * (Math.PI / 2));
  if (n >= c && n < d) return -TILT * Math.sin(((n - c) / (d - c)) * (Math.PI / 2));
  const m = n >= d ? n - d : n + 365 - d;
  return -TILT * Math.cos((m / (a + 365 - d)) * (Math.PI / 2));
}

/** Half of the daylight arc, in degrees of hour angle (0 = polar night, 180 = polar day). */
export function halfDay(lat: number, dec: number) {
  const x = -Math.tan(rad(lat)) * Math.tan(rad(dec));
  if (x >= 1) return 0;
  if (x <= -1) return 180;
  return deg(Math.acos(x));
}
export const dayLength = (lat: number, dec: number) => (2 * halfDay(lat, dec)) / 15;
export const noonAlt = (lat: number, dec: number) => 90 - Math.abs(lat - dec);
/** Local (mean solar) time at longitude lon when it is bjt o'clock in Beijing (120°E). */
export const localTime = (bjt: number, lon: number) => (((bjt + (lon - 120) / 15) % 24) + 24) % 24;
/** Longitude where it is local noon. */
export function noonLon(bjt: number) {
  const l = 120 + (12 - bjt) * 15;
  return ((((l + 180) % 360) + 360) % 360) - 180;
}

const MD = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export function dateText(n: number) {
  let d = n;
  for (let m = 0; m < 12; m++) {
    if (d <= MD[m]) return `${m + 1} 月 ${d} 日`;
    d -= MD[m];
  }
  return "12 月 31 日";
}
export const latText = (x: number) => (Math.abs(x) < 0.05 ? "0°" : `${fm(Math.abs(x))}°${x > 0 ? "N" : "S"}`);
export const lonText = (x: number) => (Math.abs(x) < 0.05 || Math.abs(Math.abs(x) - 180) < 0.05 ? `${fm(Math.abs(x))}°` : `${fm(Math.abs(x))}°${x > 0 ? "E" : "W"}`);
export const clock = (h: number) => {
  const m = Math.round((((h % 24) + 24) % 24) * 60);
  return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, "0")}`;
};

type View = "side" | "polar" | "year";
export type YdCfg = { view: View; n: number; bjt: number; lat: number; lon: number };
export const START: YdCfg = { view: "side", n: KEY.summer, bjt: 12, lat: 40, lon: 116 };

function drawSide(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: YdCfg) {
  const { txt, seg, arrow } = makePen(ctx, C);
  const dec = decl(c.n);
  const slim = W < 520;
  const R = Math.min(W * (slim ? 0.3 : 0.32), H * 0.38);
  const cx = W * (slim ? 0.52 : 0.44),
    cy = H * 0.5;
  // sun's rays from the right
  ctx.strokeStyle = alpha("#d99a00", 0.6);
  ctx.lineWidth = 1.5;
  for (let k = -3; k <= 3; k++) {
    const y = cy + (k * R) / 3.3;
    seg(W - 12, y, cx + Math.sqrt(Math.max(0, R * R - (y - cy) ** 2)) + 4, y);
  }
  txt("太阳光", W - 14, cy - R - 14, "#d99a00", "right", "600 13px " + FF);
  // earth: day half on the right, night half on the left
  ctx.fillStyle = alpha("#5aa0e0", 0.18);
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, 7);
  ctx.fill();
  ctx.fillStyle = alpha("#0b1d3a", 0.45);
  ctx.beginPath();
  ctx.arc(cx, cy, R, Math.PI / 2, (3 * Math.PI) / 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, 7);
  ctx.stroke();
  ctx.font = "700 16px " + FF;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("夜", cx - R * 0.55, cy - R * 0.1);
  txt("昼", cx + R * 0.55, cy - R * 0.1, C.ink, "center", "700 16px " + FF);
  // axis tilted toward the sun by the direct-ray latitude
  const N = { x: Math.sin(rad(dec)), y: -Math.cos(rad(dec)) };
  const P = { x: Math.cos(rad(dec)), y: Math.sin(rad(dec)) };
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.2;
  seg(cx - N.x * (R + 18), cy - N.y * (R + 18), cx + N.x * (R + 18), cy + N.y * (R + 18));
  txt("N", cx + N.x * (R + 30), cy + N.y * (R + 30), C.ink, "center", "700 14px " + FF);
  txt("S", cx - N.x * (R + 30), cy - N.y * (R + 30), C.ink, "center", "700 14px " + FF);
  const parallel = (phi: number, col: string, w: number, dash: number[] = []) => {
    const mx = cx + N.x * R * Math.sin(rad(phi)),
      my = cy + N.y * R * Math.sin(rad(phi));
    const h = R * Math.cos(rad(phi));
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.setLineDash(dash);
    seg(mx - P.x * h, my - P.y * h, mx + P.x * h, my + P.y * h);
    ctx.setLineDash([]);
    return { mx, my, h };
  };
  const names: [number, string][] = [
    [66.56, "北极圈"],
    [23.44, "北回归线"],
    [0, "赤道"],
    [-23.44, "南回归线"],
    [-66.56, "南极圈"],
  ];
  names.forEach(([phi, nm]) => {
    const p = parallel(phi, alpha(C.ink, 0.5), 1, phi === 0 ? [] : [4, 4]);
    txt(nm, p.mx - P.x * p.h - 6, p.my - P.y * p.h, C.mute, "right", "11px " + FF);
  });
  // the chosen latitude: daylight part yellow, night part dark
  const mx = cx + N.x * R * Math.sin(rad(c.lat)),
    my = cy + N.y * R * Math.sin(rad(c.lat));
  const h = R * Math.cos(rad(c.lat));
  const ax = mx - P.x * h,
    ay = my - P.y * h,
    bx = mx + P.x * h,
    by = my + P.y * h;
  // where the segment crosses the terminator (x = cx)
  const tx = Math.abs(bx - ax) < 1e-6 ? 0.5 : (cx - ax) / (bx - ax);
  const cut = Math.max(0, Math.min(1, tx));
  const kx = ax + (bx - ax) * cut,
    ky = ay + (by - ay) * cut;
  ctx.lineCap = "round";
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#0b1d3a";
  seg(ax, ay, kx, ky);
  ctx.strokeStyle = "#f2b705";
  seg(kx, ky, bx, by);
  txt(`${latText(c.lat)}`, bx + 8, by, C.red, "left", "700 13px " + FF);
  // the direct ray
  arrow(W - 20, cy, cx + R + 4, cy, C.red, 3, true);
  if (slim) txt(`直射点 ${latText(dec)}`, W - 6, cy + (by < cy ? 16 : -16), C.red, "right", "700 12px " + FF);
  else txt(`直射点 ${latText(dec)}`, cx + R + 12, cy + (by < cy ? 16 : -16), C.red, "left", "700 13px " + FF);
  txt(`${dateText(c.n)}   昼长 ${fm(dayLength(c.lat, dec))} h（${latText(c.lat)}）`, 12, 18, C.ink, "left", "600 13px " + FF);
  txt("线段在昼半球（右）的部分越长，昼越长（示意）", 12, H - 14, C.mute, "left", "11px " + FF);
}

function drawPolar(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: YdCfg) {
  const { txt, seg, dot, arrow } = makePen(ctx, C);
  const dec = decl(c.n);
  const south = c.lat < 0;
  const sgn = south ? -1 : 1;
  const R = Math.min(W * 0.42, H * 0.4);
  const cx = W / 2,
    cy = H * 0.47;
  const lam0 = noonLon(c.bjt);
  const pos = (lat: number, dLon: number) => {
    const r = (R * (90 - Math.abs(lat))) / 90;
    const a = rad(dLon);
    return { x: cx + sgn * r * Math.sin(a), y: cy + r * Math.cos(a) };
  };
  ctx.fillStyle = alpha("#f2d98a", 0.35);
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, 7);
  ctx.fill();
  // night region
  const lats = Array.from({ length: 91 }, (_, i) => sgn * i);
  ctx.fillStyle = alpha("#0b1d3a", 0.55);
  ctx.beginPath();
  const h0eq = halfDay(0, dec);
  for (let d = h0eq; d <= 360 - h0eq; d += 2) {
    const p = pos(0, d);
    if (d === h0eq) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  for (const la of lats) {
    const p = pos(la, 360 - halfDay(la, dec));
    ctx.lineTo(p.x, p.y);
  }
  for (const la of [...lats].reverse()) {
    const p = pos(la, halfDay(la, dec));
    ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
  ctx.fill();
  // parallels and meridians
  ctx.strokeStyle = alpha(C.ink, 0.4);
  ctx.lineWidth = 1;
  for (const la of [23.44, 66.56]) {
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, (R * (90 - la)) / 90, 0, 7);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, 7);
  ctx.stroke();
  for (let L = -180; L < 180; L += 30) {
    const d = L - lam0;
    const p = pos(0, d);
    ctx.strokeStyle = alpha(C.ink, 0.3);
    ctx.lineWidth = 1;
    seg(cx, cy, p.x, p.y);
    const q = pos(-sgn * 8, d);
    txt(lonText(L), q.x, q.y, C.ink, "center", "11px " + FF);
  }
  txt(south ? "S" : "N", cx + 8, cy - 8, C.ink, "left", "700 13px " + FF);
  // sun at the bottom, the noon meridian
  arrow(cx, H - 6, cx, cy + R + 6, "#d99a00", 3, true);
  txt("太阳光", cx + 8, H - 14, "#d99a00", "left", "600 12px " + FF);
  txt(`正午（12:00）的经线：${lonText(lam0)}`, 12, 18, C.ink, "left", "600 13px " + FF);
  txt(south ? "从南极上空看：地球顺时针自转" : "从北极上空看：地球逆时针自转", 12, 38, C.mute, "left", "12px " + FF);
  // the chosen place
  const pp = pos(c.lat, c.lon - lam0);
  dot(pp.x, pp.y, 6, C.red, "#ffffff");
  txt(`${latText(c.lat)} ${lonText(c.lon)}  地方时 ${clock(localTime(c.bjt, c.lon))}`, pp.x > cx ? pp.x - 10 : pp.x + 10, pp.y - 12, C.red, pp.x > cx ? "right" : "left", "700 12px " + FF);
}

function drawYear(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: YdCfg) {
  const { txt, seg, dot } = makePen(ctx, C);
  const box = { x: 56, y: 40, w: W - 112, h: H - 90 };
  const X = (n: number) => box.x + ((n - 1) / 364) * box.w;
  const Yd = (h: number) => box.y + box.h - (h / 24) * box.h;
  const Ya = (a: number) => box.y + box.h - (a / 90) * box.h;
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  for (let h = 0; h <= 24; h += 6) {
    ctx.strokeStyle = C.grid;
    seg(box.x, Yd(h), box.x + box.w, Yd(h));
    txt(String(h), box.x - 6, Yd(h), C.blue, "right", "11px " + FF);
    txt(String((h / 24) * 90), box.x + box.w + 6, Yd(h), C.red, "left", "11px " + FF);
  }
  txt("昼长 / h", box.x, box.y - 14, C.blue, "left", "600 12px " + FF);
  txt("正午太阳高度 / °", box.x + box.w, box.y - 14, C.red, "right", "600 12px " + FF);
  const marks: [number, string][] = [
    [KEY.spring, "春分"],
    [KEY.summer, "夏至"],
    [KEY.autumn, "秋分"],
    [KEY.winter, "冬至"],
  ];
  marks.forEach(([n, l]) => {
    ctx.strokeStyle = C.grid;
    seg(X(n), box.y, X(n), box.y + box.h);
    txt(l, X(n), box.y + box.h + 14, C.mute, "center", "11px " + FF);
  });
  const line = (f: (n: number) => number, Y: (v: number) => number, col: string) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let n = 1; n <= 365; n++) {
      const y = Y(f(n));
      if (n === 1) ctx.moveTo(X(n), y);
      else ctx.lineTo(X(n), y);
    }
    ctx.stroke();
  };
  line((n) => dayLength(c.lat, decl(n)), Yd, C.blue);
  line((n) => Math.max(0, noonAlt(c.lat, decl(n))), Ya, C.red);
  ctx.strokeStyle = alpha(C.ink, 0.6);
  ctx.setLineDash([3, 3]);
  seg(X(c.n), box.y, X(c.n), box.y + box.h);
  ctx.setLineDash([]);
  dot(X(c.n), Yd(dayLength(c.lat, decl(c.n))), 5, C.blue);
  dot(X(c.n), Ya(Math.max(0, noonAlt(c.lat, decl(c.n)))), 5, C.red);
  txt(`${latText(c.lat)} 一年中的昼长和正午太阳高度`, box.x + box.w / 2, 16, C.ink, "center", "600 13px " + FF);
}

export type YdHandle = { go: (c: Partial<YdCfg>) => void };

export function YundongSim({ ref }: { ref?: React.Ref<YdHandle> }) {
  const [c, setC] = React.useState<YdCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<YdCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => {
    ctx.clearRect(0, 0, W, H);
    return (c.view === "side" ? drawSide(ctx, W, H, C, c) : c.view === "polar" ? drawPolar(ctx, W, H, C, c) : drawYear(ctx, W, H, C, c));
  }, [c]);
  const dec = decl(c.n);
  const L = dayLength(c.lat, dec);
  const H = noonAlt(c.lat, dec);
  const rise = 12 - L / 2;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(420px,46vw,540px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="地球光照图：太阳直射点、昼夜半球、所选纬度的昼长" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">日期按平年；时间用地方时（平太阳时），不计大气折射，所以昼长与当地实际日出日落时刻略有差别。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="视图" value={c.view} onChange={(view) => set({ view })} options={[{ value: "side", label: "侧视光照图" }, { value: "polar", label: "极点上空俯视" }, { value: "year", label: "全年变化" }]} />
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
        <LabeledSlider label="地点纬度" ariaLabel="纬度" value={c.lat} display={latText(c.lat)} min={-90} max={90} step={1} onChange={(lat) => set({ lat })} />
        <LabeledSlider label="地点经度" ariaLabel="经度" value={c.lon} display={lonText(c.lon)} min={-180} max={180} step={1} onChange={(lon) => set({ lon })} />
        <LabeledSlider label="北京时间（120°E 地方时）" ariaLabel="北京时间" value={c.bjt} display={clock(c.bjt)} min={0} max={24} step={0.25} onChange={(bjt) => set({ bjt })} />
        <Readout
          cols={2}
          cells={[
            { label: "直射点纬度", value: latText(dec), tone: "red" },
            { label: "直射点经度", value: lonText(noonLon(c.bjt)), tone: "red" },
            { label: "当地昼长", value: L >= 24 ? "24 h（极昼）" : L <= 0 ? "0 h（极夜）" : `${fm(L)} h`, tone: "blue" },
            { label: "日出（地方时）", value: L >= 24 || L <= 0 ? "—" : clock(rise), tone: "blue" },
            { label: "正午太阳高度", value: H > 0 ? `${fm(H)}°` : "太阳不升起" },
            { label: "当地地方时", value: clock(localTime(c.bjt, c.lon)) },
          ]}
        />
      </div>
    </div>
  );
}
