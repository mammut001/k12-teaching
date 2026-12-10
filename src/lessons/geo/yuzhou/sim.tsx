"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";
import { fm } from "@/lib/utils";

import { alpha, useTicker } from "../_kit";

export const MOHO = 33,
  GUT = 2900,
  INNER = 5150,
  R = 6371;

/** Schematic wave speeds (km/s) against depth (km), shaped like the textbook figure. */
export function speeds(d: number) {
  if (d < MOHO) return { p: 6 + (d / MOHO) * 1, s: 3.5 + (d / MOHO) * 0.5 };
  if (d < GUT) {
    const u = (d - MOHO) / (GUT - MOHO);
    return { p: 8 + 5.6 * Math.pow(u, 0.7), s: 4.5 + 2.8 * Math.pow(u, 0.7) };
  }
  if (d < INNER) return { p: 8 + 2.3 * ((d - GUT) / (INNER - GUT)), s: 0 };
  return { p: 11 + 0.3 * ((d - INNER) / (R - INNER)), s: 0 };
}

export function layer(d: number) {
  if (d < MOHO) return { name: "地壳", state: "固态", note: "莫霍面以上；大陆部分较厚，海洋部分较薄" };
  if (d < 80) return { name: "上地幔顶部", state: "固态", note: "软流层以上的部分，和地壳一起组成岩石圈" };
  if (d < 400) return { name: "上地幔（软流层）", state: "熔融状态", note: "80～400 千米；一般认为这里可能是岩浆的发源地" };
  if (d < GUT) return { name: "地幔", state: "固态", note: "莫霍面与古登堡面之间" };
  if (d < INNER) return { name: "外核", state: "液态或熔融状态", note: "横波到这里消失" };
  return { name: "内核", state: "固态（压力极大）", note: "地球的中心部分" };
}

type Mode = "layers" | "quake";
export type YzCfg = { mode: Mode; depth: number; dist: number; vp: number; vs: number };
export const START: YzCfg = { mode: "layers", depth: 1000, dist: 120, vp: 6, vs: 3.5 };

function drawLayers(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, depth: number) {
  const { txt, seg, dot } = makePen(ctx, C);
  const wide = W >= 640;
  // quarter-section of the Earth: centre at the bottom left, surface along the top
  const top = 34;
  const r0 = wide ? H - 64 : Math.min(W * 0.55, H * 0.42);
  const cx = 24,
    cy = top + r0;
  const ring = (d: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r0 * (1 - d / R), -Math.PI / 2, 0);
    ctx.closePath();
    ctx.fill();
  };
  ring(0, alpha("#8a6a3a", 0.55));
  ring(MOHO * 6, alpha("#c47a3a", 0.35)); // crust drawn 6× thicker so it can be seen
  ring(GUT, alpha("#d98c2b", 0.45));
  ring(INNER, alpha("#e8b33a", 0.6));
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.2;
  for (const d of [0, MOHO * 6, GUT, INNER]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r0 * (1 - d / R), -Math.PI / 2, 0);
    ctx.stroke();
  }
  const lab = (d1: number, d2: number, s: string) => {
    const rr = r0 * (1 - (d1 + d2) / 2 / R);
    txt(s, cx + rr * Math.cos(-Math.PI / 4), cy + rr * Math.sin(-Math.PI / 4), C.ink, "center", "600 13px " + FF);
  };
  lab(MOHO * 6, GUT, "地幔");
  lab(GUT, INNER, "外核");
  lab(INNER, R, "内核");
  txt("地壳（放大画）", cx + 4, top - 12, C.ink, "left", "12px " + FF);
  // depth marker on the section: a quarter arc at that depth
  ctx.strokeStyle = alpha(C.ink, 0.85);
  ctx.setLineDash([3, 3]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(1, r0 * (1 - depth / R)), -Math.PI / 2, 0);
  ctx.stroke();
  ctx.setLineDash([]);

  // speed–depth graph, depth downward like the textbook figure
  const gx = wide ? cx + r0 + 70 : 60,
    gw = W - gx - 24;
  const gTop = wide ? top : cy + 50,
    gBot = H - 30;
  const Y = (d: number) => gTop + (d / R) * (gBot - gTop);
  const X = (v: number) => gx + (v / 14) * gw;
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.strokeRect(gx, gTop, gw, gBot - gTop);
  for (let v = 0; v <= 14; v += 2) {
    ctx.strokeStyle = C.grid;
    seg(X(v), gTop, X(v), gBot);
    txt(String(v), X(v), gTop - 10, C.mute, "center", "11px " + FF);
  }
  txt("波速 / (km·s⁻¹)", gx + gw, gTop - 24, C.ink, "right", "600 12px " + FF);
  for (const d of [0, 1000, 2000, 3000, 4000, 5000, 6000]) txt(String(d), gx - 6, Y(d), C.mute, "right", "11px " + FF);
  txt("深度 / km", gx - 6, gBot + 16, C.ink, "right", "600 12px " + FF);
  const plot = (f: (d: number) => number, col: string) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    let pen = false;
    for (let d = 0; d <= R; d += 10) {
      const v = f(d);
      if (v <= 0) {
        pen = false;
        continue;
      }
      if (!pen) ctx.moveTo(X(v), Y(d));
      else ctx.lineTo(X(v), Y(d));
      pen = true;
    }
    ctx.stroke();
  };
  plot((d) => speeds(d).p, C.blue);
  plot((d) => speeds(d).s, C.red);
  txt("纵波 P", X(speeds(1800).p) + 6, Y(1800), C.blue, "left", "600 12px " + FF);
  txt("横波 S", X(speeds(1800).s) - 6, Y(1800), C.red, "right", "600 12px " + FF);
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1;
  seg(gx, Y(GUT), gx + gw, Y(GUT));
  ctx.setLineDash([]);
  txt("古登堡面 约 2900 km", gx + gw - 4, Y(GUT) - 10, C.ink, "right", "600 12px " + FF);
  txt(wide ? "莫霍面（大陆部分平均约 33 km）" : "莫霍面 约 33 km", gx + gw - 4, gTop + 14, C.ink, "right", "600 12px " + FF);
  const yd = Y(depth);
  ctx.strokeStyle = alpha(C.ink, 0.7);
  ctx.setLineDash([2, 3]);
  seg(wide ? cx : gx, yd, gx + gw, yd);
  ctx.setLineDash([]);
  const v = speeds(depth);
  dot(X(v.p), yd, 5, C.blue);
  if (v.s > 0) dot(X(v.s), yd, 5, C.red);
  else txt("横波消失", gx + 8, yd - 10, C.red, "left", "600 12px " + FF);
}

function drawQuake(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: YzCfg, t: number) {
  const { txt, seg, dot } = makePen(ctx, C);
  const mapH = Math.round(H * 0.52);
  const x0 = 50,
    x1 = W - 40;
  const k = (x1 - x0) / (c.dist * 1.1);
  const ym = mapH / 2 + 10;
  ctx.fillStyle = alpha("#8a6a3a", 0.08);
  ctx.fillRect(10, 20, W - 20, mapH - 10);
  // wave fronts
  const rP = c.vp * t * k,
    rS = c.vs * t * k;
  ctx.lineWidth = 2;
  ctx.strokeStyle = C.blue;
  ctx.beginPath();
  ctx.arc(x0, ym, rP, 0, 7);
  ctx.stroke();
  ctx.strokeStyle = C.red;
  ctx.beginPath();
  ctx.arc(x0, ym, rS, 0, 7);
  ctx.stroke();
  dot(x0, ym, 6, C.red);
  txt("震中", x0, ym + 18, C.ink, "center", "600 12px " + FF);
  const sx = x0 + c.dist * k;
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.moveTo(sx, ym - 9);
  ctx.lineTo(sx - 8, ym + 6);
  ctx.lineTo(sx + 8, ym + 6);
  ctx.closePath();
  ctx.fill();
  txt(`台站（距震中 ${c.dist} km）`, sx, ym + 22, C.ink, "center", "600 12px " + FF);
  ctx.strokeStyle = C.mute;
  ctx.setLineDash([3, 4]);
  ctx.lineWidth = 1;
  seg(x0, ym, sx, ym);
  ctx.setLineDash([]);
  txt("纵波 P", x0 + rP * 0.71, ym - rP * 0.71 - 8, C.blue, "center", "600 12px " + FF);
  txt("横波 S", x0 + rS * 0.71, ym - rS * 0.71 - 8, C.red, "center", "600 12px " + FF);

  // seismogram at the station
  const tP = c.dist / c.vp,
    tS = c.dist / c.vs;
  const T = tS * 1.35;
  const gy = mapH + 40,
    gh = H - gy - 30,
    gx = 50,
    gw = W - 80;
  const X = (s: number) => gx + (s / T) * gw;
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.strokeRect(gx, gy, gw, gh);
  const mid = gy + gh / 2;
  const amp = (s: number) => {
    let a = 0;
    if (s > tP) a += 0.25 * Math.exp(-(s - tP) / (tS - tP + 1)) * Math.sin((s - tP) * 9);
    if (s > tS) a += 0.9 * Math.exp(-(s - tS) / ((tS - tP) * 0.6 + 2)) * Math.sin((s - tS) * 6);
    return a;
  };
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i <= 600; i++) {
    const s = (T * i) / 600;
    if (s > t) break;
    const y = mid - amp(s) * (gh / 2 - 6);
    if (i) ctx.lineTo(X(s), y);
    else ctx.moveTo(X(s), y);
  }
  ctx.stroke();
  txt("台站记录到的地震波（地震记录）", gx, gy - 10, C.ink, "left", "600 12px " + FF);
  for (let s = 0; s <= T; s += T > 60 ? 20 : 10) txt(`${s} s`, X(s), gy + gh + 12, C.mute, "center", "11px " + FF);
  const mark = (s: number, col: string, l: string) => {
    if (t < s) return;
    ctx.strokeStyle = col;
    ctx.setLineDash([4, 3]);
    seg(X(s), gy, X(s), gy + gh);
    ctx.setLineDash([]);
    txt(l, X(s) + 4, gy + 12, col, "left", "600 12px " + FF);
  };
  mark(tP, C.blue, `P 波到达 ${fm(tP)} s`);
  mark(tS, C.red, `S 波到达 ${fm(tS)} s`);
  if (t >= tS) {
    const yy = gy + gh - 14;
    ctx.strokeStyle = C.ink;
    seg(X(tP), yy, X(tS), yy);
    txt(`相差 ${fm(tS - tP)} s`, (X(tP) + X(tS)) / 2, yy - 10, C.ink, "center", "600 12px " + FF);
  }
}

export type YzHandle = { go: (c: Partial<YzCfg>) => void };

export function YuzhouSim({ ref }: { ref?: React.Ref<YzHandle> }) {
  const [c, setC] = React.useState<YzCfg>(START);
  const [t, setT] = React.useState(0);
  const [run, setRun] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const tS = c.dist / c.vs;
  const Tend = tS * 1.35;
  const playing = run && t < Tend;
  useTicker(playing && c.mode === "quake", (dt) => {
    setT((x) => {
      const n = x + dt * (Tend / 6);
      return n >= Tend ? Tend : n;
    });
  });
  const set = (p: Partial<YzCfg>) => {
    setC((o) => ({ ...o, ...p }));
    setT(0);
    setRun(false);
  };
  React.useImperativeHandle(ref, () => ({
    go(p) {
      setC((o) => ({ ...o, ...p }));
      setT(0);
      setRun(p.mode === "quake");
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => {
    ctx.clearRect(0, 0, W, H);
    return (c.mode === "layers" ? drawLayers(ctx, W, H, C, c.depth) : drawQuake(ctx, W, H, C, c, t));
  }, [c, t]);
  const v = speeds(c.depth),
    L = layer(c.depth);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div ref={wrapRef} className="relative h-[580px] overflow-hidden sm:h-[clamp(440px,46vw,540px)] rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={c.mode === "layers" ? "地球内部圈层剖面与地震波速度随深度的变化" : "地震波从震中传到台站，下方是台站的地震记录"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">波速曲线为示意，形状参照教材图；地壳在剖面图中放大画出。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "layers", label: "地球内部圈层" }, { value: "quake", label: "测算震中距" }]} />
        {c.mode === "layers" ? (
          <>
            <LabeledSlider label="深度" ariaLabel="深度" value={c.depth} display={`${c.depth} km`} min={0} max={6370} step={10} onChange={(depth) => set({ depth })} />
            <div className="flex flex-wrap gap-2">
              {[
                ["莫霍面上下", 20],
                ["软流层", 200],
                ["古登堡面附近", 2880],
                ["外核", 4000],
              ].map(([l, d]) => (
                <Button key={l} size="sm" variant="outline" onClick={() => set({ depth: d as number })}>
                  {l}
                </Button>
              ))}
            </div>
            <Readout
              cols={2}
              cells={[
                { label: "所在圈层", value: L.name },
                { label: "物质状态", value: L.state },
                { label: "纵波速度", value: `${fm(v.p)} km/s`, tone: "blue" },
                { label: "横波速度", value: v.s > 0 ? `${fm(v.s)} km/s` : "不能通过", tone: "red" },
              ]}
            />
            <p className="text-[13px] text-muted-foreground">{L.note}</p>
          </>
        ) : (
          <>
            <Button variant="fire" size="lg" onClick={() => {
                if (t >= Tend) {
                  setT(0);
                  setRun(true);
                } else setRun(!playing);
              }}>
              {playing ? "暂停" : t >= Tend ? "再放一遍" : "发生地震"}
            </Button>
            <LabeledSlider label="台站到震中的距离" ariaLabel="距离" value={c.dist} display={`${c.dist} km`} min={20} max={400} step={10} onChange={(dist) => set({ dist })} />
            <LabeledSlider label="纵波速度" ariaLabel="纵波速度" value={c.vp} display={`${fm(c.vp)} km/s`} min={5} max={8} step={0.5} onChange={(vp) => set({ vp })} />
            <LabeledSlider label="横波速度" ariaLabel="横波速度" value={c.vs} display={`${fm(c.vs)} km/s`} min={3} max={4.5} step={0.5} onChange={(vs) => set({ vs })} />
            <Readout
              cols={3}
              cells={[
                { label: "纵波到达", value: `${fm(c.dist / c.vp)} s`, tone: "blue" },
                { label: "横波到达", value: `${fm(tS)} s`, tone: "red" },
                { label: "时间差", value: `${fm(tS - c.dist / c.vp)} s` },
              ]}
            />
            <p className="text-[13px]">纵波先到，人先感到上下颠簸；横波后到，水平晃动更强、破坏更大。两者的时间差随距离增大，测出时间差就能反推距离，这也是地震预警的原理。</p>
          </>
        )}
      </div>
    </div>
  );
}
