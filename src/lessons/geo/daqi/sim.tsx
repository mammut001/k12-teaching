"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha, useTicker } from "../_kit";

type Mode = "layers" | "heat" | "loop";
type Lat = "low" | "mid" | "high";
type Loop = "basic" | "seaDay" | "seaNight" | "city";
export type DqCfg = { mode: Mode; lat: Lat; z: number; cloudy: boolean; night: boolean; loop: Loop };
export const START: DqCfg = { mode: "layers", lat: "mid", z: 10, cloudy: false, night: false, loop: "basic" };

/** Surface temperature (°C) and tropopause height (km) by latitude band — typical textbook values. */
export const LAT: Record<Lat, { name: string; T0: number; top: number }> = {
  low: { name: "低纬度", T0: 28, top: 17 },
  mid: { name: "中纬度", T0: 15, top: 11 },
  high: { name: "高纬度", T0: -5, top: 8 },
};

/** Schematic temperature profile: −6 °C/km in the troposphere, warming in the stratosphere, then the mesosphere and thermosphere. */
export function tempAt(lat: Lat, z: number) {
  const { T0, top } = LAT[lat];
  const Ttop = T0 - 6 * top;
  if (z <= top) return T0 - 6 * z;
  if (z <= 20) return Ttop;
  if (z <= 50) return Ttop + ((-2 - Ttop) * (z - 20)) / 30;
  if (z <= 85) return -2 + ((-90 + 2) * (z - 50)) / 35;
  return -90 + (60 * (z - 85)) / 25;
}
export function layerAt(lat: Lat, z: number) {
  if (z <= LAT[lat].top) return { name: "对流层", note: "气温随高度增加而递减（约每升高 100 米降低 0.6 ℃）；对流运动显著；云、雨、雪等天气现象都发生在这里。" };
  if (z <= 50) return { name: "平流层", note: "气温随高度增加而升高（臭氧吸收紫外线）；以水平运动为主，天气晴朗，适合航空飞行。" };
  return { name: "高层大气", note: "气压很低、空气稀薄；其中的电离层能反射无线电短波。" };
}

/** Clear and cloudy diurnal curves: lowest near sunrise (6 h), highest about 14 h. */
export function dayTemp(cloudy: boolean, h: number) {
  const mean = cloudy ? 16.5 : 18,
    amp = cloudy ? 3.5 : 8;
  const x = ((h % 24) + 24) % 24;
  const f = x >= 6 && x <= 14 ? -Math.cos((Math.PI * (x - 6)) / 8) : Math.cos((Math.PI * ((x - 14 + 24) % 24)) / 16);
  return mean + amp * f;
}

function drawLayers(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: DqCfg) {
  const { txt, seg, dot } = makePen(ctx, C);
  const box = { x: 54, y: 30, w: W - 54 - (W > 640 ? 210 : 20), h: H - 62 };
  const g = graph(ctx, C, box, [-100, 40], [0, 110], { xl: "气温 / ℃", yl: "高度 / km", xs: 20, ys: 10 });
  const top = LAT[c.lat].top;
  const band = (z1: number, z2: number, col: string, name: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(box.x + 1, g.Y(z2), box.w - 2, g.Y(z1) - g.Y(z2));
    txt(name, box.x + box.w - 8, (g.Y(z1) + g.Y(z2)) / 2, C.ink, "right", "600 13px " + FF);
  };
  band(0, top, alpha(C.blue, 0.1), "对流层");
  band(top, 50, alpha("#d98c2b", 0.1), "平流层");
  band(50, 110, alpha("#7b4fa0", 0.07), "高层大气");
  ctx.fillStyle = alpha("#2f8f6f", 0.18);
  ctx.fillRect(box.x + 1, g.Y(27), box.w * 0.4, g.Y(22) - g.Y(27));
  txt("臭氧层", box.x + 8, g.Y(24.5), "#2f8f6f", "left", "600 12px " + FF);
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let z = 0; z <= 110; z += 0.5) {
    const x = g.X(tempAt(c.lat, z)),
      y = g.Y(z);
    if (z) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  seg(box.x, g.Y(top), box.x + box.w, g.Y(top));
  ctx.setLineDash([]);
  txt(`对流层顶约 ${top} km`, g.X(-98), g.Y(top) - 9, C.mute, "left", "11px " + FF);
  const T = tempAt(c.lat, c.z);
  ctx.strokeStyle = alpha(C.ink, 0.6);
  ctx.setLineDash([2, 3]);
  seg(box.x, g.Y(c.z), g.X(T), g.Y(c.z));
  seg(g.X(T), g.Y(c.z), g.X(T), box.y + box.h);
  ctx.setLineDash([]);
  dot(g.X(T), g.Y(c.z), 6, C.red);
  txt(`${fm(T)} ℃`, g.X(T) + 9, g.Y(c.z) - 10, C.red, "left", "600 12px " + FF);
  if (W > 640) {
    const x = box.x + box.w + 22;
    const L = layerAt(c.lat, c.z);
    txt(`${c.z} km：${L.name}`, x, 50, C.ink, "left", "600 14px " + FF);
    const words = L.note.split(/(?<=；|。)/);
    words.forEach((w, i) => txt(w, x, 76 + i * 20, C.mute, "left", "12px " + FF));
  }
}

function drawHeat(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: DqCfg) {
  const { txt, arrow, dot } = makePen(ctx, C);
  const sh = Math.round(H * 0.56);
  const ground = sh - 30;
  // sky and atmosphere band
  ctx.fillStyle = c.night ? alpha("#0b1d3a", 0.22) : alpha("#5aa0e0", 0.1);
  ctx.fillRect(0, 0, W, sh);
  ctx.fillStyle = alpha(C.blue, 0.08);
  ctx.fillRect(0, 70, W, ground - 70);
  txt("大气", 12, 84, C.blue, "left", "600 12px " + FF);
  ctx.fillStyle = alpha("#8a6a3a", 0.4);
  ctx.fillRect(0, ground, W, sh - ground);
  txt("地面", 12, ground + 15, C.ink, "left", "600 12px " + FF);
  const sx = W * 0.14;
  if (!c.night) {
    dot(sx, 34, 18, "#f2b705");
    txt("太阳", sx + 26, 34, C.ink, "left", "600 12px " + FF);
  } else txt("夜晚：没有太阳辐射", 12, 34, C.ink, "left", "600 13px " + FF);
  if (c.cloudy) {
    ctx.fillStyle = alpha(C.mute, 0.55);
    for (const [x, r] of [[W * 0.36, 26], [W * 0.42, 32], [W * 0.49, 24], [W * 0.6, 22], [W * 0.66, 28]] as const) {
      ctx.beginPath();
      ctx.arc(x, 110, r, 0, 7);
      ctx.fill();
    }
    txt("云层", W * 0.42, 110, C.ink, "center", "600 12px " + FF);
  }
  const yellow = "#d99a00";
  if (!c.night) {
    arrow(sx + 10, 52, W * 0.3, ground - 6, yellow, c.cloudy ? 4 : 8, true);
    txt("① 太阳辐射（短波）", W * 0.2, ground - 60, yellow, "left", "600 12px " + FF);
    arrow(W * 0.4, c.cloudy ? 136 : 98, W * 0.46, 30, yellow, c.cloudy ? 6 : 2, true);
    txt(c.cloudy ? "云层反射很强" : "大气的削弱作用", W * 0.47, 40, yellow, "left", "12px " + FF);
  }
  // ground radiation (up) and back radiation (down)
  const wave = (x: number, y1: number, y2: number, col: string, w: number) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const y = y1 + ((y2 - y1) * i) / 40;
      const xx = x + Math.sin(i * 0.9) * 5;
      if (i) ctx.lineTo(xx, y);
      else ctx.moveTo(xx, y);
    }
    ctx.stroke();
    arrow(x, y2 + (y2 > y1 ? -10 : 10), x, y2, col, w);
  };
  const xr = W * 0.66;
  wave(xr, ground - 4, 140, C.red, 3);
  txt("② 地面辐射（长波）", xr + 12, ground - 40, C.red, "left", "600 12px " + FF);
  wave(xr + 60, 150, ground - 4, "#b0402a", c.cloudy ? 4 : 1.6);
  txt(c.cloudy ? "③ 大气逆辐射强" : "③ 大气逆辐射弱", xr + 72, 168, "#b0402a", "left", "600 12px " + FF);
  txt("保温作用", xr + 72, 186, "#b0402a", "left", "12px " + FF);

  // diurnal curves
  const box = { x: 54, y: sh + 34, w: W - 80, h: H - sh - 62 };
  const g = graph(ctx, C, box, [0, 24], [0, 30], { xl: "时刻 / h", yl: "气温 / ℃", xs: W > 520 ? 2 : 4, ys: 10, title: "一天中的气温变化" });
  for (const cl of [false, true]) {
    ctx.strokeStyle = cl === c.cloudy ? (cl ? C.mute : C.red) : alpha(cl ? C.mute : C.red, 0.35);
    ctx.lineWidth = cl === c.cloudy ? 2.8 : 1.5;
    ctx.beginPath();
    for (let h = 0; h <= 24; h += 0.1) {
      const x = g.X(h),
        y = g.Y(dayTemp(cl, h));
      if (h) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  txt("晴天", g.X(14), g.Y(dayTemp(false, 14)) - 10, C.red, "center", "600 12px " + FF);
  txt("阴天", g.X(19), g.Y(dayTemp(true, 19)) - 12, C.mute, "center", "600 12px " + FF);
  ctx.fillStyle = alpha(C.ink, 0.06);
  if (c.night) {
    ctx.fillRect(g.X(0), box.y, g.X(6) - g.X(0), box.h);
    ctx.fillRect(g.X(18), box.y, g.X(24) - g.X(18), box.h);
  } else ctx.fillRect(g.X(6), box.y, g.X(18) - g.X(6), box.h);
}

const LOOP: Record<Loop, { warm: "L" | "R"; left: string; right: string; title: string }> = {
  basic: { warm: "L", left: "A（受热）", right: "B（冷却）", title: "地面冷热不均" },
  seaDay: { warm: "R", left: "海洋", right: "陆地", title: "海陆风：白天" },
  seaNight: { warm: "L", left: "海洋", right: "陆地", title: "海陆风：夜晚" },
  city: { warm: "L", left: "城市（热岛）", right: "郊区", title: "城市热岛环流" },
};

function drawLoop(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: DqCfg, t: number) {
  const { txt, arrow } = makePen(ctx, C);
  const L = LOOP[c.loop];
  const ground = H - 60;
  const xa = W * 0.27,
    xb = W * 0.73;
  const xw = L.warm === "L" ? xa : xb,
    xc = L.warm === "L" ? xb : xa;
  // ground strip
  const sea = c.loop === "seaDay" || c.loop === "seaNight";
  ctx.fillStyle = sea ? alpha(C.blue, 0.3) : alpha("#8a6a3a", 0.35);
  ctx.fillRect(0, ground, W / 2, H - ground);
  ctx.fillStyle = alpha("#8a6a3a", 0.35);
  ctx.fillRect(W / 2, ground, W / 2, H - ground);
  if (c.loop === "city") {
    ctx.fillStyle = alpha(C.ink, 0.35);
    for (let i = 0; i < 6; i++) ctx.fillRect(xa - 70 + i * 24, ground - 20 - ((i * 37) % 30), 16, 20 + ((i * 37) % 30));
  }
  txt(L.left, xa, ground + 22, C.ink, "center", "600 14px " + FF);
  txt(L.right, xb, ground + 22, C.ink, "center", "600 14px " + FF);
  txt(L.title, 12, 18, C.ink, "left", "600 14px " + FF);
  txt("热", xw, ground + 42, C.red, "center", "700 13px " + FF);
  txt("冷", xc, ground + 42, C.blue, "center", "700 13px " + FF);
  // isobaric surfaces: near the ground they sag over the warm place, aloft they bulge up over it
  const bump = (x: number, x0: number) => Math.exp(-(((x - x0) / (W * 0.16)) ** 2));
  const surf = (y0: number, s: number) => (x: number) => y0 + s * 22 * (bump(x, xw) - bump(x, xc));
  const levels = [
    { f: surf(ground - 60, 1), lab: "" },
    { f: surf(ground - 100, 1), lab: "" },
    { f: surf(90, -1), lab: "" },
    { f: surf(130, -1), lab: "" },
  ];
  ctx.strokeStyle = alpha(C.ink, 0.55);
  ctx.lineWidth = 1.4;
  levels.forEach((l) => {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 4) {
      if (x) ctx.lineTo(x, l.f(x));
      else ctx.moveTo(x, l.f(x));
    }
    ctx.stroke();
  });
  txt("等压面", W - 8, levels[0].f(W - 8) - 9, C.mute, "right", "11px " + FF);
  const lab = (x: number, y: number, hi: boolean) => txt(hi ? "高压" : "低压", x, y, hi ? C.red : C.blue, "center", "700 15px " + FF);
  lab(xw, ground - 30, false);
  lab(xc, ground - 30, true);
  lab(xw, 60, true);
  lab(xc, 60, false);
  // circulation arrows
  const yUp = 150,
    yLow = ground - 40;
  arrow(xw, yLow - 10, xw, yUp + 20, C.red, 3, true);
  arrow(xc, yUp + 20, xc, yLow - 10, C.blue, 3, true);
  arrow(xc + (xw > xc ? 40 : -40), ground - 14, xw + (xw > xc ? -40 : 40), ground - 14, C.ink, 3.5, true);
  arrow(xw + (xw > xc ? -40 : 40), 30 + 140 - 40, xc + (xw > xc ? 40 : -40), 30 + 140 - 40, C.mute, 2.5, true);
  txt("上升", xw + 10, (yUp + yLow) / 2, C.red, "left", "600 12px " + FF);
  txt("下沉", xc + 10, (yUp + yLow) / 2, C.blue, "left", "600 12px " + FF);
  // moving parcels around the loop
  const loopPts = (s: number) => {
    const x1 = Math.min(xw, xc),
      x2 = Math.max(xw, xc);
    const per = 2 * (x2 - x1) + 2 * (yLow - yUp);
    let d = (s % 1) * per;
    // along the ground from cold to warm, up at the warm place, aloft back to the cold place, down there
    const segs: [number, number, number, number][] = [
      [xc, yLow, xw, yLow],
      [xw, yLow, xw, yUp],
      [xw, yUp, xc, yUp],
      [xc, yUp, xc, yLow],
    ];
    for (const [a, b, cc, dd] of segs) {
      const len = Math.hypot(cc - a, dd - b);
      if (d <= len) return [a + ((cc - a) * d) / len, b + ((dd - b) * d) / len];
      d -= len;
    }
    return [xc, yLow];
  };
  ctx.fillStyle = alpha(C.ink, 0.55);
  for (let i = 0; i < 14; i++) {
    const [x, y] = loopPts(t * 0.12 + i / 14);
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, 7);
    ctx.fill();
  }
}

export type DqHandle = { go: (c: Partial<DqCfg>) => void };

export function DaqiSim({ ref }: { ref?: React.Ref<DqHandle> }) {
  const [c, setC] = React.useState<DqCfg>(START);
  const [t, setT] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  useTicker(c.mode === "loop", (dt) => setT((x) => x + dt));
  const set = (p: Partial<DqCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
    ctx.clearRect(0, 0, W, H);
    return (c.mode === "layers" ? drawLayers(ctx, W, H, C, c) : c.mode === "heat" ? drawHeat(ctx, W, H, C, c) : drawLoop(ctx, W, H, C, c, t));
  },
    [c, t],
  );
  const T = tempAt(c.lat, c.z),
    L = layerAt(c.lat, c.z);
  const hi = (cl: boolean) => Math.max(...Array.from({ length: 241 }, (_, i) => dayTemp(cl, i / 10)));
  const lo = (cl: boolean) => Math.min(...Array.from({ length: 241 }, (_, i) => dayTemp(cl, i / 10)));
  const loop = LOOP[c.loop];
  const warmName = loop.warm === "L" ? loop.left : loop.right,
    coldName = loop.warm === "L" ? loop.right : loop.left;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(440px,46vw,540px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="大气的垂直分层、受热过程和热力环流示意" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意图：气温曲线和数值取典型值，用来看规律，不是某地的实测数据。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "layers", label: "垂直分层" }, { value: "heat", label: "受热过程" }, { value: "loop", label: "热力环流" }]} />
        {c.mode === "layers" && (
          <>
            <Seg label="纬度" value={c.lat} onChange={(lat) => set({ lat })} options={(Object.keys(LAT) as Lat[]).map((k) => ({ value: k, label: LAT[k].name }))} />
            <LabeledSlider label="高度" ariaLabel="高度" value={c.z} display={`${c.z} km`} min={0} max={110} step={1} onChange={(z) => set({ z })} />
            <Readout cols={2} cells={[{ label: "所在层", value: L.name }, { label: "气温", value: `${fm(T)} ℃`, tone: "red" }]} />
            <p className="text-[13px]">{L.note}</p>
          </>
        )}
        {c.mode === "heat" && (
          <>
            <Seg label="天气" value={c.cloudy ? "c" : "s"} onChange={(v) => set({ cloudy: v === "c" })} options={[{ value: "s", label: "晴天" }, { value: "c", label: "阴天" }]} />
            <Seg label="时间" value={c.night ? "n" : "d"} onChange={(v) => set({ night: v === "n" })} options={[{ value: "d", label: "白天" }, { value: "n", label: "夜晚" }]} />
            <Readout
              cols={3}
              cells={[
                { label: "最高气温", value: `${fm(hi(c.cloudy))} ℃`, tone: "red" },
                { label: "最低气温", value: `${fm(lo(c.cloudy))} ℃`, tone: "blue" },
                { label: "日较差", value: `${fm(hi(c.cloudy) - lo(c.cloudy))} ℃` },
              ]}
            />
            <p className="text-[13px]">
              {c.cloudy
                ? "阴天：白天云层把大量太阳辐射反射回去，最高气温不高；夜晚大气逆辐射强，最低气温不低。日较差小。"
                : "晴天：白天大气对太阳辐射削弱少，最高气温高；夜晚大气逆辐射弱，散热快，最低气温低。日较差大。"}
            </p>
          </>
        )}
        {c.mode === "loop" && (
          <>
            <Seg label="情境" value={c.loop} onChange={(v) => set({ loop: v })} options={(Object.keys(LOOP) as Loop[]).map((k) => ({ value: k, label: LOOP[k].title.replace("海陆风：", "海陆风·") }))} />
            <Readout cols={2} cells={[{ label: "近地面风", value: `${coldName} → ${warmName}` }, { label: "高空风", value: `${warmName} → ${coldName}` }]} />
            <p className="text-[13px]">
              冷热不均引起空气的垂直运动：受热处空气上升，近地面形成低压、高空形成高压；冷却处相反。同一水平面上的气压差使空气水平流动，构成热力环流。
              {c.loop === "seaDay" && "白天陆地升温快，陆地近地面是低压，风从海洋吹向陆地（海风）。"}
              {c.loop === "seaNight" && "夜晚陆地降温快，海洋相对较暖，风从陆地吹向海洋（陆风）。"}
              {c.loop === "city" && "城市气温高于郊区，近地面风从郊区吹向城市。污染较重的工厂应布局在这个环流的下沉距离之外。"}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
