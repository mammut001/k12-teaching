"use client";

import * as React from "react";

import { sci } from "@/lib/utils";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

/** Electron (or proton) accelerated through U1, then deflected between plates (L, d) at U2; screen D beyond. */
export const PL = 0.06,
  PD = 0.02,
  SD = 0.12;
const E_ = 1.6e-19;
const MASS = { e: 9.1e-31, p: 1.67e-27 };
export type CRT = { U1: number; U2: number; part: "e" | "p" };

export function crt(c: CRT) {
  const m = MASS[c.part];
  const v0 = Math.sqrt((2 * E_ * c.U1) / m);
  const yExit = (c.U2 * PL * PL) / (4 * PD * c.U1);
  const tan = (c.U2 * PL) / (2 * PD * c.U1);
  const hits = yExit > PD / 2;
  // where it hits the plate if it does: x such that y(x) = d/2
  const xHit = hits ? Math.sqrt((PD / 2) * 4 * PD * c.U1 / c.U2) : PL;
  return { v0, yExit, tan, hits, xHit, Y: yExit + SD * tan, t: PL / v0 };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: CRT) {
  const { seg, txt, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const r = crt(c);
  const x0 = 110,
    span = PL + SD + 0.01,
    s = (W - x0 - 40) / span,
    cy = H / 2;
  const X = (x: number) => x0 + x * s,
    Y = (y: number) => cy - y * s * 2.2; // vertical stretched ×2.2 for visibility
  // gun
  ctx.fillStyle = C.panel;
  ctx.fillRect(14, cy - 22, 70, 44);
  ctx.strokeStyle = C.ink;
  ctx.strokeRect(14, cy - 22, 70, 44);
  txt(`加速 U₁ = ${c.U1} V`, 49, cy - 34, C.ink, "center", "12px " + FF);
  seg(84, cy, X(0), cy);
  // plates
  ctx.fillStyle = C.red;
  ctx.fillRect(X(0), Y(PD / 2) - 6, PL * s, 6);
  ctx.fillStyle = C.blue;
  ctx.fillRect(X(0), Y(-PD / 2), PL * s, 6);
  txt(c.part === "e" ? "+" : "−", X(0) - 10, Y(PD / 2) - 3, C.red, "center", "700 15px " + FF);
  txt(c.part === "e" ? "−" : "+", X(0) - 10, Y(-PD / 2) + 3, C.blue, "center", "700 15px " + FF);
  txt(`偏转 U₂ = ${c.U2} V`, X(PL / 2), Y(PD / 2) - 18, C.ink, "center", "12px " + FF);
  // field arrows between plates
  ctx.strokeStyle = C.line;
  for (let i = 1; i < 6; i++) {
    const x = X((PL * i) / 6);
    arrow(x, Y(PD / 2) + 4, x, Y(-PD / 2) - 4, C.line, 1);
  }
  // screen
  ctx.fillStyle = C.ink;
  ctx.fillRect(X(PL + SD), Y(0.05), 5, Y(-0.05) - Y(0.05));
  // path (deflects toward the + plate for an electron: upward here)
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(X(0), Y(0));
  const end = r.hits ? r.xHit : PL;
  for (let i = 1; i <= 60; i++) {
    const x = (end * i) / 60;
    ctx.lineTo(X(x), Y((r.tan / (2 * PL)) * x * x));
  }
  if (!r.hits) ctx.lineTo(X(PL + SD), Y(r.Y));
  ctx.stroke();
  if (!r.hits) {
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1;
    seg(X(PL / 2), Y(0), X(PL + SD), Y(r.Y));
    ctx.setLineDash([]);
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(X(PL + SD) + 2, Y(r.Y), 6, 0, 7);
    ctx.fill();
    txt(`y = ${(r.yExit * 1000).toFixed(2)} mm`, X(PL) + 6, Y(r.yExit) - 12, C.red, "left", "600 12px " + FF);
    txt(`屏上 Y = ${(r.Y * 1000).toFixed(1)} mm`, X(PL + SD) - 8, Y(r.Y) - 16, C.red, "right", "600 12px " + FF);
  }
  txt(r.hits ? "偏转电压太大：粒子打在极板上，出不来" : "虚线：速度反向延长线过板间中点", 12, 18, r.hits ? C.red : C.mute, "left", "600 13px " + FF);
  txt("竖直方向放大 2.2 倍显示", W - 12, H - 12, C.mute, "right", "11px " + FF);
}

export type CRTHandle = { go: (c: Partial<CRT>) => void };

export function CRTSim({ ref }: { ref?: React.Ref<CRTHandle> }) {
  const [c, setC] = React.useState<CRT>({ U1: 1000, U2: 100, part: "e" });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, Cc) => draw(ctx, W, H, Cc, c), [c]);
  React.useImperativeHandle(ref, () => ({
    go(n) {
      setC((p) => ({ ...p, ...n }));
      bringIntoView(rootRef.current);
    },
  }));
  const r = crt(c);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(300px,36vw,420px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="示波管：粒子先经加速电场，再进入平行板偏转，打在荧光屏上" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">极板长 L = 6 cm，间距 d = 2 cm，板右端到屏 12 cm。粒子从静止开始被 U₁ 加速，沿中线进入板间，不计重力。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg label="粒子" value={c.part} onChange={(part) => setC({ ...c, part })} options={[{ value: "e", label: "电子" }, { value: "p", label: "质子" }]} />
        <LabeledSlider label={<>加速电压 <i>U</i>₁</>} ariaLabel="U1" value={c.U1} display={`${c.U1} V`} min={200} max={2000} step={50} onChange={(U1) => setC({ ...c, U1 })} />
        <LabeledSlider label={<>偏转电压 <i>U</i>₂</>} ariaLabel="U2" value={c.U2} display={`${c.U2} V`} min={0} max={500} step={10} onChange={(U2) => setC({ ...c, U2 })} />
        <Readout
          cols={2}
          cells={[
            { label: <>进入速度 <i>v</i>₀</>, value: `${sci(r.v0)} m/s` },
            { label: "板间运动时间", value: r.hits ? "—" : `${(r.t * 1e9).toFixed(2)} ns` },
            { label: <>偏移量 <i>y</i></>, value: r.hits ? "打板" : `${(r.yExit * 1000).toFixed(2)} mm`, tone: "red" },
            { label: <>偏转角 tan<i>θ</i></>, value: r.hits ? "—" : r.tan.toFixed(3) },
          ]}
        />
        <p className="text-sm">y = U₂L² / (4dU₁)：偏移量与粒子的电荷量和质量都无关。切换成质子试试。</p>
      </div>
    </div>
  );
}
