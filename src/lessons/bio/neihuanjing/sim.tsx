"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, tone, useTicker } from "../_kit";

export type Case = "normal" | "starve" | "kidney" | "allergy" | "lymph" | "meta";
export const CASES: Record<Case, { name: string; pp: number; pi: number; k: number; lymph: number; why: string }> = {
  normal: { name: "正常", pp: 25, pi: 3, k: 1, lymph: 1, why: "血浆滤出到组织液的量，等于回流到血浆和进入淋巴液的量之和，组织液的量保持相对稳定。" },
  starve: { name: "长期营养不良", pp: 15, pi: 3, k: 1, lymph: 1, why: "蛋白质摄入不足，血浆蛋白减少，血浆渗透压降低：组织液回流到血浆的水减少，组织液增多。" },
  kidney: { name: "肾小球肾炎", pp: 18, pi: 3, k: 1, lymph: 1, why: "肾小球通透性增大，血浆蛋白随尿液丢失（蛋白尿），血浆渗透压降低，组织液增多。" },
  allergy: { name: "过敏反应", pp: 25, pi: 11, k: 1.5, lymph: 1, why: "组胺等使毛细血管壁通透性增大，血浆蛋白进入组织液，组织液渗透压升高，组织液增多。" },
  lymph: { name: "淋巴循环受阻", pp: 25, pi: 3, k: 1, lymph: 0.3, why: "丝虫等阻塞淋巴管，组织液不能顺利进入淋巴液，组织液增多。" },
  meta: { name: "局部组织代谢旺盛", pp: 25, pi: 7, k: 1, lymph: 1, why: "代谢产物增多，组织液渗透压升高，从血浆吸水，组织液增多（局部、轻度）。" },
};
const PA = 35,
  PV = 15,
  L0 = 8;
export function flows(c: Case, V: number) {
  const P = CASES[c];
  const Pt = 6 * (V - 1) - 1;
  const d = P.pp - P.pi;
  const art = P.k * (PA - Pt - d); // out of the capillary at the arterial end
  const ven = P.k * (d + Pt - PV); // back into the capillary at the venous end (negative = still leaking out)
  const lym = P.lymph * L0 * V;
  return { art, ven, lym, dV: art - ven - lym };
}
/** Steady tissue-fluid volume (normal = 1). */
export function steady(c: Case) {
  let V = 1;
  for (let i = 0; i < 400; i++) V += 0.02 * flows(c, V).dV;
  return V;
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: Case, V: number, t: number) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const f = flows(c, V);
  const x0 = W * 0.05,
    x1 = W * 0.95;
  const capY = H * 0.15,
    capH = Math.max(34, H * 0.1);
  const lymH = Math.max(22, H * 0.06);
  // the tissue space widens as fluid accumulates (V up to about 2.1)
  const avail = H - (capY + capH / 2) - lymH - 26;
  const baseH = avail / 1.35;
  const tissueH = baseH * (0.7 + 0.3 * Math.min(2.15, V));
  const tfTop = capY + capH / 2,
    tfBot = tfTop + tissueH;
  const lymY = tfBot + lymH / 2;
  ctx.fillStyle = alpha(tone(C, "#8fc7f0", "#3a6f99"), Math.min(0.75, 0.22 + 0.22 * V));
  ctx.fillRect(x0, tfTop, x1 - x0, tfBot - tfTop);
  // tissue cells: they drift apart as fluid accumulates
  const n = W < 500 ? 4 : 6;
  const cw = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const cx = x0 + cw * (i + 0.5);
    const cy = (tfTop + tfBot) / 2 + (i % 2 ? 1 : -1) * 6;
    const rw = cw * 0.33,
      rh = baseH * 0.3;
    ctx.fillStyle = tone(C, "#fbeee3", "#3a302a");
    ctx.strokeStyle = tone(C, "#b7937a", "#c8a890");
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rw, rh, 0, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = tone(C, "#c9a6d8", "#6b5080");
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(rw, rh) * 0.35, 0, 7);
    ctx.fill();
    if (i === 1) txt("细胞内液", cx, cy + rh + 12, C.ink, "center", "600 11px " + FF);
  }
  txt("组织液", x0 + 8, tfBot - 12, tone(C, "#1f5f99", "#9fd0ff"), "left", "700 13px " + FF);
  // capillary
  ctx.fillStyle = tone(C, "#f6c9c4", "#5a2a28");
  ctx.strokeStyle = tone(C, "#c0392b", "#e07a6e");
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x0, capY - capH / 2, x1 - x0, capH, capH / 2);
  ctx.fill();
  ctx.stroke();
  // red blood cells flowing
  for (let k = 0; k < 10; k++) {
    const u = (((k / 10 + t * 0.12) % 1) + 1) % 1;
    const x = x0 + capH / 2 + u * (x1 - x0 - capH);
    ctx.fillStyle = tone(C, "#d84a3d", "#e8685a");
    ctx.beginPath();
    ctx.ellipse(x, capY + (k % 2 ? 5 : -5), 7, 4, 0, 0, 7);
    ctx.fill();
  }
  txt("血浆（毛细血管）", W / 2, capY - capH / 2 - 10, tone(C, "#a5281c", "#f08a7e"), "center", "700 13px " + FF);
  txt("动脉端", x0, capY - capH / 2 - 10, C.mute, "left", "11px " + FF);
  txt("静脉端", x1, capY - capH / 2 - 10, C.mute, "right", "11px " + FF);
  // lymph capillary (blind-ended on the left)
  const lx0 = x0 + (x1 - x0) * 0.2;
  ctx.fillStyle = tone(C, "#d6f0d0", "#24402a");
  ctx.strokeStyle = tone(C, "#3d8a3a", "#7cc47a");
  ctx.beginPath();
  ctx.roundRect(lx0, lymY - lymH / 2, x1 - lx0, lymH, lymH / 2);
  ctx.fill();
  ctx.stroke();
  txt("淋巴液（毛细淋巴管）→ 经淋巴循环汇入血浆", lx0 + 8, lymY + lymH / 2 + 12, tone(C, "#2f6e2c", "#9fdc9c"), "left", "600 12px " + FF);

  // flow arrows with moving dots
  const arrow = (xa: number, ya: number, xb: number, yb: number, q: number, col: string) => {
    if (q <= 0.05) return;
    const w = Math.min(9, 1.5 + q * 0.35);
    const a = Math.atan2(yb - ya, xb - xa);
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(xa, ya);
    ctx.lineTo(xb - Math.cos(a) * 10, yb - Math.sin(a) * 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(xb, yb);
    ctx.lineTo(xb - 12 * Math.cos(a - 0.5) - Math.cos(a) * 2, yb - 12 * Math.sin(a - 0.5));
    ctx.lineTo(xb - 12 * Math.cos(a + 0.5) - Math.cos(a) * 2, yb - 12 * Math.sin(a + 0.5));
    ctx.fill();
    const m = Math.max(1, Math.round(q / 3));
    ctx.fillStyle = C.bg;
    for (let k = 0; k < m; k++) {
      const u = (k / m + t * (0.15 + q * 0.02)) % 1;
      ctx.beginPath();
      ctx.arc(xa + (xb - xa) * u * 0.92, ya + (yb - ya) * u * 0.92, Math.max(1.5, w * 0.3), 0, 7);
      ctx.fill();
    }
  };
  const blue = tone(C, "#1f6fb8", "#6fb2f0");
  const yIn = capY + capH / 2 + 4,
    yMid = tfTop + (tfBot - tfTop) * 0.22;
  arrow(x0 + (x1 - x0) * 0.12, yIn, x0 + (x1 - x0) * 0.12, yMid + 26, f.art, blue);
  if (f.ven >= 0) arrow(x0 + (x1 - x0) * 0.86, yMid + 26, x0 + (x1 - x0) * 0.86, yIn, f.ven, blue);
  else arrow(x0 + (x1 - x0) * 0.86, yIn, x0 + (x1 - x0) * 0.86, yMid + 26, -f.ven, blue);
  arrow(x0 + (x1 - x0) * 0.5, tfBot - (tfBot - tfTop) * 0.12, x0 + (x1 - x0) * 0.5, lymY - lymH / 2 - 2, f.lym, tone(C, "#3d8a3a", "#7cc47a"));
  txt(`滤出 ${Math.max(0, f.art).toFixed(0)}`, x0 + (x1 - x0) * 0.12 + 10, yMid + 6, blue, "left", "600 11px " + FF);
  txt(f.ven >= 0 ? `回流 ${f.ven.toFixed(0)}` : `仍在滤出 ${(-f.ven).toFixed(0)}`, x0 + (x1 - x0) * 0.86 - 10, yMid + 6, blue, "right", "600 11px " + FF);
  txt(`进入淋巴 ${f.lym.toFixed(0)}`, x0 + (x1 - x0) * 0.5 + 10, tfBot - (tfBot - tfTop) * 0.05, tone(C, "#2f6e2c", "#9fdc9c"), "left", "600 11px " + FF);
  const swell = V > 1.15;
  txt(swell ? `组织液 ${Math.round(V * 100)}%：组织水肿` : `组织液 ${Math.round(V * 100)}%`, W / 2, tfTop + 16, swell ? C.red : C.ink, "center", "700 13px " + FF);
}

export type NhHandle = { set: (c: Case) => void };

export function NeihuanjingSim({ ref }: { ref?: React.Ref<NhHandle> }) {
  const [c, setC] = React.useState<Case>("normal");
  const [V, setV] = React.useState(1);
  const [t, setT] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const target = React.useMemo(() => steady(c), [c]);
  useTicker(true, (dt) => {
    setT((x) => x + dt);
    if (Math.abs(V - target) > 0.002) setV((v) => v + (target - v) * Math.min(1, dt * 1.2));
  });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, Cc) => draw(ctx, W, H, Cc, c, V, t), [c, V, t]);
  React.useImperativeHandle(ref, () => ({
    set(x) {
      setC(x);
      bringIntoView(rootRef.current);
    },
  }));
  const f = flows(c, V);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[460px] overflow-hidden rounded-lg border bg-background lg:h-[420px]">
          <canvas ref={canvasRef} role="img" aria-label={`${CASES[c].name}：组织液稳定在正常的 ${Math.round(target * 100)}%`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">箭头粗细表示水分移动的多少（相对值）。动脉端血压高，血浆中的水和小分子滤出成为组织液；静脉端大部分回流到血浆，少部分进入毛细淋巴管成为淋巴液。</p>
      </div>
      <div className="grid content-start gap-4">
        <Seg label="情况" value={c} options={(Object.keys(CASES) as Case[]).map((k) => ({ value: k, label: CASES[k].name }))} onChange={setC} />
        <Readout
          cells={[
            { label: "组织液量", value: `${Math.round(V * 100)}%`, tone: V > 1.15 ? "red" : undefined },
            { label: "动脉端滤出", value: Math.max(0, f.art).toFixed(1) },
            { label: "静脉端回流", value: f.ven.toFixed(1) },
            { label: "进入淋巴", value: f.lym.toFixed(1) },
          ]}
          cols={2}
        />
        <p className="rounded-md bg-panel px-3 py-2 text-[14px]" aria-live="polite">
          {CASES[c].why}
        </p>
      </div>
    </div>
  );
}
