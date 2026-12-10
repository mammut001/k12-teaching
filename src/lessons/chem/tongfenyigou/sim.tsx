"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, isDark } from "../_kit";

// carbon skeletons: [x, y, H-environment class] on a zig-zag grid; bonds between carbon indices
type Sk = { id: string; n: number; name: string; simple: string; c: [number, number, number][]; b: [number, number][] };
const zig = (k: number) => [k, k % 2 ? -0.5 : 0.5] as const;
export const SKELETONS: Sk[] = [
  { id: "c4a", n: 4, name: "正丁烷", simple: "CH₃CH₂CH₂CH₃", c: [[...zig(0), 0], [...zig(1), 1], [...zig(2), 1], [...zig(3), 0]], b: [[0, 1], [1, 2], [2, 3]] },
  { id: "c4b", n: 4, name: "2-甲基丙烷（异丁烷）", simple: "CH(CH₃)₃", c: [[0, 0.5, 0], [1, -0.5, 1], [2, 0.5, 0], [1, -1.6, 0]], b: [[0, 1], [1, 2], [1, 3]] },
  { id: "c5a", n: 5, name: "正戊烷", simple: "CH₃(CH₂)₃CH₃", c: [[...zig(0), 0], [...zig(1), 1], [...zig(2), 2], [...zig(3), 1], [...zig(4), 0]], b: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  { id: "c5b", n: 5, name: "2-甲基丁烷（异戊烷）", simple: "(CH₃)₂CHCH₂CH₃", c: [[...zig(0), 0], [...zig(1), 1], [...zig(2), 2], [...zig(3), 3], [1, -1.6, 0]], b: [[0, 1], [1, 2], [2, 3], [1, 4]] },
  { id: "c5c", n: 5, name: "2,2-二甲基丙烷（新戊烷）", simple: "C(CH₃)₄", c: [[0, 0, 0], [1, 0, -1], [2, 0, 0], [1, -1.1, 0], [1, 1.1, 0]], b: [[0, 1], [1, 2], [1, 3], [1, 4]] },
  { id: "c6a", n: 6, name: "己烷", simple: "CH₃(CH₂)₄CH₃", c: [[...zig(0), 0], [...zig(1), 1], [...zig(2), 2], [...zig(3), 2], [...zig(4), 1], [...zig(5), 0]], b: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },
  { id: "c6b", n: 6, name: "2-甲基戊烷", simple: "(CH₃)₂CHCH₂CH₂CH₃", c: [[...zig(0), 0], [...zig(1), 1], [...zig(2), 2], [...zig(3), 3], [...zig(4), 4], [1, -1.6, 0]], b: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5]] },
  { id: "c6c", n: 6, name: "3-甲基戊烷", simple: "CH₃CH₂CH(CH₃)CH₂CH₃", c: [[...zig(0), 0], [...zig(1), 1], [...zig(2), 2], [...zig(3), 1], [...zig(4), 0], [2, 1.6, 3]], b: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]] },
  { id: "c6d", n: 6, name: "2,3-二甲基丁烷", simple: "(CH₃)₂CHCH(CH₃)₂", c: [[...zig(0), 0], [...zig(1), 1], [...zig(2), 1], [...zig(3), 0], [1, -1.6, 0], [2, 1.6, 0]], b: [[0, 1], [1, 2], [2, 3], [1, 4], [2, 5]] },
  { id: "c6e", n: 6, name: "2,2-二甲基丁烷", simple: "(CH₃)₃CCH₂CH₃", c: [[0, 0, 0], [1, 0, -1], [2, 0, 1], [3, 0, 2], [1, -1.1, 0], [1, 1.1, 0]], b: [[0, 1], [1, 2], [2, 3], [1, 4], [1, 5]] },
];

export function analyse(s: Sk) {
  const deg = s.c.map((_, i) => s.b.filter(([a, b]) => a === i || b === i).length);
  const hs = deg.map((d) => 4 - d);
  const classes: Record<number, number> = {};
  s.c.forEach((c, i) => {
    if (c[2] >= 0 && hs[i] > 0) classes[c[2]] = (classes[c[2]] ?? 0) + hs[i];
  });
  const peaks = Object.entries(classes).map(([k, h]) => ({ k: +k, h, type: hs[s.c.findIndex((c) => c[2] === +k)] }));
  return { hs, peaks, kinds: peaks.length };
}

const PAL = ["#c1121f", "#0b4f8a", "#18703f", "#b5651d", "#7b3fa0"];
const PAL_D = ["#ff5f66", "#6aaef0", "#52c98a", "#f0a050", "#c08af0"];

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, s: Sk) {
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const A = analyse(s);
  const stack = W < 640;
  const sw = stack ? W : W * 0.56,
    sh = stack ? H * 0.55 : H;
  const xs = s.c.map((c) => c[0]),
    ys = s.c.map((c) => c[1]);
  const span = Math.max(...xs) - Math.min(...xs) || 1;
  const u = Math.min((sw - 80) / (span + 1), 90);
  const ox = sw / 2 - ((Math.max(...xs) + Math.min(...xs)) / 2) * u,
    oy = sh / 2 - ((Math.max(...ys) + Math.min(...ys)) / 2) * u;
  const P = (i: number) => [ox + s.c[i][0] * u, oy + s.c[i][1] * u] as const;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  for (const [a, b] of s.b) {
    const [x1, y1] = P(a),
      [x2, y2] = P(b);
    seg(x1, y1, x2, y2);
  }
  const pal = isDark(C) ? PAL_D : PAL;
  s.c.forEach((c, i) => {
    const [x, y] = P(i);
    const col = A.hs[i] === 0 ? C.mute : pal[c[2] % pal.length];
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, 7);
    ctx.fillStyle = alpha(col, 0.15);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.stroke();
    txt(A.hs[i] === 0 ? "C" : A.hs[i] === 1 ? "CH" : `CH${"₂₃"[A.hs[i] - 2]}`, x, y, col, "center", "700 13px " + FF);
  });
  txt("同一种颜色 = 等效氢（化学环境相同）", 10, 16, C.mute, "left", "12px " + FF);

  // ¹H NMR-like spectrum: one peak per environment, height ∝ number of H
  const box = stack ? { L: 20, T: sh + 20, W: W - 40, H: H - sh - 50 } : { L: sw + 20, T: 40, W: W - sw - 40, H: H - 90 };
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  seg(box.L, box.T + box.H, box.L + box.W, box.T + box.H);
  txt("核磁共振氢谱（示意）", box.L, box.T - 18, C.ink, "left", "600 13px " + FF);
  txt("化学位移 δ（左边大）", box.L + box.W, box.T + box.H + 16, C.mute, "right", "11px " + FF);
  const maxH = Math.max(...A.peaks.map((p) => p.h));
  A.peaks.forEach((p) => {
    const delta = p.type === 3 ? 0.9 : p.type === 2 ? 1.3 : 1.6;
    const x = box.L + box.W * (1 - (delta + p.k * 0.07) / 2.2);
    const h = (p.h / maxH) * box.H * 0.85;
    ctx.strokeStyle = pal[p.k % pal.length];
    ctx.lineWidth = 3;
    seg(x, box.T + box.H, x, box.T + box.H - h);
    txt(`${p.h}H`, x, box.T + box.H - h - 10, pal[p.k % pal.length], "center", "600 12px " + FF);
  });
}

export type TfygHandle = { show: (id: string) => void };

export function TfygSim({ ref }: { ref?: React.Ref<TfygHandle> }) {
  const [n, setN] = React.useState(5);
  const [id, setId] = React.useState("c5b");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const s = SKELETONS.find((x) => x.id === id)!;
  const A = analyse(s);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, s), [id]);
  React.useImperativeHandle(ref, () => ({
    show(x) {
      const k = SKELETONS.find((q) => q.id === x)!;
      setN(k.n);
      setId(x);
      bringIntoView(rootRef.current);
    },
  }));
  const list = SKELETONS.filter((x) => x.n === n);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div ref={wrapRef} className="relative h-[560px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(320px,32vw,380px)]">
          <canvas ref={canvasRef} role="img" aria-label={`${s.name}的碳骨架和核磁共振氢谱示意`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">碳骨架中每个圆圈是一个碳原子，里面写着它连的氢。灰色是不连氢的碳。右边每一组峰对应一种氢，峰高（面积）之比等于氢原子个数之比。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="分子式"
          value={n}
          onChange={(k) => {
            setN(k);
            setId(SKELETONS.find((x) => x.n === k)!.id);
          }}
          options={[4, 5, 6].map((k) => ({ value: k, label: `C${"₄₅₆"[k - 4]}H${["₁₀", "₁₂", "₁₄"][k - 4]}` }))}
        />
        <Seg label={`${list.length} 种同分异构体`} value={id} onChange={setId} options={list.map((x) => ({ value: x.id, label: x.name.replace(/（.*）/, "") }))} />
        <div className="rounded-lg bg-panel p-3 text-[15px]">
          <p className="font-semibold">{s.name}</p>
          <p className="text-sm text-muted-foreground">{s.simple}</p>
        </div>
        <Readout
          cells={[
            { label: "等效氢种类", value: String(A.kinds), tone: "red" },
            { label: "一氯代物", value: `${A.kinds} 种`, tone: "red" },
            { label: "峰面积比", value: A.peaks.map((p) => p.h).join(" : ") },
          ]}
        />
        <p className="text-sm leading-relaxed">等效氢：同一碳上的氢、对称位置碳上的氢、连在同一碳上的甲基上的氢都相同。有几种等效氢，一氯代物就有几种。</p>
      </div>
    </div>
  );
}
