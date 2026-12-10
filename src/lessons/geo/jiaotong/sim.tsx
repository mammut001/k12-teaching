"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha } from "../_kit";

/* ---------------- freight cost by mode (schematic, 元 per t) ---------------- */

export type ModeKey = "road" | "rail" | "water" | "air";
export const MODES: Record<ModeKey, { name: string; a: number; b: number; v: number; col: string }> = {
  road: { name: "公路", a: 15, b: 0.4, v: 60, col: "#e0a030" },
  rail: { name: "铁路", a: 40, b: 0.15, v: 70, col: "#d0352b" },
  water: { name: "水运", a: 80, b: 0.05, v: 18, col: "#1f63b8" },
  air: { name: "航空", a: 300, b: 2.5, v: 700, col: "#7d6fb0" },
};
export const costOf = (k: ModeKey, d: number) => MODES[k].a + MODES[k].b * d;
export const hoursOf = (k: ModeKey, d: number) => d / MODES[k].v + (k === "air" ? 3 : k === "water" ? 12 : k === "rail" ? 6 : 1);
export function cheapest(d: number, withAir = false) {
  const ks: ModeKey[] = withAir ? ["road", "rail", "water", "air"] : ["road", "rail", "water"];
  return ks.reduce((best, k) => (costOf(k, d) < costOf(best, d) ? k : best), ks[0]);
}

type Era = "river" | "rail" | "hsr";
type View = "cost" | "town";
export type JtCfg = { view: View; d: number; era: Era };
export const START: JtCfg = { view: "cost", d: 250, era: "river" };

function drawCost(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: JtCfg) {
  const { txt, seg, dot } = makePen(ctx, C);
  const box = { x: 50, y: 40, w: W - 70, h: H - 96 };
  const DMAX = 800,
    CMAX = 160;
  const X = (d: number) => box.x + (d / DMAX) * box.w,
    Y = (v: number) => box.y + box.h - (v / CMAX) * box.h;
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  for (let d = 0; d <= DMAX; d += 200) txt(`${d}`, X(d), box.y + box.h + 12, C.mute, "center", "11px " + FF);
  for (let v = 0; v <= CMAX; v += 40) {
    ctx.strokeStyle = C.grid;
    seg(box.x, Y(v), box.x + box.w, Y(v));
    txt(`${v}`, box.x - 6, Y(v), C.mute, "right", "11px " + FF);
  }
  // cheapest band
  let prev = cheapest(0);
  let start = 0;
  for (let d = 1; d <= DMAX; d++) {
    const k = cheapest(d);
    if (k !== prev || d === DMAX) {
      ctx.fillStyle = alpha(MODES[prev].col, 0.12);
      ctx.fillRect(X(start), box.y, X(d) - X(start), box.h);
      txt(`${MODES[prev].name}最省`, (X(start) + X(d)) / 2, box.y + 14, MODES[prev].col, "center", "700 12px " + FF);
      prev = k;
      start = d;
    }
  }
  (["road", "rail", "water"] as ModeKey[]).forEach((k) => {
    const m = MODES[k];
    ctx.strokeStyle = m.col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    let s = false;
    for (let d = 0; d <= DMAX; d += 4) {
      const v = costOf(k, d);
      if (v > CMAX) break;
      if (s) ctx.lineTo(X(d), Y(v));
      else {
        ctx.moveTo(X(d), Y(v));
        s = true;
      }
    }
    ctx.stroke();
    const dl = k === "road" ? 300 : k === "rail" ? 650 : 750;
    txt(m.name, X(dl), Y(Math.min(CMAX - 6, costOf(k, dl))) - 12, m.col, "center", "700 12px " + FF);
  });
  ctx.strokeStyle = alpha(C.ink, 0.6);
  ctx.setLineDash([4, 4]);
  seg(X(c.d), box.y, X(c.d), box.y + box.h);
  ctx.setLineDash([]);
  (["road", "rail", "water"] as ModeKey[]).forEach((k) => {
    const v = costOf(k, c.d);
    if (v <= CMAX) dot(X(c.d), Y(v), 5, MODES[k].col, "#ffffff");
  });
  txt("每吨货物的运费 / 元（含装卸等固定费用）", box.x, box.y - 14, C.ink, "left", "600 12px " + FF);
  txt("运输距离 / km", box.x + box.w, box.y + box.h + 28, C.ink, "right", "600 12px " + FF);
}

const TOWNS: { name: string; x: number; y: number; size: Record<Era, number> }[] = [
  { name: "河港甲", x: 0.22, y: 0.55, size: { river: 18, rail: 11, hsr: 12 } },
  { name: "河港乙", x: 0.62, y: 0.6, size: { river: 13, rail: 9, hsr: 9 } },
  { name: "枢纽丙", x: 0.45, y: 0.3, size: { river: 5, rail: 18, hsr: 22 } },
  { name: "站点丁", x: 0.78, y: 0.18, size: { river: 4, rail: 10, hsr: 12 } },
  { name: "高铁新城戊", x: 0.3, y: 0.82, size: { river: 3, rail: 4, hsr: 13 } },
];

function drawTown(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: JtCfg) {
  const { txt, seg } = makePen(ctx, C);
  const X = (u: number) => 20 + u * (W - 40),
    Y = (v: number) => 34 + v * (H - 60);
  ctx.fillStyle = alpha("#7fae5a", 0.15);
  ctx.fillRect(X(0), Y(0), W - 40, H - 60);
  // river
  ctx.strokeStyle = alpha("#3d8ad6", 0.85);
  ctx.lineWidth = 10;
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const u = i / 60;
    const v = 0.58 + 0.05 * Math.sin(u * 7);
    if (i) ctx.lineTo(X(u), Y(v));
    else ctx.moveTo(X(u), Y(v));
  }
  ctx.stroke();
  txt("河流（航运）", X(0.05), Y(0.66), C.blue, "left", "600 12px " + FF);
  const railCol = c.era === "river" ? alpha(C.ink, 0) : C.ink;
  if (c.era !== "river") {
    ctx.strokeStyle = railCol;
    ctx.lineWidth = 3;
    seg(X(0), Y(0.42), X(1), Y(0.12));
    seg(X(0.45), Y(0.3), X(0.5), Y(1));
    ctx.setLineDash([2, 8]);
    ctx.lineWidth = 7;
    seg(X(0), Y(0.42), X(1), Y(0.12));
    seg(X(0.45), Y(0.3), X(0.5), Y(1));
    ctx.setLineDash([]);
    txt("铁路", X(0.9), Y(0.13) - 14, C.ink, "center", "600 12px " + FF);
  }
  if (c.era === "hsr") {
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 3;
    seg(X(0.45), Y(0.3), X(0.3), Y(0.82));
    seg(X(0.3), Y(0.82), X(0), Y(0.95));
    seg(X(0), Y(0.78), X(1), Y(0.9));
    txt("高铁 / 高速公路", X(0.85), Y(0.9) - 14, C.red, "center", "600 12px " + FF);
  }
  TOWNS.forEach((t) => {
    const r = t.size[c.era];
    ctx.fillStyle = alpha("#b2502e", 0.8);
    ctx.beginPath();
    ctx.arc(X(t.x), Y(t.y), r, 0, 7);
    ctx.fill();
    txt(t.name, X(t.x), Y(t.y) - r - 9, C.ink, "center", "700 12px " + FF);
  });
  txt({ river: "以河运为主的年代", rail: "铁路通车以后", hsr: "高铁、高速公路时代" }[c.era], 10, 16, C.ink, "left", "700 13px " + FF);
  txt("圆圈大小表示城镇规模（示意）", W - 10, 16, C.mute, "right", "12px " + FF);
}

export type JtHandle = { go: (c: Partial<JtCfg>) => void };

export function JiaotongSim({ ref }: { ref?: React.Ref<JtHandle> }) {
  const [c, setC] = React.useState<JtCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<JtCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.view === "cost") drawCost(ctx, W, H, C, c);
      else drawTown(ctx, W, H, C, c);
    },
    [c],
  );
  const best = cheapest(c.d);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[480px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(420px,44vw,520px)]">
          <canvas ref={canvasRef} role="img" aria-label={c.view === "cost" ? "不同运输方式运费随距离变化示意图" : "交通方式变化与城镇兴衰示意图"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意：运价、速度和装卸时间都是假设值，只表示各种运输方式的相对特点。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.view} onChange={(view) => set({ view })} options={[{ value: "cost", label: "选哪种运输方式" }, { value: "town", label: "交通与城镇兴衰" }]} />
        {c.view === "cost" ? (
          <>
            <LabeledSlider label="运输距离" ariaLabel="运输距离" value={c.d} display={`${c.d} km`} min={10} max={800} step={10} onChange={(d) => set({ d })} />
            <Readout
              cols={2}
              cells={[
                { label: "运费最低", value: MODES[best].name, tone: "red" },
                { label: `${MODES[best].name}每吨运费`, value: `${fm(costOf(best, c.d))} 元`, tone: "blue" },
                { label: "公路用时（约）", value: `${fm(hoursOf("road", c.d))} h` },
                { label: "航空用时（约）", value: `${fm(hoursOf("air", c.d))} h` },
              ]}
            />
            <p className="text-[14px] leading-relaxed">公路机动灵活、装卸方便，适合短途；铁路运量大、运费较低，适合中长途大宗货物；水运运量最大、运价最低，但速度慢、受航道限制；航空最快但最贵，适合急需、贵重、鲜活的小件货物；管道适合输送石油、天然气。</p>
          </>
        ) : (
          <>
            <Seg label="年代" value={c.era} onChange={(era) => set({ era })} options={[{ value: "river", label: "河运时代" }, { value: "rail", label: "铁路时代" }, { value: "hsr", label: "高铁时代" }]} />
            <p className="text-[14px] leading-relaxed">
              {c.era === "river"
                ? "以水运为主时，城镇沿河分布，河港城市最繁华。"
                : c.era === "rail"
                  ? "铁路通车后，铁路枢纽和沿线站点迅速发展；不通铁路、只靠河运的港口城市地位下降。我国历史上的扬州、郑州就分别经历过衰落和兴起。"
                  : "高铁、高速公路建成后，沿线出现新的增长点（如高铁新城），时空距离缩短，城市之间的联系加强，商业网点也向交通便利处集聚。"}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
