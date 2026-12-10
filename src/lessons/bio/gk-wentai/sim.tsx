"use client";

import * as React from "react";

import { Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, tone } from "../_kit";

export type Case = "normal" | "cold" | "iodine" | "cut" | "inject" | "pit" | "graves";
export const CASES: Record<Case, { name: string; why: string }> = {
  normal: { name: "正常", why: "三种激素都在正常水平，甲状腺激素多了就抑制下丘脑和垂体，少了抑制减弱：负反馈维持稳定。" },
  cold: { name: "寒冷刺激", why: "寒冷经神经传到下丘脑，TRH 增加 → TSH 增加 → 甲状腺激素增加，促进代谢、增加产热（神经—体液调节）。" },
  iodine: { name: "长期缺碘", why: "碘是合成甲状腺激素的原料。甲状腺激素少，对下丘脑和垂体的抑制减弱，TRH、TSH 增多，持续刺激甲状腺增生肿大。" },
  cut: { name: "切除甲状腺", why: "甲状腺激素几乎没有，负反馈消失，TRH、TSH 大量增加。" },
  inject: { name: "注射甲状腺激素", why: "外源甲状腺激素增多，强烈抑制下丘脑和垂体，TRH、TSH 减少，自身甲状腺分泌也减少。" },
  pit: { name: "垂体功能减退", why: "TSH 分泌不足，甲状腺激素减少；甲状腺激素少，TRH 反而增多。" },
  graves: { name: "抗体持续刺激甲状腺", why: "某些患者体内的抗体能与 TSH 受体结合、像 TSH 一样起作用（自身免疫病），甲状腺激素过多，TRH、TSH 被抑制。" },
};
/** Steady state of TRH, TSH and thyroid hormone (normal = 1). */
export function axis(c: Case) {
  const h0 = c === "cold" ? 1.6 : 1,
    pCap = c === "pit" ? 0.2 : 1,
    tCap = c === "cut" ? 0 : c === "iodine" ? 0.3 : 1,
    tExt = c === "inject" ? 2 : 0,
    tAuto = c === "graves" ? 2.2 : 0;
  let H = 1,
    P = 1,
    T = 1;
  for (let i = 0; i < 300; i++) {
    const Hn = (2 * h0) / (1 + T);
    const Pn = (2 * pCap * Hn) / (1 + T);
    const Tn = tCap * (Pn + tAuto) + tExt;
    H += 0.2 * (Hn - H);
    P += 0.2 * (Pn - P);
    T += 0.2 * (Tn - T);
  }
  const gland = c === "cut" ? 0 : Math.max(0.6, Math.min(2.2, 0.4 + 0.6 * (P + (c === "graves" ? 1.6 : 0))));
  return { H, P, T, gland };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: Case) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const a = axis(c);
  const cx = W < 520 ? W * 0.4 : W * 0.34;
  const ys = [H * 0.14, H * 0.42, H * 0.72];
  const names = ["下丘脑", "垂体", "甲状腺"];
  const cols = [tone(C, "#7a4bb5", "#b48be8"), tone(C, "#1f6fb8", "#6fb2f0"), tone(C, "#c0392b", "#f08a7e")];
  // organs
  names.forEach((nm, i) => {
    ctx.fillStyle = alpha(cols[i], 0.14);
    ctx.strokeStyle = cols[i];
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (i === 2) {
      if (c === "cut") ctx.setLineDash([5, 4]);
      const s = a.gland;
      ctx.ellipse(cx - 22 * s, ys[i], 20 * s, 26 * s, 0.2, 0, 7);
      ctx.moveTo(cx + 42 * s, ys[i]);
      ctx.ellipse(cx + 22 * s, ys[i], 20 * s, 26 * s, -0.2, 0, 7);
    } else ctx.roundRect(cx - 60, ys[i] - 22, 120, 44, 12);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    txt(nm + (i === 2 && c === "cut" ? "（已切除）" : ""), cx, ys[i], C.ink, "center", "700 14px " + FF);
  });
  // stimulating arrows
  const arrow = (x1: number, y1: number, x2: number, y2: number, col: string, w: number) => {
    const an = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - Math.cos(an) * 8, y2 - Math.sin(an) * 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 11 * Math.cos(an - 0.45), y2 - 11 * Math.sin(an - 0.45));
    ctx.lineTo(x2 - 11 * Math.cos(an + 0.45), y2 - 11 * Math.sin(an + 0.45));
    ctx.fill();
  };
  const w = (v: number) => Math.max(1.2, Math.min(9, 2.5 * v));
  arrow(cx, ys[0] + 24, cx, ys[1] - 24, cols[0], w(a.H));
  txt(`TRH（+）`, cx + 10, (ys[0] + ys[1]) / 2, cols[0], "left", "600 12px " + FF);
  arrow(cx, ys[1] + 24, cx, ys[2] - 30, cols[1], w(a.P));
  txt(`TSH（+）`, cx + 10, (ys[1] + ys[2]) / 2, cols[1], "left", "600 12px " + FF);
  arrow(cx, ys[2] + 32, cx, H - 14, cols[2], w(a.T));
  txt("甲状腺激素 → 几乎全身细胞：提高代谢", cx + 10, H - 22, cols[2], "left", "600 12px " + FF);
  // feedback
  const fx = cx - 110;
  ctx.strokeStyle = alpha(cols[2], 0.75);
  ctx.setLineDash([6, 4]);
  ctx.lineWidth = Math.max(1.2, Math.min(6, 1.6 * a.T));
  ctx.beginPath();
  ctx.moveTo(cx - 50, ys[2] + 10);
  ctx.lineTo(fx, ys[2] + 10);
  ctx.lineTo(fx, ys[0]);
  ctx.lineTo(cx - 64, ys[0]);
  ctx.moveTo(fx, ys[1]);
  ctx.lineTo(cx - 64, ys[1]);
  ctx.stroke();
  ctx.setLineDash([]);
  txt("（−）", cx - 66, ys[0] - 12, cols[2], "right", "700 12px " + FF);
  txt("（−）", cx - 66, ys[1] - 12, cols[2], "right", "700 12px " + FF);
  txt("负反馈", fx - 6, (ys[0] + ys[2]) / 2, cols[2], "right", "600 12px " + FF);
  if (c === "cold") txt("寒冷 → 神经", cx, ys[0] - 36, C.blue, "center", "600 12px " + FF);
  if (c === "inject") txt("外源甲状腺激素", cx + 70, ys[2] + 40, cols[2], "left", "600 12px " + FF);
  if (c === "graves") txt("抗体 → TSH 受体", cx + 70, ys[2] - 30, C.red, "left", "600 12px " + FF);
  if (c === "iodine") txt("缺碘：原料不足", cx + 70, ys[2] - 30, C.red, "left", "600 12px " + FF);
  // bars
  const bx = W < 520 ? W * 0.7 : W * 0.66,
    bw = Math.min(46, (W - bx - 20) / 3 - 10),
    by = H * 0.85,
    bh = H * 0.62;
  const vals = [a.H, a.P, a.T];
  const lab = ["TRH", "TSH", "甲状腺激素"];
  txt("相对于正常水平", bx, H * 0.14, C.ink, "left", "600 12px " + FF);
  const Y = (v: number) => by - (Math.min(v, 3) / 3) * bh;
  ctx.strokeStyle = alpha(C.ink, 0.5);
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(bx - 4, Y(1));
  ctx.lineTo(bx + 3 * (bw + 10), Y(1));
  ctx.stroke();
  ctx.setLineDash([]);
  txt("正常", bx - 6, Y(1), C.mute, "right", "11px " + FF);
  vals.forEach((v, i) => {
    const x = bx + i * (bw + 10);
    ctx.fillStyle = cols[i];
    ctx.fillRect(x, Y(v), bw, by - Y(v));
    txt(`${Math.round(v * 100)}%`, x + bw / 2, Y(v) - 9, C.ink, "center", "600 11px " + FF);
    txt(lab[i], x + bw / 2, by + 12, C.ink, "center", `600 ${i === 2 ? 10 : 11}px ` + FF);
  });
}

export function GkWentaiSim() {
  const [c, setC] = React.useState<Case>("normal");
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, Cc) => draw(ctx, W, H, Cc, c), [c]);
  const a = axis(c);
  const pc = (v: number) => `${Math.round(v * 100)}%`;
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[440px] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`${CASES[c].name}：TRH ${pc(a.H)}，TSH ${pc(a.P)}，甲状腺激素 ${pc(a.T)}`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">箭头越粗表示激素越多；虚线是甲状腺激素对下丘脑和垂体的负反馈。数值为示意模型。</p>
      </div>
      <div className="grid content-start gap-4">
        <Seg label="情况" value={c} options={(Object.keys(CASES) as Case[]).map((k) => ({ value: k, label: CASES[k].name }))} onChange={setC} />
        <Readout
          cells={[
            { label: "TRH", value: pc(a.H) },
            { label: "TSH", value: pc(a.P) },
            { label: "甲状腺激素", value: pc(a.T), tone: "red" },
          ]}
          cols={3}
        />
        <p className="rounded-md bg-panel px-3 py-2 text-[14px]" aria-live="polite">
          {CASES[c].why}
        </p>
      </div>
    </div>
  );
}
