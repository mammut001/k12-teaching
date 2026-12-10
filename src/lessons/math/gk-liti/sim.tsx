"use client";

import * as React from "react";

import { LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, drawMesh, fmt, proj, useOrbit, type P3, type View3 } from "../_kit";

/** P-ABCD: square base of side 2, PA ⊥ base, PA = h, E the midpoint of PD. A is the origin, AB = x, AD = y, AP = z. */
export const pts = (h: number): Record<string, P3> => ({
  A: [0, 0, 0],
  B: [2, 0, 0],
  C: [2, 2, 0],
  D: [0, 2, 0],
  P: [0, 0, h],
  E: [0, 1, h / 2],
});
export const sinPC = (h: number) => (2 * h) / (Math.sqrt(8 + h * h) * Math.sqrt(2 * h * h + 4));
export const cosDi = (h: number) => 2 / Math.sqrt(2 * h * h + 4);
export type Step = "perp" | "line" | "dihedral";

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, Cl: Palette, h: number, step: Step, view: View3) {
  ctx.fillStyle = Cl.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt, arrow } = makePen(ctx, Cl);
  const T = pts(h);
  const s = Math.min(W, H) / (Math.max(2.6, h) + 1.6);
  const cx = W / 2,
    cy = H / 2 + 6;
  // world (x toward viewer, y right, z up), centred on the solid
  const M = (p: P3): P3 => [p[1] - 1, p[2] - h / 2, -(p[0] - 1)];
  const Pp = (k: string | P3) => proj(M(typeof k === "string" ? T[k] : k), view, cx, cy, s);
  const order = ["A", "B", "C", "D", "P"];
  drawMesh(ctx, Cl, { v: order.map((k) => M(T[k])), f: [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]] }, view, cx, cy, s, { fill: alpha(Cl.blue, 0.05) });
  const poly = (keys: string[], fill: string, stroke: string) => {
    ctx.beginPath();
    keys.forEach((k, i) => {
      const [x, y] = Pp(k);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  };
  const seg = (a: string, b: string, col: string, w = 2.6, dash: number[] = []) => {
    const [x1, y1] = Pp(a),
      [x2, y2] = Pp(b);
    ctx.setLineDash(dash);
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
  };
  const normal = (from: P3, n: P3, len: number, label: string, col: string) => {
    const l = Math.hypot(...n);
    const [x1, y1] = Pp(from),
      [x2, y2] = Pp([from[0] + (n[0] / l) * len, from[1] + (n[1] / l) * len, from[2] + (n[2] / l) * len]);
    arrow(x1, y1, x2, y2, col, 2.4, true);
    txt(label, x2 + 6, y2 - 6, col, "left", "italic 700 14px " + FF);
  };
  if (step === "perp") {
    poly(["P", "C", "D"], alpha(Cl.blue, 0.16), alpha(Cl.blue, 0.7));
    seg("A", "E", Cl.red, 3);
    seg("C", "D", Cl.ink, 3);
  } else if (step === "line") {
    poly(["A", "C", "E"], alpha(Cl.blue, 0.18), alpha(Cl.blue, 0.75));
    seg("P", "C", Cl.red, 3);
    const g: P3 = [(0 + 2 + 0) / 3, (0 + 2 + 1) / 3, h / 6];
    normal(g, [h, -h, 2], 1.1, "n", Cl.blue);
  } else {
    poly(["A", "C", "E"], alpha(Cl.blue, 0.18), alpha(Cl.blue, 0.75));
    poly(["A", "C", "D"], alpha(Cl.red, 0.12), alpha(Cl.red, 0.6));
    const g1: P3 = [2 / 3, 1, h / 6],
      g2: P3 = [2 / 3, 4 / 3, 0];
    normal(g1, [h, -h, 2], 1, "n₁", Cl.blue);
    normal(g2, [0, 0, 1], 1, "n₂", Cl.red);
  }
  // axes from A
  const [ox, oy] = Pp("A");
  for (const [d, lab] of [
    [[2.9, 0, 0], "x"],
    [[0, 2.9, 0], "y"],
    [[0, 0, h + 0.9], "z"],
  ] as [P3, string][]) {
    const [x, y] = Pp(d);
    arrow(ox, oy, x, y, alpha(Cl.mute, 0.7), 1.1);
    txt(lab, x + 4, y - 6, Cl.mute, "left", "italic 13px " + FF);
  }
  const [mx, my] = proj([0, 0, 0], view, cx, cy, s);
  for (const k of Object.keys(T)) {
    const [x, y] = Pp(k);
    ctx.fillStyle = Cl.ink;
    ctx.beginPath();
    ctx.arc(x, y, 2.8, 0, 7);
    ctx.fill();
    const dx = x - mx,
      dy = y - my,
      l = Math.hypot(dx, dy) || 1;
    txt(k, x + (dx / l) * 14, y + (dy / l) * 14, Cl.ink, "center", "italic 600 14px " + FF);
  }
}

export function GkLitiSim() {
  const [h, setH] = React.useState(2);
  const [step, setStep] = React.useState<Step>("perp");
  const { view, spin, setSpin, bind } = useOrbit({ yaw: -0.7, pitch: 0.35 });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, Cl) => draw(ctx, W, H, Cl, h, step, view), [h, step, view]);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} {...bind} className="relative h-[clamp(320px,34vw,420px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="四棱锥 P-ABCD 及题中的直线与平面" className="absolute inset-0 size-full" />
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 text-[13px] text-muted-foreground">
          <span>拖动画面旋转，看清线与面的位置。</span>
          <button className="underline" onClick={() => setSpin(!spin)}>
            {spin ? "停止旋转" : "自动旋转"}
          </button>
        </div>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="看哪一问"
          value={step}
          onChange={setStep}
          options={[
            { value: "perp", label: "(1) AE ⊥ 平面 PCD" },
            { value: "line", label: "(2) PC 与平面 ACE" },
            { value: "dihedral", label: "延伸：二面角" },
          ]}
        />
        <LabeledSlider label="PA 的长 h（AB = 2）" ariaLabel="h" display={fmt(h)} min={1} max={4} step={0.5} value={h} onChange={setH} />
        <Readout
          cols={2}
          cells={[
            { label: "sin⟨PC, 平面 ACE⟩", value: fmt(sinPC(h), 4), tone: "red" },
            { label: "cos 二面角 E-AC-D", value: fmt(cosDi(h), 4), tone: "blue" },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px] leading-relaxed">
          {step === "perp" ? (
            <>只有 PA = AD（h = 2）时，AE 才垂直于 PD，(1) 的结论才成立。把 h 调成别的值，AE 就不再垂直于平面 PCD。</>
          ) : step === "line" ? (
            <>平面 ACE 的法向量 n = ({fmt(h)}, {fmt(-h)}, 2)；PC = (2, 2, {fmt(-h)})。sin θ = |PC · n| / (|PC||n|)。</>
          ) : (
            <>n₁ = ({fmt(h)}, {fmt(-h)}, 2)，底面法向量 n₂ = (0, 0, 1)。E 在底面上的投影落在 △ACD 一侧，二面角为锐角，取正值。</>
          )}
        </div>
      </div>
    </div>
  );
}
