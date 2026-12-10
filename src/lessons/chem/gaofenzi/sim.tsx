"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, useTicker } from "../_kit";

export type Pid = "pe" | "pvc" | "pp" | "ps" | "pla" | "pet" | "pa66";
type Mono = { name: string; f: string; M: number };
export type Poly = { name: string; kind: "add" | "cond"; mono: Mono[]; unit: string; uM: number; full: string };
export const POLY: Record<Pid, Poly> = {
  pe: { name: "聚乙烯", kind: "add", mono: [{ name: "乙烯", f: "CH₂=CH₂", M: 28 }], unit: "−CH₂−CH₂−", uM: 28, full: "nCH₂=CH₂ →(催化剂) [−CH₂−CH₂−]ₙ" },
  pvc: { name: "聚氯乙烯", kind: "add", mono: [{ name: "氯乙烯", f: "CH₂=CHCl", M: 62.5 }], unit: "−CH₂−CHCl−", uM: 62.5, full: "nCH₂=CHCl →(催化剂) [−CH₂−CHCl−]ₙ" },
  pp: { name: "聚丙烯", kind: "add", mono: [{ name: "丙烯", f: "CH₂=CH−CH₃", M: 42 }], unit: "−CH₂−CH(CH₃)−", uM: 42, full: "nCH₂=CHCH₃ →(催化剂) [−CH₂−CH(CH₃)−]ₙ" },
  ps: { name: "聚苯乙烯", kind: "add", mono: [{ name: "苯乙烯", f: "CH₂=CH−C₆H₅", M: 104 }], unit: "−CH₂−CH(C₆H₅)−", uM: 104, full: "nCH₂=CHC₆H₅ →(催化剂) [−CH₂−CH(C₆H₅)−]ₙ" },
  pla: { name: "聚乳酸", kind: "cond", mono: [{ name: "乳酸", f: "CH₃CH(OH)COOH", M: 90 }], unit: "−O−CH(CH₃)−CO−", uM: 72, full: "nCH₃CH(OH)COOH →(催化剂) H−[O−CH(CH₃)−CO]ₙ−OH + (n−1)H₂O" },
  pet: {
    name: "涤纶（PET）",
    kind: "cond",
    mono: [
      { name: "对苯二甲酸", f: "HOOC−C₆H₄−COOH", M: 166 },
      { name: "乙二醇", f: "HOCH₂CH₂OH", M: 62 },
    ],
    unit: "−OC−C₆H₄−CO−OCH₂CH₂O−",
    uM: 192,
    full: "n 对苯二甲酸 + n 乙二醇 →(催化剂) HO−[OC−C₆H₄−CO−OCH₂CH₂O]ₙ−H + (2n−1)H₂O",
  },
  pa66: {
    name: "尼龙-66",
    kind: "cond",
    mono: [
      { name: "己二酸", f: "HOOC(CH₂)₄COOH", M: 146 },
      { name: "己二胺", f: "H₂N(CH₂)₆NH₂", M: 116 },
    ],
    unit: "−OC(CH₂)₄CO−NH(CH₂)₆NH−",
    uM: 226,
    full: "n 己二酸 + n 己二胺 →(催化剂) HO−[OC(CH₂)₄CO−NH(CH₂)₆NH]ₙ−H + (2n−1)H₂O",
  },
};

const hash = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, id: Pid, n: number, k: number) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const P = POLY[id];
  ctx.font = "600 13px " + FF;
  const chipW = Math.max(...P.mono.map((m) => ctx.measureText(m.name).width)) + 18;
  const slot = chipW + 22;
  const per = Math.max(2, Math.min(n, Math.floor((W - 24) / slot)));
  const rows = Math.ceil(n / per);
  const rowH = Math.min(78, (H - 110) / rows);
  const y0 = (H - rowH * (rows - 1)) / 2 + 12;
  const end = (i: number): [number, number] => {
    const r = Math.floor(i / per),
      c = i % per;
    const x0 = W / 2 - ((per - 1) * slot) / 2;
    return [x0 + (r % 2 === 0 ? c : per - 1 - c) * slot, y0 + r * rowH];
  };
  // loose grid with jitter, in shuffled order, so the monomers look scattered but never overlap
  const gc = Math.max(2, Math.min(n, Math.floor((W - 40) / (chipW + 34)))),
    gr = Math.ceil(n / gc);
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => hash(a + 7 * n) - hash(b + 7 * n));
  const start = (i: number): [number, number] => {
    const cell = order.indexOf(i),
      r = Math.floor(cell / gc),
      c = cell % gc;
    const cw = (W - 40) / gc,
      ch = Math.max(44, (H * 0.5 - 50) / gr);
    return [20 + cw * (c + 0.5) + (hash(i + 13) - 0.5) * Math.max(0, cw - chipW - 10), 56 + ch * r + hash(i + 29) * Math.max(0, ch - 40)];
  };
  const pos = (i: number): [number, number] => {
    const e = ease(k * 1.25 - (i / n) * 0.25);
    const [a, b] = start(i),
      [c, d] = end(i);
    return [a + (c - a) * e, b + (d - b) * e];
  };
  const linked = (i: number) => k >= 0.8 + (0.2 * i) / n; // link between i and i+1
  // links
  for (let i = 0; i < n - 1; i++) {
    if (!linked(i)) continue;
    const [x1, y1] = pos(i),
      [x2, y2] = pos(i + 1);
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    if (P.kind === "cond") {
      const age = (k - (0.8 + (0.2 * i) / n)) / 0.2;
      const kk = Math.min(1, Math.max(0, age));
      const vert = Math.abs(x2 - x1) < 4;
      txt("H₂O", (x1 + x2) / 2 + (vert ? 34 + 14 * kk : 0), (y1 + y2) / 2 - (vert ? 0 : 16 + 22 * kk), alpha(C.blue, 1 - 0.75 * kk), "center", "700 12px " + FF);
    }
  }
  // chips
  for (let i = 0; i < n; i++) {
    const m = P.mono[i % P.mono.length];
    const [x, y] = pos(i);
    ctx.beginPath();
    ctx.roundRect(x - chipW / 2, y - 16, chipW, 32, 16);
    ctx.fillStyle = C.bg;
    ctx.fill();
    ctx.fillStyle = i % P.mono.length === 0 ? C.panel : alpha(C.blue, 0.16);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    txt(m.name, x, y, C.ink, "center", "600 13px " + FF);
    if (P.kind === "add") {
      const open = linked(Math.max(0, i - 1)) || linked(i);
      txt(open ? "C−C" : "C=C", x, y - 24, open ? C.mute : C.red, "center", "700 11px " + FF);
    }
  }
  if (k >= 1) {
    const water = P.kind === "cond" ? n - 1 : 0;
    txt(
      P.kind === "add" ? `加聚：双键打开，首尾相连，没有小分子生成` : `缩聚：每连一次脱去 1 个 H₂O，${n} 个单体共脱去 ${water} 个`,
      W / 2,
      16,
      C.red,
      "center",
      "600 13px " + FF,
    );
  } else if (k === 0) txt(`${n} 个单体分子`, W / 2, 16, C.mute, "center", "13px " + FF);
}

export type GfzHandle = { show: (id: Pid) => void };

export function GaofenziSim({ ref }: { ref?: React.Ref<GfzHandle> }) {
  const [id, setId] = React.useState<Pid>("pe");
  const [n, setN] = React.useState(6);
  const [k, setK] = React.useState(0);
  const [run, setRun] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  useTicker(run, (dt) => {
    const x = Math.min(1, k + dt / 2.4);
    setK(x);
    if (x >= 1) setRun(false);
  });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, id, n, k), [id, n, k]);
  React.useImperativeHandle(ref, () => ({
    show(p) {
      setId(p);
      setN(6);
      setK(0);
      setRun(true);
      bringIntoView(rootRef.current);
    },
  }));
  const P = POLY[id];
  const pick = (p: Pid) => {
    setId(p);
    setK(0);
    setRun(false);
  };
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(320px,32vw,380px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`${P.name}的聚合过程`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 mb-0 text-sm">{P.full}</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg label="加成聚合" value={P.kind === "add" ? id : null} onChange={pick} options={(["pe", "pvc", "pp", "ps"] as Pid[]).map((p) => ({ value: p, label: POLY[p].name }))} />
        <Seg label="缩合聚合" value={P.kind === "cond" ? id : null} onChange={pick} options={(["pla", "pet", "pa66"] as Pid[]).map((p) => ({ value: p, label: POLY[p].name }))} />
        <LabeledSlider label="单体分子数" ariaLabel="单体分子数" display={`${n} 个`} min={2} max={10} step={1} value={n} onChange={(v) => (setN(v), setK(0), setRun(false))} />
        <Button variant="fire" size="lg" onClick={() => (setK(0), setRun(true))}>
          聚合
        </Button>
        <Readout
          cols={2}
          cells={[
            { label: "反应类型", value: P.kind === "add" ? "加聚" : "缩聚", tone: "red" },
            { label: "单体", value: P.mono.map((m) => m.name).join(" + ") },
            { label: "单体式量", value: P.mono.map((m) => m.M).join(" + ") },
            { label: "链节式量", value: String(P.uM), tone: "red" },
          ]}
        />
        <p className="text-sm text-muted-foreground">链节 {P.unit}</p>
      </div>
    </div>
  );
}
