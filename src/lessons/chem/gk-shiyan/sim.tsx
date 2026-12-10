"use client";

import * as React from "react";

import { Readout, Toggles } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, sig, tone } from "../_kit";

/** 5.560 g green vitriol (90% FeSO₄·7H₂O) → 250 mL; 25.00 mL aliquot titrated with 0.02000 mol/L KMnO₄. */
const M = 5.56,
  P = 0.9,
  CK = 0.02;
const nFe0 = (M * P) / 278 / 10; // mol Fe²⁺ in the flask
export type Err = "rinse" | "bubble" | "look" | "flaskRinse" | "wet";
export const ERR: Record<Err, { label: string; effect: string }> = {
  rinse: { label: "滴定管未用标准液润洗", effect: "标准液被稀释，消耗体积偏大 → 偏高" },
  bubble: { label: "滴定前尖嘴有气泡，滴定后消失", effect: "读出的体积包含了气泡的体积 → 偏高" },
  look: { label: "终点读数时俯视", effect: "读数偏小 → 偏低" },
  flaskRinse: { label: "锥形瓶用待测液润洗", effect: "瓶里的 Fe²⁺ 变多，消耗体积偏大 → 偏高" },
  wet: { label: "锥形瓶洗净后未干燥", effect: "Fe²⁺ 的物质的量不变 → 无影响" },
};

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, Cl: Palette, vDel: number, excess: number, nFe: number) {
  ctx.fillStyle = Cl.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt } = makePen(ctx, Cl);
  const cx = W / 2;
  // burette: 0–50 mL scale
  const bx = cx - 9,
    bT = 16,
    bH = H * 0.52;
  ctx.strokeStyle = Cl.ink;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(bx, bT, 18, bH);
  const level = bT + 6 + (vDel / 50) * (bH - 12);
  ctx.fillStyle = tone(Cl, "rgba(126,34,206,0.75)", "rgba(192,132,252,0.8)");
  ctx.fillRect(bx + 2, level, 14, bT + bH - level - 2);
  for (let v = 0; v <= 50; v += 5) {
    const y = bT + 6 + (v / 50) * (bH - 12);
    ctx.beginPath();
    ctx.moveTo(bx + 18, y);
    ctx.lineTo(bx + 26, y);
    ctx.stroke();
    if (v % 10 === 0) txt(String(v), bx + 30, y, Cl.mute, "left", "11px " + FF);
  }
  txt("KMnO₄", bx - 6, bT + 10, Cl.mute, "right", "12px " + FF);
  // tip
  ctx.beginPath();
  ctx.moveTo(bx + 6, bT + bH);
  ctx.lineTo(bx + 9, bT + bH + 26);
  ctx.lineTo(bx + 12, bT + bH);
  ctx.stroke();
  // flask
  const fy = bT + bH + 40,
    fh = H - fy - 18,
    fw = Math.min(150, W * 0.4);
  ctx.beginPath();
  ctx.moveTo(cx - 14, fy);
  ctx.lineTo(cx - 14, fy + fh * 0.28);
  ctx.lineTo(cx - fw / 2, fy + fh);
  ctx.lineTo(cx + fw / 2, fy + fh);
  ctx.lineTo(cx + 14, fy + fh * 0.28);
  ctx.lineTo(cx + 14, fy);
  ctx.save();
  ctx.clip();
  // Fe³⁺ makes it faintly yellow; any excess MnO₄⁻ turns it pink-purple
  const done = 1 - nFe / nFe0;
  const pink = Math.min(1, excess / 2e-6);
  ctx.fillStyle = excess > 0 ? `rgba(200,60,170,${0.12 + 0.5 * pink})` : `rgba(230,200,90,${0.12 + 0.3 * done})`;
  ctx.fillRect(cx - fw / 2, fy + fh * 0.45, fw, fh);
  ctx.restore();
  ctx.strokeStyle = Cl.ink;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  txt(excess > 0 ? "浅紫红色，半分钟不褪色" : "Fe²⁺ 还没反应完：紫色一滴进去就褪掉", cx, H - 6, excess > 0 ? Cl.red : Cl.mute, "center", "600 12px " + FF);
  if (vDel > 0 && excess <= 0) {
    ctx.fillStyle = alpha(tone(Cl, "#7e22ce", "#c084fc"), 0.8);
    ctx.beginPath();
    ctx.arc(bx + 9, bT + bH + 32, 3, 0, 7);
    ctx.fill();
  }
}

export function GkShiyanSim() {
  const [vDel, setV] = React.useState(0);
  const [err, setErr] = React.useState<Record<Err, boolean>>({ rinse: false, bubble: false, look: false, flaskRinse: false, wet: false });
  const cEff = err.rinse ? CK * 0.95 : CK;
  const nFeStart = err.flaskRinse ? nFe0 * 1.05 : nFe0;
  const nMn = (cEff * vDel) / 1000;
  const nFe = Math.max(0, nFeStart - 5 * nMn);
  const excess = nMn - nFeStart / 5;
  const reached = excess > 0;
  const vRead = vDel + (err.bubble ? 0.4 : 0) - (err.look ? 0.3 : 0);
  const purity = (((5 * CK * vRead) / 1000) * 10 * 278) / M;
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, Cl) => draw(ctx, W, H, Cl, vDel, excess, nFe), [vDel, excess, nFe]);
  const drop = (v: number) => setV((x) => Math.min(50, +(x + v).toFixed(2)));
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(380px,36vw,440px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="用 KMnO₄ 溶液滴定 Fe²⁺" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">锥形瓶里是 25.00 mL 待测液（来自 5.560 g 样品配成的 250 mL 溶液）。KMnO₄ 自己就是指示剂。</p>
      </div>
      <div className="grid content-start gap-3">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => drop(5)} disabled={reached}>
            放 5 mL
          </Button>
          <Button variant="outline" onClick={() => drop(1)} disabled={reached}>
            放 1 mL
          </Button>
          <Button variant="fire" onClick={() => drop(0.05)} disabled={reached}>
            滴 1 滴（0.05 mL）
          </Button>
          <Button variant="ghost" onClick={() => setV(0)}>
            重做
          </Button>
        </div>
        <Readout
          cols={2}
          cells={[
            { label: "实际放出 V", value: `${vDel.toFixed(2)} mL` },
            { label: "剩余 Fe²⁺", value: `${sig(nFe * 1000, 3)} mmol` },
          ]}
        />
        <div className="rounded-lg border p-3">
          <div className="mb-1.5 text-[15px]">误差来源（勾选后重做一次）</div>
          <Toggles items={(Object.keys(ERR) as Err[]).map((k) => ({ key: k, label: ERR[k].label }))} value={err} onChange={(k, v) => (setErr((o) => ({ ...o, [k]: v })), setV(0))} />
        </div>
        {reached ? (
          <div className="rounded-lg bg-panel p-3 text-[15px] leading-relaxed">
            终点！读数 V = <b>{vRead.toFixed(2)} mL</b>
            <br />
            计算纯度 = 5 × 0.02000 × {vRead.toFixed(2)}×10⁻³ × 10 × 278 ÷ 5.560 = <b className="text-carmine">{(purity * 100).toFixed(1)}%</b>（真实值 90.0%；最后多出的一滴 0.05 mL 是正常的终点误差）
            {(Object.keys(ERR) as Err[])
              .filter((k) => err[k])
              .map((k) => (
                <span key={k} className="mt-1 block text-sm text-muted-foreground">
                  · {ERR[k].label}：{ERR[k].effect}
                </span>
              ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">先大口放到 15 mL 左右，再一滴一滴加：一滴下去溶液变浅紫红色且半分钟不褪色，就到终点了。</p>
        )}
      </div>
    </div>
  );
}
