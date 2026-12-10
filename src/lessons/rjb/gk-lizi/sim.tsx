"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Toggles } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm, sci } from "@/lib/utils";

import { alpha, PlayBar, usePlayback } from "../_gk";

export const E = 1.6e-19,
  MP = 1.67e-27;
export type Ion = { key: Key; name: string; q: number; m: number; col: number };
export type Key = "p" | "d" | "a" | "li6" | "li7";
export const IONS: Record<Key, Ion> = {
  p: { key: "p", name: "质子 ¹H⁺", q: E, m: MP, col: 0 },
  d: { key: "d", name: "氘核 ²H⁺", q: E, m: 2 * MP, col: 1 },
  a: { key: "a", name: "α 粒子 ⁴He²⁺", q: 2 * E, m: 4 * MP, col: 2 },
  li6: { key: "li6", name: "锂离子 ⁶Li⁺", q: E, m: 6 * MP, col: 3 },
  li7: { key: "li7", name: "锂离子 ⁷Li⁺", q: E, m: 7 * MP, col: 4 },
};
export const speed = (i: Ion, U: number) => Math.sqrt((2 * i.q * U) / i.m);
export const radius = (i: Ion, U: number, B: number) => (i.m * speed(i, U)) / (i.q * B);
export const halfT = (i: Ion, B: number) => (Math.PI * i.m) / (i.q * B);
const GAP = 0.01; // accelerating gap, m (only sets the animation time; it is not drawn to scale)

export type LzCfg = { U: number; B: number; on: Record<Key, boolean> };
export const EXAM: LzCfg = { U: 100, B: 0.1, on: { p: true, d: false, a: false, li6: false, li7: false } };

const tAcc = (i: Ion, U: number) => (2 * GAP) / speed(i, U);
const total = (i: Ion, c: LzCfg) => tAcc(i, c.U) + halfT(i, c.B);

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: LzCfg, tReal: number) {
  const { txt, seg, dot, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const cols = [C.red, C.blue, "#b8860b", "#7b4fa0", "#2f8f6f"];
  const ions = (Object.keys(c.on) as Key[]).filter((k) => c.on[k]).map((k) => IONS[k]);
  const rmax = Math.max(0.005, ...ions.map((i) => radius(i, c.U, c.B)));
  const yM = H * 0.66; // boundary MN
  const ox = W - 60;
  const k = Math.min((ox - 40) / (2 * rmax), (yM - 30) / rmax); // px per metre
  // field region
  ctx.fillStyle = alpha(C.blue, 0.05);
  ctx.fillRect(10, 10, W - 20, yM - 10);
  for (let x = 26; x < W - 14; x += 34) for (let y = 28; y < yM - 6; y += 30) txt("×", x, y, alpha(C.blue, 0.55), "center", "12px " + FF);
  txt(`B = ${fm(c.B)} T，垂直纸面向里`, 18, 20, C.blue, "left", "600 12px " + FF);
  // MN with the film and a ruler in cm
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.5;
  seg(10, yM, W - 10, yM);
  txt("M", 16, yM + 14, C.ink, "left", "700 13px " + FF);
  txt("N", W - 16, yM + 14, C.ink, "right", "700 13px " + FF);
  const cmStep = [0.5, 1, 2, 5, 10].find((s) => s * 0.01 * k >= 34) ?? 20;
  for (let d = 0; ox - d * 0.01 * k > 18; d += cmStep) {
    const x = ox - d * 0.01 * k;
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1;
    seg(x, yM, x, yM + 6);
    txt(`${d}`, x, yM + 15, C.mute, "center", "11px " + FF);
  }
  txt("cm（从 O 量起）", ox - 30, yM + 30, C.mute, "right", "11px " + FF);
  // accelerating plates below O (not to scale)
  const yS = H - 22,
    yP1 = yM + 44,
    yP2 = H - 40;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  seg(ox - 50, yP1, ox - 5, yP1);
  seg(ox + 5, yP1, ox + 50, yP1);
  seg(ox - 50, yP2, ox - 5, yP2);
  seg(ox + 5, yP2, ox + 50, yP2);
  txt("−", ox - 56, yP1, C.blue, "right", "700 16px " + FF);
  txt("+", ox - 56, yP2, C.red, "right", "700 16px " + FF);
  txt(`U = ${c.U} V`, ox - 76, (yP1 + yP2) / 2 - 6, C.ink, "right", "600 12px " + FF);
  txt("加速电场", ox - 76, (yP1 + yP2) / 2 + 10, C.mute, "right", "11px " + FF);
  dot(ox, yS, 4, C.ink);
  txt("S", ox + 10, yS, C.ink, "left", "700 13px " + FF);
  ctx.strokeStyle = C.bg;
  ctx.lineWidth = 6;
  seg(ox - 4, yM, ox + 4, yM);
  txt("O", ox + 10, yM - 10, C.ink, "left", "700 13px " + FF);
  // the ions
  ions.forEach((ion, n) => {
    const col = cols[ion.col];
    const r = radius(ion, c.U, c.B) * k;
    const ta = tAcc(ion, c.U),
      th = halfT(ion, c.B);
    const tt = tReal;
    const fa = Math.min(1, (tt / ta) ** 2); // from rest, distance grows like t²
    const frac = Math.min(1, Math.max(0, (tt - ta) / th));
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ox, yS);
    ctx.lineTo(ox, yS + (yM - yS) * fa);
    if (tt > ta) ctx.arc(ox - r, yM, r, 0, -Math.PI * frac, true);
    ctx.stroke();
    let px = ox,
      py = yS + (yM - yS) * fa;
    if (tt >= ta) {
      const a = -Math.PI * frac;
      px = ox - r + r * Math.cos(a);
      py = yM + r * Math.sin(a);
      if (frac > 0 && frac < 1) {
        // the Lorentz force points to the centre
        arrow(px, py, px + ((ox - r - px) / r) * 22, py + ((yM - py) / r) * 22, col, 2);
      }
    }
    dot(px, py, 5, col);
    if (frac >= 1) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      seg(px, yM - 8, px, yM + 8);
      txt(`${fm(2 * radius(ion, c.U, c.B) * 100)} cm`, px, yM - 18 - n * 14, col, "center", "600 12px " + FF);
    }
  });
  if (!ions.length) txt("在右边选至少一种离子", W / 2, yM / 2, C.mute, "center", "14px " + FF);
}

export type LzHandle = { go: (c: Partial<Omit<LzCfg, "on">> & { only?: Key[] }) => void };

export function GkLiziSim({ ref }: { ref?: React.Ref<LzHandle> }) {
  const [c, setC] = React.useState<LzCfg>(EXAM);
  const ions = (Object.keys(c.on) as Key[]).filter((k) => c.on[k]).map((k) => IONS[k]);
  const Treal = Math.max(1e-9, ...ions.map((i) => total(i, c)));
  const SHOW = 3; // seconds on screen for the slowest ion
  const pb = usePlayback(SHOW, 1);
  const { restart } = pb;
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<LzCfg>) => {
    setC((o) => ({ ...o, ...p }));
    restart();
  };
  React.useImperativeHandle(ref, () => ({
    go({ only, ...p }) {
      setC((o) => ({ ...o, ...p, on: only ? { p: false, d: false, a: false, li6: false, li7: false, ...Object.fromEntries(only.map((k) => [k, true])) } : o.on }));
      restart(true);
      bringIntoView(rootRef.current);
    },
  }));
  const tReal = (pb.t / SHOW) * Treal;
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, c, tReal), [c, tReal]);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(400px,44vw,520px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="质谱仪：离子经电场加速后进入磁场偏转半周，打在底片上" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">磁场区按比例画，加速电场不按比例。动画把真实时间放慢了约 {sci(SHOW / Treal, 0)} 倍；几种离子同时出发，慢的更晚到。e = 1.6×10⁻¹⁹ C，质子质量取 1.67×10⁻²⁷ kg。</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[460px] text-[14px] tabular-nums">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="py-1.5 font-normal">离子</th>
                <th className="font-normal">比荷 q/m（C/kg）</th>
                <th className="font-normal">v（m/s）</th>
                <th className="font-normal">d = 2r</th>
                <th className="font-normal">磁场中 t</th>
              </tr>
            </thead>
            <tbody>
              {ions.map((i) => (
                <tr key={i.key} className="border-b">
                  <td className="py-1.5">{i.name}</td>
                  <td>{sci(i.q / i.m)}</td>
                  <td>{sci(speed(i, c.U))}</td>
                  <td>{fm(2 * radius(i, c.U, c.B) * 100)} cm</td>
                  <td>{sci(halfT(i, c.B))} s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="grid content-start gap-2.5">
        <PlayBar pb={pb} unit="（放慢后）s" />
        <div className="text-[15px]">放哪几种离子</div>
        <Toggles items={(Object.keys(IONS) as Key[]).map((k) => ({ key: k, label: IONS[k].name }))} value={c.on} onChange={(k, v) => set({ on: { ...c.on, [k]: v } })} />
        <LabeledSlider label="加速电压 U" ariaLabel="加速电压" value={c.U} display={`${c.U} V`} min={50} max={400} step={10} onChange={(U) => set({ U })} />
        <LabeledSlider label="磁感应强度 B" ariaLabel="磁感应强度" value={c.B} display={`${fm(c.B)} T`} min={0.05} max={0.3} step={0.01} onChange={(B) => set({ B: +B.toFixed(2) })} />
        <p className="rounded-lg bg-panel p-3 text-[14px] leading-relaxed">
          d = 2r = (2/B)·√(2mU/q)：只和比荷 q/m 有关。氘核和 α 粒子的比荷相同，打在同一点；⁶Li⁺ 和 ⁷Li⁺ 电荷相同、质量不同，被分开。这就是质谱仪分辨同位素的办法。
        </p>
      </div>
    </div>
  );
}
