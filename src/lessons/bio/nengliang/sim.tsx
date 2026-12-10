"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, sig, tone } from "../_kit";

export const LEVELS = ["生产者", "初级消费者", "次级消费者", "三级消费者"];
export type Pyr = "energy" | "number" | "mass";
export const PYR_NAME: Record<Pyr, string> = { energy: "能量金字塔", number: "数量金字塔（一棵树上的昆虫和鸟）", mass: "生物量金字塔（某海域）" };

/** Assimilated energy of each level and where it goes (kJ). */
export function flow(E1: number, eff: number) {
  const out: { E: number; resp: number; next: number; decomp: number; unused: number }[] = [];
  let E = E1;
  for (let i = 0; i < LEVELS.length; i++) {
    const resp = (i === 0 ? 0.5 : 0.6) * E;
    const next = i < LEVELS.length - 1 ? eff * E : 0;
    const rest = Math.max(0, E - resp - next);
    out.push({ E, resp, next, decomp: rest * 0.7, unused: rest * 0.3 });
    E = next;
  }
  return out;
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, E1: number, eff: number, sel: number, pyr: Pyr) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const f = flow(E1, eff);
  const wide = W >= 700;
  const area = wide ? { x: 12, y: 30, w: W * 0.62 - 20, h: H - 44 } : { x: 8, y: 30, w: W - 16, h: H * 0.62 - 36 };
  const green = tone(C, "#2e7d32", "#7cc47a"),
    orange = tone(C, "#d35400", "#f0a050"),
    brown = tone(C, "#8d6e4f", "#c8a27a");
  txt("能量流动（数值单位：kJ）", area.x, 14, C.ink, "left", "700 13px " + FF);
  const n = LEVELS.length;
  const rowH = area.h / n;
  const boxW = Math.min(150, area.w * 0.36);
  const bx = area.x + (wide ? 40 : 4);
  const maxW = 26;
  const wOf = (v: number) => Math.max(1.5, (Math.sqrt(v / E1) * maxW));
  // sun
  txt("☀ 太阳能", bx + boxW / 2, area.y + 4, tone(C, "#b08400", "#f0c050"), "center", "600 12px " + FF);
  f.forEach((lv, i) => {
    const y = area.y + 16 + i * rowH;
    const h = Math.min(44, rowH * 0.5);
    const on = i === sel;
    ctx.fillStyle = alpha(green, on ? 0.28 : 0.12 + 0.12 * (1 - i / n));
    ctx.strokeStyle = on ? C.red : green;
    ctx.lineWidth = on ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, y, boxW, h, 8);
    ctx.fill();
    ctx.stroke();
    txt(LEVELS[i], bx + boxW / 2, y + h * 0.35, C.ink, "center", "700 12px " + FF);
    txt(`同化 ${sig(lv.E, 3)}`, bx + boxW / 2, y + h * 0.72, C.ink, "center", "11px " + FF);
    // respiration (heat) to the right
    const rx = bx + boxW;
    ctx.strokeStyle = alpha(orange, 0.85);
    ctx.lineWidth = wOf(lv.resp);
    ctx.beginPath();
    ctx.moveTo(rx, y + h * 0.3);
    ctx.lineTo(rx + area.w * 0.16, y + h * 0.3);
    ctx.stroke();
    txt(`呼吸散失 ${sig(lv.resp, 3)}`, rx + area.w * 0.16 + 4, y + h * 0.3, orange, "left", "11px " + FF);
    ctx.strokeStyle = alpha(brown, 0.85);
    ctx.lineWidth = wOf(lv.decomp);
    ctx.beginPath();
    ctx.moveTo(rx, y + h * 0.78);
    ctx.lineTo(rx + area.w * 0.1, y + h * 0.78);
    ctx.stroke();
    txt(`分解者 ${sig(lv.decomp, 3)}　未利用 ${sig(lv.unused, 3)}`, rx + area.w * 0.1 + 4, y + h * 0.78, brown, "left", "11px " + FF);
    // to the next level
    if (i < n - 1) {
      ctx.strokeStyle = alpha(green, 0.9);
      ctx.lineWidth = wOf(lv.next);
      ctx.beginPath();
      ctx.moveTo(bx + boxW / 2, y + h);
      ctx.lineTo(bx + boxW / 2, y + rowH - 4);
      ctx.stroke();
      txt(`${Math.round(eff * 100)}%`, bx + boxW / 2 + 10, y + h + (rowH - h) / 2, green, "left", "600 11px " + FF);
    }
  });

  // pyramid
  const pa = wide ? { x: W * 0.62 + 10, y: 40, w: W * 0.38 - 24, h: H - 70 } : { x: 10, y: H * 0.62 + 24, w: W - 20, h: H * 0.38 - 40 };
  txt(PYR_NAME[pyr], pa.x, pa.y - 16, C.ink, "left", "700 12px " + FF);
  const vals: number[] = pyr === "energy" ? f.map((l) => l.E) : pyr === "number" ? [1, 2000, 60, 2] : [4, 21, 3, 1];
  const lab = (v: number, i: number) => (pyr === "energy" ? sig(v, 3) + " kJ" : pyr === "number" ? `${v} ${["棵树", "只昆虫", "只小鸟", "只鹰"][i]}` : `${["浮游植物", "浮游动物", "小鱼", "大鱼"][i]} ${v}`);
  const scale = (v: number) => (pyr === "energy" ? Math.sqrt(v / Math.max(...vals)) : v / Math.max(...vals));
  const bh = pa.h / n - 6;
  vals.forEach((v, i) => {
    const w = Math.max(6, scale(v) * pa.w * 0.9);
    const y = pa.y + pa.h - (i + 1) * (bh + 6);
    ctx.fillStyle = alpha(green, 0.25 + 0.15 * i);
    ctx.fillRect(pa.x + (pa.w - w) / 2, y, w, bh);
    txt(lab(v, i), pa.x + pa.w / 2, y + bh / 2, C.ink, "center", "600 11px " + FF);
  });
  if (pyr === "energy") txt("（按平方根缩放，否则上层看不见）", pa.x, pa.y + pa.h + 14, C.mute, "left", "11px " + FF);
}

export type NlHandle = { set: (s: { eff?: number; sel?: number; pyr?: Pyr }) => void };

export function NengliangSim({ ref }: { ref?: React.Ref<NlHandle> }) {
  const [E1, setE1] = React.useState(10000);
  const [eff, setEff] = React.useState(0.1);
  const [sel, setSel] = React.useState(1);
  const [pyr, setPyr] = React.useState<Pyr>("energy");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, E1, eff, sel, pyr), [E1, eff, sel, pyr]);
  React.useImperativeHandle(ref, () => ({
    set(s) {
      if (s.eff !== undefined) setEff(s.eff);
      if (s.sel !== undefined) setSel(s.sel);
      if (s.pyr) setPyr(s.pyr);
      bringIntoView(rootRef.current);
    },
  }));
  const f = flow(E1, eff);
  const lv = f[sel];
  const intake = lv.E / 0.8; // assume 80 % of what is eaten is assimilated
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[640px] overflow-hidden rounded-lg border bg-background lg:h-[460px]">
          <canvas ref={canvasRef} role="img" aria-label={`传递效率 ${Math.round(eff * 100)}%：各营养级同化量 ${f.map((l) => sig(l.E, 3)).join("、")} kJ`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">箭头粗细表示能量多少（示意）。每个营养级同化的能量，一部分经呼吸作用以热能形式散失，一部分流入下一营养级，一部分流向分解者，还有一部分暂时未被利用。</p>
      </div>
      <div className="grid content-start gap-4">
        <LabeledSlider label="生产者固定的太阳能" value={E1} display={`${E1} kJ`} min={2000} max={20000} step={1000} onChange={setE1} ariaLabel="生产者固定的太阳能" />
        <LabeledSlider label="相邻营养级间的传递效率" value={Math.round(eff * 100)} display={`${Math.round(eff * 100)}%`} min={10} max={20} step={1} onChange={(v) => setEff(v / 100)} ariaLabel="传递效率" />
        <Seg label="看哪个营养级的去向" value={sel} options={LEVELS.map((l, i) => ({ value: i, label: l }))} onChange={setSel} />
        <Readout
          cells={
            sel === 0
              ? [
                  { label: "固定（同化）", value: sig(lv.E, 3), tone: "blue" },
                  { label: "呼吸散失", value: sig(lv.resp, 3) },
                  { label: "流入下一级", value: sig(lv.next, 3), tone: "red" },
                  { label: "分解者 + 未利用", value: sig(lv.decomp + lv.unused, 3) },
                ]
              : [
                  { label: "摄入量（示意）", value: sig(intake, 3) },
                  { label: "粪便（属上一级）", value: sig(intake - lv.E, 3) },
                  { label: "同化量", value: sig(lv.E, 3), tone: "blue" },
                  { label: "呼吸散失", value: sig(lv.resp, 3) },
                  { label: "流入下一级", value: sel === 3 ? "—" : sig(lv.next, 3), tone: "red" },
                  { label: "分解者 + 未利用", value: sig(lv.decomp + lv.unused, 3) },
                ]
          }
          cols={2}
        />
        <Seg label="金字塔" value={pyr} options={(Object.keys(PYR_NAME) as Pyr[]).map((p) => ({ value: p, label: p === "energy" ? "能量" : p === "number" ? "数量" : "生物量" }))} onChange={setPyr} />
      </div>
    </div>
  );
}
