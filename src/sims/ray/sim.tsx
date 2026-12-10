"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

export type OMode = "refract" | "fibre" | "polar";
type L = "zh" | "ial";
export const MEDIA = {
  air: { zh: "空气", en: "air", n: 1.0 },
  water: { zh: "水", en: "water", n: 1.33 },
  glass: { zh: "玻璃", en: "glass", n: 1.5 },
  diamond: { zh: "金刚石", en: "diamond", n: 2.42 },
} as const;
export type Med = keyof typeof MEDIA;
export type OCfg = { top: Med; bot: Med; th: number; clad: Med; alpha: number; pol: number };
const D = Math.PI / 180;

/** Fresnel reflectance for unpolarised light. */
function refl(n1: number, n2: number, t1: number) {
  const s = (n1 / n2) * Math.sin(t1);
  if (s >= 1) return 1;
  const t2 = Math.asin(s);
  const rs = ((n1 * Math.cos(t1) - n2 * Math.cos(t2)) / (n1 * Math.cos(t1) + n2 * Math.cos(t2))) ** 2;
  const rp = ((n1 * Math.cos(t2) - n2 * Math.cos(t1)) / (n1 * Math.cos(t2) + n2 * Math.cos(t1))) ** 2;
  return (rs + rp) / 2;
}

function ray(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, col: string, alpha: number, w = 3) {
  ctx.globalAlpha = Math.max(0.08, alpha);
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  // direction chevron at the midpoint
  const a = Math.atan2(y2 - y1, x2 - x1),
    mx = (x1 + x2) / 2,
    my = (y1 + y2) / 2;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(mx + 8 * Math.cos(a), my + 8 * Math.sin(a));
  ctx.lineTo(mx - 6 * Math.cos(a - 0.6), my - 6 * Math.sin(a - 0.6));
  ctx.lineTo(mx - 6 * Math.cos(a + 0.6), my - 6 * Math.sin(a + 0.6));
  ctx.fill();
  ctx.globalAlpha = 1;
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, mode: OMode, c: OCfg, lang: L) {
  const zh = lang === "zh";
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const RAY = "#e0402a";
  const nm = (m: Med) => (zh ? MEDIA[m].zh : MEDIA[m].en);
  if (mode === "refract") {
    const n1 = MEDIA[c.top].n,
      n2 = MEDIA[c.bot].n;
    const ox = W / 2,
      oy = H / 2,
      R = Math.min(W, H) * 0.44;
    const tint = (n: number) => Math.min(0.32, (n - 1) * 0.22);
    ctx.fillStyle = C.blue;
    ctx.globalAlpha = tint(n1);
    ctx.fillRect(0, 0, W, oy);
    ctx.globalAlpha = tint(n2);
    ctx.fillRect(0, oy, W, H - oy);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.5;
    seg(0, oy, W, oy);
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1;
    seg(ox, oy - R, ox, oy + R);
    ctx.setLineDash([]);
    txt(`${nm(c.top)}  n = ${n1}`, 12, 18, C.ink, "left", "600 13px " + FF);
    txt(`${nm(c.bot)}  n = ${n2}`, 12, H - 16, C.ink, "left", "600 13px " + FF);
    const t1 = c.th * D;
    const sx = ox - R * Math.sin(t1),
      sy = oy - R * Math.cos(t1);
    const Rr = refl(n1, n2, t1);
    ray(ctx, sx, sy, ox, oy, RAY, 1);
    ray(ctx, ox, oy, ox + R * Math.sin(t1), oy - R * Math.cos(t1), RAY, Rr);
    const s2 = (n1 / n2) * Math.sin(t1);
    const arc = (a0: number, a1: number, r: number, col: string, label: string, lx: number, ly: number) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(ox, oy, r, Math.min(a0, a1), Math.max(a0, a1));
      ctx.stroke();
      txt(label, lx, ly, col, "center", "600 13px " + FF);
    };
    arc(-Math.PI / 2 - t1, -Math.PI / 2, 46, RAY, `${c.th.toFixed(0)}°`, ox - 58 * Math.sin(t1 / 2) - 4, oy - 64 * Math.cos(t1 / 2));
    if (s2 < 1) {
      const t2 = Math.asin(s2);
      ray(ctx, ox, oy, ox + R * Math.sin(t2), oy + R * Math.cos(t2), RAY, 1 - Rr);
      arc(Math.PI / 2 - t2, Math.PI / 2, 46, C.blue, `${(t2 / D).toFixed(1)}°`, ox + 58 * Math.sin(t2 / 2) + 6, oy + 64 * Math.cos(t2 / 2));
    } else {
      txt(zh ? "全反射：没有折射光" : "Total internal reflection: no refracted ray", ox + 14, oy + 30, C.red, "left", "700 14px " + FF);
    }
    if (n1 > n2) {
      const Cc = Math.asin(n2 / n1);
      ctx.setLineDash([2, 5]);
      ctx.strokeStyle = C.mute;
      seg(ox, oy, ox - R * Math.sin(Cc), oy - R * Math.cos(Cc));
      ctx.setLineDash([]);
      txt(`${zh ? "临界角" : "critical angle"} ${(Cc / D).toFixed(1)}°`, ox - R * Math.sin(Cc) - 4, oy - R * Math.cos(Cc) - 10, C.mute, "right", "12px " + FF);
    }
    return;
  }
  if (mode === "fibre") {
    const n1 = 1.5,
      n2 = MEDIA[c.clad].n;
    const y0 = H * 0.32,
      y1 = H * 0.68,
      x0 = 60,
      x1 = W - 20;
    ctx.fillStyle = C.blue;
    ctx.globalAlpha = 0.22;
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.globalAlpha = c.clad === "air" ? 0 : 0.1;
    ctx.fillRect(x0, y0 - 24, x1 - x0, 24);
    ctx.fillRect(x0, y1, x1 - x0, 24);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.5;
    seg(x0, y0, x1, y0);
    seg(x0, y1, x1, y1);
    seg(x0, y0, x0, y1);
    txt(zh ? "纤芯 n = 1.5" : "core n = 1.5", x0 + 8, (y0 + y1) / 2 + 30, C.ink, "left", "600 12px " + FF);
    txt(`${zh ? "外层" : "cladding"}: ${nm(c.clad)} n = ${n2}`, x0 + 8, y0 - 34, C.mute, "left", "12px " + FF);
    // enter from air at the left face
    const a = c.alpha * D;
    const r = Math.asin(Math.sin(a) / n1); // refraction at the end face
    const ey = (y0 + y1) / 2;
    ray(ctx, x0 - 50, ey - 50 * Math.tan(a), x0, ey, RAY, 1);
    const inc = Math.PI / 2 - r; // angle of incidence at the core wall
    const Cc = n2 < n1 ? Math.asin(n2 / n1) : Math.PI / 2;
    const tir = inc > Cc;
    let x = x0,
      y = ey,
      dir = 1,
      power = 1;
    for (let i = 0; i < 40 && x < x1 && power > 0.03; i++) {
      const yt = dir > 0 ? y1 : y0;
      const dx = Math.abs(yt - y) / Math.tan(r);
      const nx = Math.min(x1, x + dx),
        ny = nx === x1 ? y + dir * (x1 - x) * Math.tan(r) : yt;
      ray(ctx, x, y, nx, ny, RAY, power, 2.5);
      if (nx >= x1) break;
      if (!tir) {
        const t2 = Math.asin(Math.min(1, (n1 / n2) * Math.sin(inc)));
        const out = 40;
        const Rr = refl(n1, n2, inc);
        ray(ctx, nx, ny, nx + out * Math.sin(t2), ny + dir * out * Math.cos(t2), RAY, power * (1 - Rr), 2);
        power *= Rr;
      }
      x = nx;
      y = ny;
      dir = -dir;
    }
    txt(
      `${zh ? "光在侧面的入射角" : "angle of incidence at the wall"} ${(inc / D).toFixed(1)}°  ${tir ? (zh ? "> 临界角，全反射" : "> critical angle: TIR") : zh ? "< 临界角，光漏出去" : "< critical angle: light escapes"}`,
      x0,
      y1 + 46,
      tir ? C.ink : C.red,
      "left",
      "600 13px " + FF,
    );
    return;
  }
  // polarisation
  const cy = H / 2,
    p1 = W * 0.36,
    p2 = W * 0.64;
  const I1 = 0.5,
    I2 = 0.5 * Math.cos(c.pol * D) ** 2;
  const beam = (xa: number, xb: number, I: number) => {
    ctx.fillStyle = "#f2b630";
    ctx.globalAlpha = 0.15 + 0.75 * I;
    ctx.fillRect(xa, cy - 14, xb - xa, 28);
    ctx.globalAlpha = 1;
  };
  beam(20, p1, 1);
  beam(p1, p2, I1);
  beam(p2, W - 20, I2);
  // oscillation directions
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 4;
    seg(p1 / 2 - 18 * Math.sin(a), cy - 50 - 18 * Math.cos(a), p1 / 2 + 18 * Math.sin(a), cy - 50 + 18 * Math.cos(a));
  }
  seg((p1 + p2) / 2, cy - 68, (p1 + p2) / 2, cy - 32);
  const aa = c.pol * D,
    L2 = 18 * Math.cos(aa);
  if (Math.abs(L2) > 1) seg((p2 + W) / 2 - L2 * Math.sin(aa), cy - 50 - L2 * Math.cos(aa), (p2 + W) / 2 + L2 * Math.sin(aa), cy - 50 + L2 * Math.cos(aa));
  const filt = (x: number, ang: number, label: string) => {
    ctx.fillStyle = C.panel;
    ctx.beginPath();
    ctx.ellipse(x, cy, 18, 70, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.lineWidth = 1;
    for (let k = -3; k <= 3; k++) {
      const dx = k * 9 * Math.cos(ang * D),
        dy = k * 9 * Math.sin(ang * D);
      const ex = 40 * Math.sin(ang * D),
        ey = 40 * Math.cos(ang * D);
      seg(x + dx * 0.35 - ex * 0.25, cy + dy - ey, x + dx * 0.35 + ex * 0.25, cy + dy + ey);
    }
    txt(label, x, cy + 88, C.ink, "center", "600 12px " + FF);
  };
  filt(p1, 0, zh ? "起偏器" : "polariser");
  filt(p2, c.pol, zh ? `检偏器 转过 ${c.pol}°` : `analyser at ${c.pol}°`);
  txt(zh ? "自然光：各个方向都振动" : "unpolarised", p1 / 2, cy + 40, C.mute, "center", "12px " + FF);
  txt(zh ? "偏振光" : "plane polarised", (p1 + p2) / 2, cy + 40, C.mute, "center", "12px " + FF);
  txt(`I = ${(I2 / I1 * 100).toFixed(0)}% ${zh ? "（相对于偏振光）" : "of the polarised light"}`, (p2 + W) / 2, cy + 40, C.ink, "center", "600 12px " + FF);
}

export type RayHandle = { go: (o: { mode?: OMode; c?: Partial<OCfg> }) => void };

export function RaySim({ ref, lang = "zh", modes = ["refract", "fibre", "polar"] }: { ref?: React.Ref<RayHandle>; lang?: L; modes?: OMode[] }) {
  const zh = lang === "zh";
  const [mode, setMode] = React.useState<OMode>(modes[0]);
  const [c, setC] = React.useState<OCfg>({ top: "air", bot: "glass", th: 40, clad: "air", alpha: 30, pol: 30 });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, mode, c, lang), [mode, c, lang]);
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.mode) setMode(o.mode);
      if (o.c) setC((p) => ({ ...p, ...o.c }));
      bringIntoView(rootRef.current);
    },
  }));
  const set = (p: Partial<OCfg>) => setC({ ...c, ...p });
  const nm = (m: Med) => (zh ? MEDIA[m].zh : MEDIA[m].en);
  const meds = (Object.keys(MEDIA) as Med[]).map((k) => ({ value: k, label: `${nm(k)} ${MEDIA[k].n}` }));
  const labels: Record<OMode, string> = zh ? { refract: "折射与全反射", fibre: "光导纤维", polar: "偏振" } : { refract: "Refraction & TIR", fibre: "Optical fibre", polar: "Polarisation" };
  const n1 = MEDIA[c.top].n,
    n2 = MEDIA[c.bot].n;
  const s2 = (n1 / n2) * Math.sin(c.th * D);
  let cells: { label: React.ReactNode; value: string; tone?: "red" | "blue" }[] = [];
  if (mode === "refract")
    cells = [
      { label: zh ? "入射角" : "angle of incidence", value: `${c.th}°`, tone: "red" },
      { label: zh ? "折射角" : "angle of refraction", value: s2 < 1 ? `${(Math.asin(s2) / D).toFixed(1)}°` : "—", tone: "blue" },
      { label: zh ? "临界角 sin C = n₂/n₁" : "critical angle", value: n1 > n2 ? `${(Math.asin(n2 / n1) / D).toFixed(1)}°` : zh ? "无（光疏→光密）" : "none (into denser)" },
      { label: zh ? "反射光占比" : "fraction reflected", value: `${(refl(n1, n2, c.th * D) * 100).toFixed(0)}%` },
    ];
  if (mode === "fibre") {
    const n = MEDIA[c.clad].n;
    cells = [{ label: zh ? "纤芯/外层临界角" : "critical angle core/cladding", value: n < 1.5 ? `${(Math.asin(n / 1.5) / D).toFixed(1)}°` : "—", tone: "blue" }];
  }
  if (mode === "polar") cells = [{ label: zh ? "透过检偏器 I/I₀ = cos²θ" : "transmitted I/I₀ = cos²θ", value: `${(Math.cos(c.pol * D) ** 2 * 100).toFixed(0)}%`, tone: "red" }];
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div ref={wrapRef} className="relative h-[clamp(320px,38vw,440px)] overflow-hidden rounded-lg border bg-background">
        <canvas ref={canvasRef} role="img" aria-label={zh ? "光线在两种介质界面上的折射和反射" : "A light ray refracting and reflecting at a boundary"} className="absolute inset-0 size-full" />
      </div>
      <div className="grid content-start gap-2.5">
        {modes.length > 1 && <Seg label={zh ? "实验" : "Set-up"} value={mode} onChange={setMode} options={modes.map((m) => ({ value: m, label: labels[m] }))} />}
        {mode === "refract" && (
          <>
            <LabeledSlider label={zh ? "入射角" : "angle of incidence"} ariaLabel="theta" value={c.th} display={`${c.th}°`} min={0} max={89} step={1} onChange={(th) => set({ th })} />
            <Seg label={zh ? "上方介质（光从这里射入）" : "Upper medium (light comes from here)"} value={c.top} onChange={(top) => set({ top })} options={meds} />
            <Seg label={zh ? "下方介质" : "Lower medium"} value={c.bot} onChange={(bot) => set({ bot })} options={meds} />
            <Button variant="outline" size="sm" onClick={() => set({ top: c.bot, bot: c.top })}>
              {zh ? "两种介质对调" : "Swap the media"}
            </Button>
          </>
        )}
        {mode === "fibre" && (
          <>
            <LabeledSlider label={zh ? "射入端面的角度" : "angle entering the end"} ariaLabel="alpha" value={c.alpha} display={`${c.alpha}°`} min={0} max={85} step={1} onChange={(alpha) => set({ alpha })} />
            <Seg label={zh ? "外层材料" : "Cladding"} value={c.clad} onChange={(clad) => set({ clad })} options={[{ value: "air", label: zh ? "空气 1.0" : "air 1.0" }, { value: "water", label: zh ? "水 1.33" : "water 1.33" }]} />
          </>
        )}
        {mode === "polar" && <LabeledSlider label={zh ? "检偏器转过的角度 θ" : "analyser angle θ"} ariaLabel="pol" value={c.pol} display={`${c.pol}°`} min={0} max={180} step={5} onChange={(pol) => set({ pol })} />}
        <Readout cols={2} cells={cells} />
      </div>
    </div>
  );
}
