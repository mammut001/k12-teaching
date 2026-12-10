"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, tone, useTicker } from "../_kit";

export type Out = "none" | "callus" | "root" | "shoot";
/** Outcome from auxin a and cytokinin c (mg/L). */
export function outcome(a: number, c: number): Out {
  if (a + c < 0.15) return "none";
  const r = a / Math.max(c, 0.01);
  if (r > 2) return "root";
  if (r < 0.5) return "shoot";
  return "callus";
}
export const OUT_TEXT: Record<Out, string> = {
  none: "激素太少：外植体几乎不生长",
  callus: "比值适中：愈伤组织不断增殖",
  root: "生长素多：诱导生根",
  shoot: "细胞分裂素多：诱导生芽",
};
export const DAYS = 30;

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, a: number, c: number, day: number) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const out = outcome(a, c);
  // flask
  const fw = Math.min(W * 0.6, 300),
    fh = Math.min(H * 0.7, 300);
  const fx = W / 2 - fw / 2,
    fy = H * 0.18;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.fillStyle = alpha(tone(C, "#e8f1f8", "#1f2a33"), 0.6);
  ctx.beginPath();
  ctx.moveTo(fx + fw * 0.38, fy - 30);
  ctx.lineTo(fx + fw * 0.38, fy);
  ctx.quadraticCurveTo(fx, fy + fh * 0.15, fx, fy + fh * 0.55);
  ctx.lineTo(fx, fy + fh);
  ctx.lineTo(fx + fw, fy + fh);
  ctx.lineTo(fx + fw, fy + fh * 0.55);
  ctx.quadraticCurveTo(fx + fw, fy + fh * 0.15, fx + fw * 0.62, fy);
  ctx.lineTo(fx + fw * 0.62, fy - 30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // agar medium
  const ay = fy + fh * 0.7;
  ctx.fillStyle = alpha(tone(C, "#f1d98a", "#7a6a30"), 0.75);
  ctx.fillRect(fx + 2, ay, fw - 4, fy + fh - ay - 2);
  txt("固体培养基", fx + fw - 8, fy + fh - 12, C.mute, "right", "11px " + FF);
  const cx = W / 2,
    cy = ay;
  const pale = tone(C, "#e9e2b8", "#b0a870");
  // phase 1 (days 0–10): dedifferentiation into a callus; phase 2: redifferentiation
  const callusR = out === "none" ? 10 : 10 + Math.min(1, day / 10) * 22 + (out === "callus" ? Math.max(0, day - 10) * 1.6 : 4);
  if (day < 3) {
    ctx.fillStyle = tone(C, "#4f9a3a", "#7cc47a");
    ctx.beginPath();
    ctx.ellipse(cx, cy - 6, 22, 8, -0.1, 0, 7);
    ctx.fill();
    txt("外植体（叶片小块）", cx, cy - 26, C.ink, "center", "600 12px " + FF);
  } else {
    ctx.fillStyle = pale;
    ctx.strokeStyle = tone(C, "#b9ad6a", "#8a8050");
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 0; k <= 40; k++) {
      const th = Math.PI + (k / 40) * Math.PI;
      const rr = callusR * (1 + 0.12 * Math.sin(k * 1.7) + 0.08 * Math.cos(k * 3.1));
      const x = cx + Math.cos(th) * rr * 1.2,
        y = cy + Math.sin(th) * rr * 0.8;
      if (k) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  const g2 = Math.max(0, (day - 10) / (DAYS - 10));
  if (g2 > 0 && out === "root") {
    for (const [col, w] of [
      [tone(C, "#8a7a50", "#5a5030"), 4],
      [tone(C, "#fffdf6", "#efe9d6"), 2.2],
    ] as [string, number][]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      for (let k = 0; k < 6; k++) {
        const x0 = cx + (k - 2.5) * callusR * 0.35;
        ctx.beginPath();
        ctx.moveTo(x0, cy);
        ctx.quadraticCurveTo(x0 + (k - 2.5) * 6, cy + 30 * g2, x0 + (k - 2.5) * 10, cy + (fy + fh - cy - 8) * g2);
        ctx.stroke();
      }
    }
  }
  if (g2 > 0 && out === "shoot") {
    for (let k = 0; k < 3; k++) {
      const x0 = cx + (k - 1) * callusR * 0.6;
      const h = 70 * g2 * (0.8 + 0.2 * k);
      ctx.strokeStyle = tone(C, "#3f8f3a", "#7cc47a");
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x0, cy - callusR * 0.6);
      ctx.lineTo(x0 + (k - 1) * 6, cy - callusR * 0.6 - h);
      ctx.stroke();
      ctx.fillStyle = tone(C, "#4f9a3a", "#7cc47a");
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(x0 + (k - 1) * 6 + s * 9 * g2, cy - callusR * 0.6 - h * 0.75, 11 * g2 + 2, 5 * g2 + 1, s * 0.5, 0, 7);
        ctx.fill();
      }
    }
  }
  // stage labels
  const stage = day < 3 ? "接种" : day < 10 ? "脱分化：形成愈伤组织（一般避光培养）" : out === "callus" ? "愈伤组织继续增殖" : out === "none" ? "几乎不生长" : `再分化：${out === "root" ? "长出根" : "长出芽"}（需要光照）`;
  txt(`第 ${Math.round(day)} 天：${stage}`, 12, 16, C.ink, "left", "700 13px " + FF);
  txt(OUT_TEXT[out], 12, 36, out === "root" ? tone(C, "#8d6e4f", "#c8a27a") : out === "shoot" ? tone(C, "#2e7d32", "#7cc47a") : C.mute, "left", "600 12px " + FF);
  if (day >= 3 && day < 14) txt("愈伤组织", cx + callusR * 1.25 + 6, cy - callusR * 0.4, C.mute, "left", "11px " + FF);
}

export type ZzHandle = { set: (s: { a: number; c: number; day?: number }) => void };

export function ZuzhiSim({ ref }: { ref?: React.Ref<ZzHandle> }) {
  const [a, setA] = React.useState(1);
  const [c, setC] = React.useState(1);
  const [day, setDay] = React.useState(0);
  const [play, setPlay] = React.useState(true);
  const rootRef = React.useRef<HTMLDivElement>(null);
  useTicker(play && day < DAYS, (dt) => setDay((d) => Math.min(DAYS, d + dt * 6)));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, Cc) => draw(ctx, W, H, Cc, a, c, day), [a, c, day]);
  const restart = () => {
    setDay(0);
    setPlay(true);
  };
  React.useImperativeHandle(ref, () => ({
    set(s) {
      setA(s.a);
      setC(s.c);
      if (s.day !== undefined) {
        setDay(s.day);
        setPlay(false);
      } else restart();
      bringIntoView(rootRef.current);
    },
  }));
  const out = outcome(a, c);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[400px] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`生长素 ${a} mg/L、细胞分裂素 ${c} mg/L，第 ${Math.round(day)} 天：${OUT_TEXT[out]}`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">流程：外植体消毒 → 接种 → 诱导愈伤组织（脱分化）→ 诱导生芽、生根（再分化）→ 移栽。比值界限为示意，实际随植物种类和激素种类不同而不同。</p>
      </div>
      <div className="grid content-start gap-4">
        <LabeledSlider label="生长素（如 NAA）" value={Math.round(a * 10)} display={`${a.toFixed(1)} mg/L`} min={0} max={30} step={1} onChange={(v) => (setA(v / 10), restart())} ariaLabel="生长素浓度" />
        <LabeledSlider label="细胞分裂素（如 6-BA）" value={Math.round(c * 10)} display={`${c.toFixed(1)} mg/L`} min={0} max={30} step={1} onChange={(v) => (setC(v / 10), restart())} ariaLabel="细胞分裂素浓度" />
        <Readout
          cells={[
            { label: "生长素 / 细胞分裂素", value: c > 0 ? (a / c).toFixed(2) : "—", tone: "blue" },
            { label: "结果", value: out === "root" ? "生根" : out === "shoot" ? "生芽" : out === "callus" ? "愈伤组织" : "不生长" },
          ]}
          cols={2}
        />
        <div className="flex flex-wrap gap-2">
          <Button onClick={restart}>重新培养</Button>
          <Button variant="outline" onClick={() => setPlay(!play)} disabled={day >= DAYS}>
            {play ? "暂停" : "继续"}
          </Button>
        </div>
      </div>
    </div>
  );
}
