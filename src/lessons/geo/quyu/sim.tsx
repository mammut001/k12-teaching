"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha, plainText } from "../_kit";

const sig = (x: number) => 1 / (1 + Math.exp(-x));
/** Schematic shares of the three sectors through the development of a region, s from 0 to 1. */
export function shares(s: number) {
  const p1 = 0.7 - 0.65 * sig((s - 0.3) * 8);
  const p2 = 0.15 + 0.35 * Math.exp(-Math.pow((s - 0.55) / 0.22, 2));
  return [p1, p2, 1 - p1 - p2];
}
export function stageOf([p1, p2, p3]: number[]) {
  if (p1 > 0.4) return { name: "初期阶段", text: "以农业为主，工业基础薄弱，经济增长慢，区域内部差异小。" };
  if (p2 >= p3) return { name: "成长阶段（工业化）", text: "工业化快速推进，第二产业比重上升并占主导，人口和产业向城市集聚，经济快速增长，也容易出现环境问题。" };
  if (p2 > 0.25) return { name: "转型阶段", text: "传统工业竞争力下降，需要调整产业结构，发展高新技术产业和服务业，治理环境。" };
  return { name: "再生阶段（后工业化）", text: "以服务业和高新技术产业为主，第三产业比重高，经济发展质量高，环境改善。" };
}
const COL = ["#5f9a4a", "#7d6fb0", "#e0a030"];
const NAME = ["第一产业", "第二产业", "第三产业"];

type Mode = "area" | "tri";
export type QyCfg = { mode: Mode; s: number };
export const START: QyCfg = { mode: "area", s: 0.5 };

function drawArea(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: QyCfg) {
  const { txt, seg } = makePen(ctx, C);
  const box = { x: 50, y: 36, w: W - 70, h: H - 90 };
  const X = (s: number) => box.x + s * box.w,
    Y = (v: number) => box.y + box.h - v * box.h;
  const N = 200;
  for (let k = 2; k >= 0; k--) {
    ctx.fillStyle = alpha(COL[k], 0.8);
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const sh = shares(i / N);
      const top = sh.slice(0, k + 1).reduce((a, b) => a + b, 0);
      if (i) ctx.lineTo(X(i / N), Y(top));
      else ctx.moveTo(X(i / N), Y(top));
    }
    ctx.lineTo(X(1), Y(0));
    ctx.lineTo(X(0), Y(0));
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  for (let v = 0; v <= 1; v += 0.25) txt(`${v * 100}%`, box.x - 6, Y(v), C.mute, "right", "11px " + FF);
  const sh = shares(0.08);
  plainText(ctx, "第一产业", X(0.08), Y(sh[0] / 2), "#ffffff", "left", "700 13px " + FF);
  const s2 = shares(0.55);
  plainText(ctx, "第二产业", X(0.5), Y(s2[0] + s2[1] / 2), "#ffffff", "center", "700 13px " + FF);
  const s3 = shares(0.92);
  txt("第三产业", X(0.92), Y(1 - s3[2] / 2), C.ink, "right", "700 13px " + FF);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  seg(X(c.s), box.y, X(c.s), box.y + box.h);
  ctx.setLineDash([]);
  ["初期", "成长", "转型", "再生"].forEach((n, i) => txt(n, X([0.12, 0.42, 0.68, 0.9][i]), box.y + box.h + 14, C.mute, "center", "12px " + FF));
  txt("区域发展 →", box.x + box.w, box.y + box.h + 32, C.ink, "right", "600 12px " + FF);
  txt("三次产业占国内生产总值的比重（示意）", box.x, 16, C.ink, "left", "600 13px " + FF);
}

function drawTri(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: QyCfg) {
  const { txt, dot } = makePen(ctx, C);
  const side = Math.min(W - 150, (H - 80) / 0.87);
  const cx = W / 2;
  const top = { x: cx, y: 40 },
    bl = { x: cx - side / 2, y: 40 + side * 0.866 },
    br = { x: cx + side / 2, y: 40 + side * 0.866 };
  const P = (p: number[]) => ({ x: p[0] * top.x + p[1] * bl.x + p[2] * br.x, y: p[0] * top.y + p[1] * bl.y + p[2] * br.y });
  ctx.fillStyle = alpha(C.ink, 0.04);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(top.x, top.y);
  ctx.lineTo(bl.x, bl.y);
  ctx.lineTo(br.x, br.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  for (let k = 1; k < 5; k++) {
    const f = k / 5;
    ctx.strokeStyle = alpha(C.ink, 0.12);
    ctx.lineWidth = 1;
    const a = P([f, 1 - f, 0]),
      b = P([f, 0, 1 - f]);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  txt("第一产业 100%", top.x, top.y - 14, COL[0], "center", "700 12px " + FF);
  txt("第二产业 100%", bl.x, bl.y + 14, COL[1], "center", "700 12px " + FF);
  txt("第三产业 100%", br.x, br.y + 14, "#b07a10", "center", "700 12px " + FF);
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 100; i++) {
    const q = P(shares(i / 100));
    if (i) ctx.lineTo(q.x, q.y);
    else ctx.moveTo(q.x, q.y);
  }
  ctx.stroke();
  const q = P(shares(c.s));
  dot(q.x, q.y, 7, C.red, "#ffffff");
  txt("区域发展的轨迹（示意）", 10, 16, C.ink, "left", "600 13px " + FF);
}

export type QyHandle = { go: (c: Partial<QyCfg>) => void };

export function QuyuSim({ ref }: { ref?: React.Ref<QyHandle> }) {
  const [c, setC] = React.useState<QyCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<QyCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.mode === "area") drawArea(ctx, W, H, C, c);
      else drawTri(ctx, W, H, C, c);
    },
    [c],
  );
  const sh = shares(c.s);
  const st = stageOf(sh);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[460px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(420px,44vw,520px)]">
          <canvas ref={canvasRef} role="img" aria-label="区域发展过程中三次产业结构的变化示意图" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意模型，不代表某个具体区域。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "area", label: "产业结构的演变" }, { value: "tri", label: "三角坐标图" }]} />
        <LabeledSlider label="区域发展进程" ariaLabel="发展进程" value={c.s} display={st.name} min={0} max={1} step={0.01} onChange={(s) => set({ s })} />
        <Readout
          cols={3}
          cells={NAME.map((n, i) => ({ label: n, value: `${fm(sh[i] * 100)}%`, tone: i === 0 ? undefined : i === 1 ? ("blue" as const) : ("red" as const) }))}
        />
        <p className="text-[14px] leading-relaxed">
          <b>{st.name}</b>：{st.text}
        </p>
      </div>
    </div>
  );
}
