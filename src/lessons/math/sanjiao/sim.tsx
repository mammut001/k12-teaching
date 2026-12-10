"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, fmt, fplot, frame, handle, mark, plane, useDrag } from "../_kit";

const PI = Math.PI;
export const piText = (x: number) => {
  const k = Math.round((x / PI) * 24);
  if (Math.abs(x - (k * PI) / 24) > 1e-6) return fmt(x, 3);
  if (k === 0) return "0";
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
  const d = g(Math.abs(k), 24),
    n = k / d,
    m = 24 / d;
  const num = n === 1 ? "π" : n === -1 ? "−π" : `${n < 0 ? "−" : ""}${Math.abs(n)}π`;
  return m === 1 ? num : `${num}/${m}`;
};

type Lay = { cx: number; cy: number; R: number; gx: number; gw: number; gy: number; gh: number };
function layout(W: number, H: number): Lay {
  if (W < 560) {
    const R = Math.min(W * 0.26, H * 0.2);
    return { cx: W / 2, cy: 18 + R, R, gx: 34, gw: W - 50, gy: 2 * R + 60, gh: H - 2 * R - 74 };
  }
  const R = Math.min(H * 0.34, W * 0.16);
  return { cx: 24 + R, cy: H / 2, R, gx: 2 * R + 70, gw: W - 2 * R - 90, gy: H / 2 - R * 1.25, gh: R * 2.5 };
}

function drawCircle(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, th: number, act: boolean) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt, seg } = makePen(ctx, C);
  const L = layout(W, H);
  const { cx, cy, R } = L;
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 1;
  seg(cx - R - 14, cy, cx + R + 14, cy);
  seg(cx, cy - R - 14, cx, cy + R + 14);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, 7);
  ctx.stroke();
  const px = cx + R * Math.cos(th),
    py = cy - R * Math.sin(th);
  // the angle
  ctx.strokeStyle = alpha(C.ink, 0.5);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, -th, th > 0);
  ctx.stroke();
  seg(cx, cy, px, py);
  // cos on the x-axis, sin vertical
  ctx.lineWidth = 4;
  ctx.strokeStyle = C.blue;
  seg(cx, cy, px, cy);
  ctx.strokeStyle = C.red;
  seg(px, cy, px, py);
  handle(ctx, C, px, py, C.ink, undefined, act);
  txt(`P(cos α, sin α)`, px + (Math.cos(th) >= 0 ? 12 : -12), py + (Math.sin(th) >= 0 ? -14 : 16), C.ink, Math.cos(th) >= 0 ? "left" : "right", "12px " + FF);
  // graph of sin
  const F = frame(W, H, { x0: 0, x1: 2 * PI, y0: -1.25, y1: 1.25 }, [L.gy, W - L.gx - L.gw, H - L.gy - L.gh, L.gx]);
  plane(ctx, C, F, { xstep: PI / 2, ystep: 0.5, pi: true, xlab: "α" });
  fplot(ctx, F, Math.sin, alpha(C.red, 0.3), 2);
  const t = ((th % (2 * PI)) + 2 * PI) % (2 * PI);
  fplot(ctx, F, Math.sin, C.red, 2.8, [], 0, t);
  ctx.strokeStyle = alpha(C.red, 0.5);
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1.2;
  if (W >= 560) seg(px, py, F.X(t), F.Y(Math.sin(t)));
  ctx.setLineDash([]);
  mark(ctx, C, F.X(t), F.Y(Math.sin(t)), C.red, `sin α = ${fmt(Math.sin(t), 3)}`, { r: 4, dy: Math.sin(t) > 0 ? -12 : 16, al: t > PI * 1.4 ? "right" : "left", dx: t > PI * 1.4 ? -8 : 8 });
}

function drawWave(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, A: number, w: number, ph: number) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt, seg } = makePen(ctx, C);
  const F = frame(W, H, { x0: -PI / 2, x1: 2 * PI + 0.2, y0: -3.4, y1: 3.4 }, [14, 14, 14, 14]);
  plane(ctx, C, F, { xstep: PI / 2, ystep: 1, pi: true });
  fplot(ctx, F, Math.sin, alpha(C.mute, 0.9), 1.4, [5, 4]);
  const f = (x: number) => A * Math.sin(w * x + ph);
  fplot(ctx, F, f, C.blue, 2.8);
  const T = (2 * PI) / w;
  // first maximum at x ≥ −π/2
  let xm = (PI / 2 - ph) / w;
  while (xm - T >= F.v.x0) xm -= T;
  while (xm < F.v.x0) xm += T;
  mark(ctx, C, F.X(xm), F.Y(A), C.red, `最高点 (${piText(xm)}, ${fmt(A)})`, { r: 4 });
  // one period bracket
  const yb = F.Y(-A) + 18;
  if (xm + T <= F.v.x1) {
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 1.4;
    seg(F.X(xm), yb, F.X(xm + T), yb);
    seg(F.X(xm), yb - 5, F.X(xm), yb + 5);
    seg(F.X(xm + T), yb - 5, F.X(xm + T), yb + 5);
    txt(`T = ${piText(T)}`, F.X(xm + T / 2), yb + 12, C.red, "center", "600 12px " + FF);
  }
  const phase = ph === 0 ? "" : ` ${ph > 0 ? "+" : "−"} ${piText(Math.abs(ph))}`;
  txt(`y = ${A === 1 ? "" : fmt(A)}sin(${w === 1 ? "" : fmt(w)}x${phase})`, F.L + 8, F.T + 14, C.blue, "left", "600 14px " + FF);
  txt("虚线：y = sin x", F.L + 8, F.T + 34, C.mute, "left", "12px " + FF);
}

export type SjHandle = { circle: (deg: number) => void; wave: (A: number, w: number, ph: number) => void };

export function SanjiaoSim({ ref }: { ref?: React.Ref<SjHandle> }) {
  const [mode, setMode] = React.useState<"circle" | "wave">("circle");
  const [th, setTh] = React.useState(PI / 6);
  const [A, setA] = React.useState(2);
  const [w, setW] = React.useState(2);
  const [ph, setPh] = React.useState(PI / 3);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const size = React.useRef({ W: 700, H: 380 });
  const drag = useDrag<"p">(
    (x, y) => {
      if (mode !== "circle") return null;
      const L = layout(size.current.W, size.current.H);
      return Math.hypot(x - (L.cx + L.R * Math.cos(th)), y - (L.cy - L.R * Math.sin(th))) < 28 ? "p" : null;
    },
    (_, x, y) => {
      const L = layout(size.current.W, size.current.H);
      let a = Math.atan2(-(y - L.cy), x - L.cx);
      if (a < 0) a += 2 * PI;
      const deg = Math.round((a * 180) / PI / 5) * 5;
      setTh(((deg % 360) * PI) / 180);
    },
  );
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      size.current = { W, H };
      if (mode === "circle") drawCircle(ctx, W, H, C, th, drag.active !== null);
      else drawWave(ctx, W, H, C, A, w, ph);
    },
    [mode, th, A, w, ph, drag.active],
  );
  React.useImperativeHandle(ref, () => ({
    circle(deg) {
      setMode("circle");
      setTh((deg * PI) / 180);
      bringIntoView(rootRef.current);
    },
    wave(a, b, c) {
      setMode("wave");
      setA(a);
      setW(b);
      setPh(c);
      bringIntoView(rootRef.current);
    },
  }));
  const deg = Math.round((th * 180) / PI);
  const tan = Math.abs(Math.cos(th)) < 1e-9 ? "不存在" : fmt(Math.tan(th), 3);
  const quad = deg % 90 === 0 ? "轴上角" : `第${["一", "二", "三", "四"][Math.floor(deg / 90)]}象限`;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} {...drag.props} className={"relative h-[clamp(360px,34vw,420px)] overflow-hidden rounded-lg border bg-background" + (mode === "circle" ? " touch-none" : "")}>
          <canvas ref={canvasRef} role="img" aria-label={mode === "circle" ? "单位圆与正弦曲线" : "函数 y = A sin(ωx + φ) 的图像"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">{mode === "circle" ? "拖动单位圆上的点 P：红线段是 sin α，蓝线段是 cos α。右边（手机上在下面）是 sin α 随 α 的变化。" : "虚线是 y = sin x。A 管上下，ω 管疏密，φ 管左右。"}</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          value={mode}
          onChange={setMode}
          options={[
            { value: "circle", label: "单位圆" },
            { value: "wave", label: "y = A sin(ωx + φ)" },
          ]}
        />
        {mode === "circle" ? (
          <>
            <LabeledSlider label="角 α" ariaLabel="角 α" display={`${deg}° = ${piText(th)}`} min={0} max={355} step={5} value={deg} onChange={(v) => setTh((v * PI) / 180)} />
            <Readout
              cells={[
                { label: "sin α", value: fmt(Math.sin(th), 3), tone: "red" },
                { label: "cos α", value: fmt(Math.cos(th), 3), tone: "blue" },
                { label: "tan α", value: tan },
              ]}
            />
            <p className="text-sm text-muted-foreground">
              α 是{quad}。sin²α + cos²α = {fmt(Math.sin(th) ** 2 + Math.cos(th) ** 2, 3)}。
            </p>
          </>
        ) : (
          <>
            <LabeledSlider label={<>振幅 <i>A</i></>} ariaLabel="A" display={fmt(A)} min={0.5} max={3} step={0.5} value={A} onChange={setA} />
            <LabeledSlider label={<>ω</>} ariaLabel="omega" display={fmt(w)} min={0.5} max={4} step={0.5} value={w} onChange={setW} />
            <LabeledSlider label={<>初相 φ</>} ariaLabel="phi" display={piText(ph)} min={-PI} max={PI} step={PI / 12} value={ph} onChange={(v) => setPh(Math.round((v / PI) * 12) * (PI / 12))} />
            <Readout
              cells={[
                { label: "最小正周期", value: piText((2 * PI) / w), tone: "red" },
                { label: "最大值", value: fmt(A) },
                { label: "最小值", value: fmt(-A) },
              ]}
            />
            <p className="text-sm text-muted-foreground">
              由 y = sin x：向{ph >= 0 ? "左" : "右"}平移 {piText(Math.abs(ph))}，横坐标变为原来的 {fmt(1 / w, 3)} 倍，纵坐标变为原来的 {fmt(A)} 倍。
            </p>
          </>
        )}
      </div>
    </div>
  );
}
