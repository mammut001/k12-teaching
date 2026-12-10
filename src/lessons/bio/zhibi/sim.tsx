"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, drawPlot, tone, useTicker } from "../_kit";

export type Sol = "water" | "suc3" | "suc5" | "kno3";
export const SOLS: Record<Sol, { name: string; c: number; ions?: boolean }> = {
  water: { name: "清水", c: 0 },
  suc3: { name: "0.3 g/mL 蔗糖溶液", c: 1.6 },
  suc5: { name: "0.5 g/mL 蔗糖溶液", c: 2.6 },
  kno3: { name: "1 mol/L KNO₃ 溶液", c: 1.6, ions: true },
};
/** Osmotic units: fresh cell sap = 1. Volume 1 = protoplast pressed against the wall. */
type State = { t: number; V: number; S: number; sol: Sol; dead: boolean; low: number; trace: [number, number][]; marks: [number, string][] };
const FRESH: State = { t: 0, V: 1, S: 1, sol: "water", dead: false, low: 0, trace: [[0, 1]], marks: [] };
const SPAN = 40;

function step(s: State, dt: number): State {
  const sol = SOLS[s.sol];
  let { V, S, dead, low } = s;
  if (!dead) {
    const ci = S / V;
    let dV = 0.15 * Math.max(-1, Math.min(0.5, ci - sol.c)) * dt;
    if (V + dV > 1) dV = Math.max(0, 1 - V) * 0.5; // the wall stops it swelling
    V = Math.max(0.3, V + dV);
    if (sol.ions) S = Math.min(1.75, S + 0.025 * dt); // K⁺ and NO₃⁻ are taken up actively
    low = V < 0.48 ? low + dt : 0;
    if (low > 6) dead = true; // lost too much water for too long
  }
  const t = s.t + dt;
  const trace = [...s.trace, [t, V] as [number, number]].filter(([x]) => x > t - SPAN - 1);
  return { ...s, t, V, S, dead, low, trace };
}
export const state = (s: State) =>
  s.dead ? "细胞已死亡" : s.V < 0.97 ? (s.trace.length > 2 && s.trace[s.trace.length - 1][1] > s.trace[s.trace.length - 3][1] + 1e-4 ? "质壁分离复原中" : "质壁分离") : "原生质层紧贴细胞壁";

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, s: State) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const wide = W >= 640;
  const cellBox = wide ? { x: 16, y: 34, w: W * 0.46 - 24, h: H - 64 } : { x: 12, y: 32, w: W - 24, h: H * 0.5 - 40 };
  const plotBox = wide ? { L: W * 0.46 + 46, T: 44, W: W * 0.54 - 70, H: H - 92 } : { L: 48, T: H * 0.5 + 26, W: W - 70, H: H * 0.5 - 62 };

  // the cell: wall stays, protoplast shrinks toward the centre
  const cw = Math.min(cellBox.w, cellBox.h * 1.7) * 0.92,
    ch = cw / 1.7;
  const cx = cellBox.x + cellBox.w / 2,
    cy = cellBox.y + cellBox.h / 2;
  // external solution in the gap
  ctx.fillStyle = s.sol === "water" ? tone(C, "#eef6fc", "#1a2a38") : tone(C, "#f4f1e6", "#2a2a24");
  ctx.fillRect(cx - cw / 2, cy - ch / 2, cw, ch);
  ctx.strokeStyle = tone(C, "#6a8f3c", "#8ab35a");
  ctx.lineWidth = 6;
  ctx.strokeRect(cx - cw / 2, cy - ch / 2, cw, ch);
  const k = Math.sqrt(s.V);
  const pw = (cw - 10) * (0.35 + 0.65 * k),
    ph = (ch - 10) * k;
  const r = Math.min(ph / 2, 6 + (1 - k) * 60);
  ctx.fillStyle = s.dead ? tone(C, "#e8e4ea", "#3a3640") : tone(C, "#fbf4ee", "#2a2028");
  ctx.beginPath();
  ctx.roundRect(cx - pw / 2, cy - ph / 2, pw, ph, r);
  ctx.fill();
  ctx.strokeStyle = s.dead ? C.mute : C.ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // vacuole: darker purple when the sap is more concentrated
  const ci = s.S / s.V;
  const deep = Math.max(0, Math.min(1, (ci - 0.7) / 2.2));
  const vw = pw - 16,
    vh = ph - 14;
  ctx.fillStyle = s.dead ? alpha(tone(C, "#9a7fb0", "#7a6090"), 0.25) : `rgba(${Math.round(190 - 110 * deep)},${Math.round(130 - 100 * deep)},${Math.round(205 - 70 * deep)},0.95)`;
  ctx.beginPath();
  ctx.roundRect(cx - vw / 2, cy - vh / 2, vw, vh, Math.max(2, r - 6));
  ctx.fill();
  // nucleus in the cytoplasm
  ctx.fillStyle = tone(C, "#8a6a4a", "#b0906a");
  ctx.beginPath();
  ctx.ellipse(cx - pw / 2 + 6 + 4, cy + ph / 2 - 9, 5, 3.5, 0, 0, 7);
  ctx.fill();
  txt("细胞壁（绿框）", cx - cw / 2, 14, C.mute, "left", "12px " + FF);
  if (s.V < 0.85) txt("外界溶液", cx - cw / 2 + 10, cy - ch / 2 + 18, C.mute, "left", "12px " + FF);
  if (wide && s.V < 0.9) txt("原生质层", cx, cy - ph / 2 - 9, C.ink, "center", "12px " + FF);
  if (vh > 24) {
    ctx.font = "600 12px " + FF;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = s.dead ? C.mute : "#ffffff";
    ctx.fillText("液泡（细胞液）", cx, cy);
  }
  txt(`外界：${SOLS[s.sol].name}`, cx + cw / 2, 14, C.blue, "right", "600 13px " + FF);

  // trace
  const t0 = Math.max(0, s.t - SPAN);
  const { X } = drawPlot(ctx, C, plotBox, { x0: t0, x1: t0 + SPAN, y0: 0.3, y1: 1.05, xlab: "时间", ylab: "原生质体体积（相对值）", xstep: 10, ystep: 0.25 }, [{ pts: s.trace, col: C.red }]);
  s.marks.forEach(([tm, label], i) => {
    if (tm < t0) return;
    ctx.strokeStyle = alpha(C.blue, 0.5);
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(X(tm), plotBox.T);
    ctx.lineTo(X(tm), plotBox.T + plotBox.H);
    ctx.stroke();
    ctx.setLineDash([]);
    txt(label, X(tm) + 4, plotBox.T + 10 + (i % 2) * 15, C.blue, "left", "11px " + FF);
  });
}

export type ZbHandle = { play: (seq: Sol[], gap?: number) => void };

export function ZhibiSim({ ref }: { ref?: React.Ref<ZbHandle> }) {
  const [s, setS] = React.useState<State>(FRESH);
  const [queue, setQueue] = React.useState<{ sol: Sol; at: number }[]>([]);
  const [running, setRunning] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const short = (n: string) => n.replace(" 溶液", "").replace("g/mL ", "");
  const swap = (cur: State, sol: Sol): State => ({ ...cur, sol, marks: [...cur.marks, [cur.t, short(SOLS[sol].name)]] });
  useTicker(running, (dt) => {
    let next = step(s, dt);
    if (queue.length && next.t >= queue[0].at) {
      next = swap(next, queue[0].sol);
      setQueue(queue.slice(1));
    }
    setS(next);
  });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, s), [s]);
  React.useImperativeHandle(ref, () => ({
    play(seq, gap = 14) {
      const first = swap(FRESH, seq[0]);
      setS(first);
      setQueue(seq.slice(1).map((sol, i) => ({ sol, at: gap * (i + 1) })));
      setRunning(true);
      bringIntoView(rootRef.current);
    },
  }));
  const ci = s.S / s.V;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(420px,40vw,440px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`紫色洋葱鳞片叶外表皮细胞在${SOLS[s.sol].name}中：${state(s)}`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">紫色洋葱鳞片叶外表皮细胞。原生质层 = 细胞膜 + 液泡膜 + 两层膜之间的细胞质，相当于一层半透膜。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="在盖玻片一侧滴加，另一侧用吸水纸引流"
          value={s.sol}
          options={(Object.keys(SOLS) as Sol[]).map((k) => ({ value: k, label: SOLS[k].name }))}
          onChange={(sol) => (setS(swap(s, sol)), setQueue([]), setRunning(true))}
        />
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setRunning(!running)}>
            {running ? "暂停" : "继续"}
          </Button>
          <Button variant="ghost" onClick={() => (setS(FRESH), setQueue([]), setRunning(false))}>
            换一个新鲜细胞
          </Button>
        </div>
        <Readout
          cells={[
            { label: "原生质体体积", value: `${Math.round(s.V * 100)}%`, tone: "red" },
            { label: "细胞液浓度", value: `${ci.toFixed(2)}`, tone: "blue" },
            { label: "外界溶液浓度", value: SOLS[s.sol].c.toFixed(2) },
          ]}
        />
        <p className="text-[15px]">
          状态：<b>{state(s)}</b>
        </p>
        <p className="text-sm text-muted-foreground">
          浓度用相对值表示（新鲜细胞液 = 1）。细胞液浓度越高，细胞的吸水能力越强。
          {s.sol === "kno3" && !s.dead && " K⁺ 和 NO₃⁻ 正被细胞主动吸收，细胞液浓度在慢慢升高。"}
          {s.dead && " 失水过多过久，原生质层失去选择透过性，再加清水也不能复原。"}
        </p>
      </div>
    </div>
  );
}
