"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha } from "../_kit";

/* ---------------- demographic transition (schematic, per mille) ---------------- */

const sig = (x: number) => 1 / (1 + Math.exp(-x));
/** s: 0 … 1 through the transition. */
export const birth = (s: number) => 9 + 31 * (1 - sig((s - 0.6) * 14));
export const death = (s: number) => 10 + 25 * (1 - sig((s - 0.3) * 14));
export const growth = (s: number) => birth(s) - death(s);
export function stageOf(s: number) {
  const b = birth(s),
    d = death(s);
  if (d > 28) return { name: "原始型", sub: "高出生率、高死亡率、低自然增长率" };
  if (b - d > 8 && b > 28) return { name: "传统型", sub: "高出生率、低死亡率、高自然增长率" };
  if (b > 16) return { name: "向现代型过渡", sub: "出生率明显下降，自然增长率仍较高" };
  return { name: "现代型", sub: "低出生率、低死亡率、低自然增长率" };
}

/** Schematic age structure: stable population with growth rate r (‰) and life expectancy e (years). */
export function pyramid(s: number) {
  const r = growth(s) / 1000;
  const m0 = 0.4 * (1 - sig((s - 0.3) * 10)); // child mortality
  const L = 50 + 42 * sig((s - 0.45) * 6); // adult longevity scale
  const surv = (a: number) => (a < 5 ? 1 - m0 / 2 : 1 - m0) * Math.exp(-Math.pow(a / L, 3));
  const groups = Array.from({ length: 17 }, (_, i) => i * 5 + 2.5);
  const raw = groups.map((a) => Math.exp(-r * a) * surv(a));
  const tot = raw.reduce((x, y) => x + y, 0);
  const share = raw.map((x) => x / tot);
  const young = share.slice(0, 3).reduce((x, y) => x + y, 0);
  const old = share.slice(13).reduce((x, y) => x + y, 0);
  const type = old >= 0.1 ? "老年型" : young >= 0.3 ? "年轻型" : "成年型";
  return { share, young, old, type };
}

/* ---------------- carrying capacity ---------------- */

export const capacity = (land: number, yieldT: number, need: number) => (land * yieldT * 1000) / need; // 万人, land in 万 ha, yield t/ha, need kg per person

type Mode = "trans" | "pyr" | "cap";
export type RkCfg = { mode: Mode; s: number; land: number; yld: number; need: number; trade: number };
export const START: RkCfg = { mode: "trans", s: 0.45, land: 50, yld: 6, need: 400, trade: 0 };

function drawTrans(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: RkCfg) {
  const { txt, seg, dot } = makePen(ctx, C);
  const box = { x: 46, y: 34, w: W - 66, h: H - 90 };
  const X = (s: number) => box.x + s * box.w;
  const Y = (v: number) => box.y + box.h - (v / 45) * box.h;
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  for (let v = 0; v <= 40; v += 10) {
    ctx.strokeStyle = C.grid;
    seg(box.x, Y(v), box.x + box.w, Y(v));
    txt(`${v}`, box.x - 6, Y(v), C.mute, "right", "11px " + FF);
  }
  // shade natural growth
  ctx.fillStyle = alpha(C.red, 0.12);
  ctx.beginPath();
  for (let i = 0; i <= 200; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, X(i / 200), Y(birth(i / 200)));
  for (let i = 200; i >= 0; i--) ctx.lineTo(X(i / 200), Y(death(i / 200)));
  ctx.closePath();
  ctx.fill();
  const line = (f: (s: number) => number, col: string, w: number) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, X(i / 200), Y(f(i / 200)));
    ctx.stroke();
  };
  line(birth, C.red, 3);
  line(death, C.blue, 3);
  line(growth, alpha(C.ink, 0.6), 1.5);
  txt("出生率", X(0.08), Y(birth(0.08)) - 12, C.red, "left", "700 12px " + FF);
  txt("死亡率", X(0.08), Y(death(0.08)) + 14, C.blue, "left", "700 12px " + FF);
  txt("自然增长率", X(0.5), Y(growth(0.5)) - 10, C.ink, "center", "600 11px " + FF);
  [0.15, 0.42, 0.68, 0.9].forEach((s, i) => txt(["原始型", "传统型", "过渡", "现代型"][i], X(s), box.y + box.h + 14, C.mute, "center", "12px " + FF));
  ctx.strokeStyle = alpha(C.ink, 0.6);
  ctx.setLineDash([4, 4]);
  seg(X(c.s), box.y, X(c.s), box.y + box.h);
  ctx.setLineDash([]);
  dot(X(c.s), Y(birth(c.s)), 5, C.red);
  dot(X(c.s), Y(death(c.s)), 5, C.blue);
  txt("人口增长模式的转变（示意，单位 ‰）", box.x, 16, C.ink, "left", "600 13px " + FF);
  txt("时间 / 社会经济发展 →", box.x + box.w, box.y + box.h + 34, C.ink, "right", "600 12px " + FF);
}

function drawPyr(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: RkCfg) {
  const { txt, seg } = makePen(ctx, C);
  const p = pyramid(c.s);
  const cx = W / 2,
    top = 30,
    bot = H - 34;
  const bh = (bot - top) / 17;
  const mx = Math.max(...p.share);
  const half = Math.min(W * 0.42, 320);
  for (let i = 0; i < 17; i++) {
    const w = (p.share[i] / 2 / (mx / 2)) * half * 0.95;
    const y = bot - (i + 1) * bh;
    const col = i < 3 ? "#4f9a58" : i >= 13 ? "#b2502e" : "#7d8ea3";
    ctx.fillStyle = alpha(col, 0.9);
    ctx.fillRect(cx - w, y + 1, w - 2, bh - 2);
    ctx.fillRect(cx + 2, y + 1, w - 2, bh - 2);
    if (i % 2 === 0) txt(i === 16 ? "80+" : `${i * 5}`, cx, y + bh / 2, C.ink, "center", "10px " + FF);
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1;
  seg(cx - half, bot, cx + half, bot);
  txt("男", cx - half * 0.6, top - 10, C.ink, "center", "600 12px " + FF);
  txt("女", cx + half * 0.6, top - 10, C.ink, "center", "600 12px " + FF);
  txt("年龄 / 岁", cx, bot + 16, C.mute, "center", "11px " + FF);
  txt("0～14 岁", 12, bot - bh * 1.5, "#4f9a58", "left", "700 12px " + FF);
  txt("65 岁以上", 12, top + bh * 2, "#b2502e", "left", "700 12px " + FF);
}

function drawCap(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: RkCfg) {
  const { txt } = makePen(ctx, C);
  const cap = capacity(c.land, c.yld, c.need) * (1 + c.trade / 100);
  const n = Math.min(400, Math.round(cap / 10));
  const cols = Math.max(10, Math.floor((W - 40) / 22));
  for (let i = 0; i < n; i++) {
    const x = 20 + (i % cols) * 22 + 11,
      y = 74 + Math.floor(i / cols) * 30;
    if (y > H - 16) break;
    ctx.fillStyle = C.blue;
    ctx.beginPath();
    ctx.arc(x, y - 8, 5, 0, 7);
    ctx.fill();
    ctx.fillRect(x - 5, y - 1, 10, 13);
  }
  txt(`可以养活约 ${fm(cap)} 万人（每个小人代表 10 万人）`, 12, 20, C.ink, "left", "700 14px " + FF);
  txt("粮食产量 = 耕地 × 单产；人口容量 ≈ 粮食产量 ÷ 人均需求", 12, 40, C.mute, "left", "12px " + FF);
}

export type RkHandle = { go: (c: Partial<RkCfg>) => void };

export function RenkouSim({ ref }: { ref?: React.Ref<RkHandle> }) {
  const [c, setC] = React.useState<RkCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<RkCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.mode === "trans") drawTrans(ctx, W, H, C, c);
      else if (c.mode === "pyr") drawPyr(ctx, W, H, C, c);
      else drawCap(ctx, W, H, C, c);
    },
    [c],
  );
  const st = stageOf(c.s);
  const p = pyramid(c.s);
  const cap = capacity(c.land, c.yld, c.need) * (1 + c.trade / 100);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[500px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(420px,44vw,520px)]">
          <canvas ref={canvasRef} role="img" aria-label="人口示意图：人口增长模式、人口年龄结构或人口容量" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意模型，曲线和数字不代表某个具体国家。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "trans", label: "增长模式" }, { value: "pyr", label: "年龄结构" }, { value: "cap", label: "人口容量" }]} />
        {c.mode !== "cap" && <LabeledSlider label="社会经济发展阶段" ariaLabel="发展阶段" value={c.s} display={st.name} min={0} max={1} step={0.01} onChange={(s) => set({ s })} />}
        {c.mode === "trans" && (
          <>
            <Readout
              cols={2}
              cells={[
                { label: "出生率", value: `${fm(birth(c.s))}‰`, tone: "red" },
                { label: "死亡率", value: `${fm(death(c.s))}‰`, tone: "blue" },
                { label: "自然增长率", value: `${fm(growth(c.s))}‰` },
              ]}
            />
            <p className="text-[14px] leading-relaxed">
              <b>{st.name}</b>：{st.sub}。死亡率先随医疗卫生条件改善而下降，出生率要等观念、教育和社会保障变化后才下降，所以中间会出现人口快速增长的阶段。
            </p>
          </>
        )}
        {c.mode === "pyr" && (
          <>
            <Readout
              cols={2}
              cells={[
                { label: "0～14 岁占比", value: `${fm(p.young * 100)}%`, tone: "blue" },
                { label: "65 岁以上占比", value: `${fm(p.old * 100)}%`, tone: "red" },
                { label: "年龄结构类型", value: p.type },
              ]}
            />
            <p className="text-[14px] leading-relaxed">塔底宽、塔顶尖是年轻型；上下宽度相近是成年型；塔底收缩是老年型。65 岁以上人口占比超过 7%，一般认为进入老龄化社会。</p>
          </>
        )}
        {c.mode === "cap" && (
          <>
            <LabeledSlider label="耕地面积" ariaLabel="耕地面积" value={c.land} display={`${c.land} 万 ha`} min={5} max={120} step={1} onChange={(land) => set({ land })} />
            <LabeledSlider label="粮食单产（科技水平）" ariaLabel="单产" value={c.yld} display={`${c.yld} t/ha`} min={2} max={12} step={0.5} onChange={(yld) => set({ yld })} />
            <LabeledSlider label="人均粮食需求（消费水平）" ariaLabel="人均需求" value={c.need} display={`${c.need} kg/年`} min={250} max={700} step={10} onChange={(need) => set({ need })} />
            <LabeledSlider label="从区外调入粮食（开放程度）" ariaLabel="调入比例" value={c.trade} display={`${c.trade}%`} min={0} max={100} step={5} onChange={(trade) => set({ trade })} />
            <Readout cols={2} cells={[{ label: "可供养人口", value: `${fm(cap)} 万人`, tone: "red" }]} />
            <p className="text-[14px] leading-relaxed">资源越多、科技越发达、对外开放程度越高，人口容量越大；消费水平越高，人口容量越小。合理的人口容量还要保证合适的生活质量，并给子孙留有余地，通常小于最大容量。</p>
          </>
        )}
      </div>
    </div>
  );
}
