"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { curve, graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

type RMode = "const" | "release" | "force";
export type RCfg = { B: number; R: number; v: number; F: number };
const L = 0.5,
  M = 0.1;
export const tau = (c: RCfg) => (M * c.R) / (c.B * c.B * L * L);

/** Velocity of the rod at time t for each experiment. */
export function vAt(mode: RMode, c: RCfg, t: number) {
  if (mode === "const") return c.v;
  if (mode === "release") return c.v * Math.exp(-t / tau(c));
  const vt = (c.F * c.R) / (c.B * c.B * L * L);
  return vt * (1 - Math.exp(-t / tau(c)));
}
function xAt(mode: RMode, c: RCfg, t: number) {
  if (mode === "const") return c.v * t;
  if (mode === "release") return c.v * tau(c) * (1 - Math.exp(-t / tau(c)));
  const vt = (c.F * c.R) / (c.B * c.B * L * L);
  return vt * (t - tau(c) * (1 - Math.exp(-t / tau(c))));
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, mode: RMode, c: RCfg, t: number) {
  const { txt, arrow, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const top = 30,
    yT = top + 10,
    yB = top + H * 0.42,
    x0 = 50,
    x1 = W - 20;
  ctx.fillStyle = C.blue;
  ctx.globalAlpha = 0.06;
  ctx.fillRect(x0 + 30, yT - 14, x1 - x0 - 30, yB - yT + 28);
  ctx.globalAlpha = 1;
  for (let x = x0 + 46; x < x1; x += 38) for (let y = yT + 12; y < yB; y += 30) txt("×", x, y, C.blue, "center", "12px " + FF);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  seg(x0, yT, x1, yT);
  seg(x0, yB, x1, yB);
  // resistor at the left
  ctx.lineWidth = 2;
  seg(x0, yT, x0, (yT + yB) / 2 - 22);
  seg(x0, (yT + yB) / 2 + 22, x0, yB);
  ctx.strokeRect(x0 - 8, (yT + yB) / 2 - 22, 16, 44);
  txt(`R = ${c.R} Ω`, x0 + 14, (yT + yB) / 2, C.ink, "left", "600 12px " + FF);
  const v = vAt(mode, c, t),
    x = xAt(mode, c, t);
  const span = x1 - x0 - 120;
  const sc = span / 4; // px per metre; the rails are 4 m long
  const rx = x0 + 80 + ((x * sc) % span);
  ctx.strokeStyle = "#b87333";
  ctx.lineWidth = 6;
  seg(rx, yT - 8, rx, yB + 8);
  // induced current: rod moving right in B (into page) → current flows up the rod (right-hand rule)
  const E = c.B * L * v,
    I = E / c.R,
    FA = c.B * I * L;
  if (Math.abs(I) > 1e-3) {
    arrow(rx - 14, yB - 14, rx - 14, yT + 24, C.red, 2.5);
    txt("I", rx - 26, (yT + yB) / 2, C.red, "right", "italic 700 15px serif");
    // phase of red dots round the circuit
    const ph = (t * Math.min(3, I) * 60) % 30;
    ctx.fillStyle = C.red;
    for (let s = ph; s < rx - x0; s += 30) {
      ctx.beginPath();
      ctx.arc(rx - s, yT, 3, 0, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x0 + s, yB, 3, 0, 7);
      ctx.fill();
    }
  }
  arrow(rx, yB + 26, rx + Math.min(140, 20 + v * 25), yB + 26, C.ink, 2.5);
  txt(`v = ${v.toFixed(2)} m/s`, rx + 8, yB + 44, C.ink, "left", "600 12px " + FF);
  if (FA > 1e-4) {
    arrow(rx, (yT + yB) / 2, rx - Math.min(120, 16 + FA * 120), (yT + yB) / 2, C.blue, 3, true);
    txt("安培力（阻碍运动）", rx - 20, (yT + yB) / 2 - 16, C.blue, "right", "12px " + FF);
  }
  if (mode === "force") {
    arrow(rx + 8, (yT + yB) / 2 + 26, rx + 8 + Math.min(120, 16 + c.F * 120), (yT + yB) / 2 + 26, C.red, 3, true);
    txt(`F = ${c.F} N`, rx + 20, (yT + yB) / 2 + 44, C.red, "left", "600 12px " + FF);
  }
  // v–t graph
  const box = { x: 56, y: yB + 72, w: W - 80, h: H - yB - 100 };
  const T = mode === "const" ? 4 : 5 * tau(c);
  const vmax = mode === "force" ? ((c.F * c.R) / (c.B * c.B * L * L)) * 1.2 : Math.max(c.v * 1.2, 0.5);
  const g = graph(ctx, C, box, [0, T], [0, vmax], { xl: "t / s", yl: "v / m s⁻¹", xs: T > 10 ? 5 : T > 4 ? 1 : 0.5, ys: vmax > 10 ? 5 : vmax > 4 ? 1 : 0.5, title: "导体棒的 v–t 图像" });
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2.5;
  curve(ctx, box, g.X, g.Y, (tt) => vAt(mode, c, tt), 0, Math.min(t, T), 200);
}

export type RodHandle = { go: (o: { mode?: RMode; c?: Partial<RCfg> }) => void };

export function RodSim({ ref }: { ref?: React.Ref<RodHandle> }) {
  const [mode, setMode] = React.useState<RMode>("const");
  const [c, setC] = React.useState<RCfg>({ B: 0.5, R: 1, v: 4, F: 0.25 });
  const [t, setT] = React.useState(0);
  const tRef = React.useRef(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      tRef.current = Math.min(120, tRef.current + d);
      setT(tRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, mode, c, t), [mode, c, t]);
  const restart = () => {
    tRef.current = 0;
    setT(0);
  };
  const set = (p: Partial<RCfg>) => {
    setC({ ...c, ...p });
    restart();
  };
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.mode) setMode(o.mode);
      if (o.c) setC((p) => ({ ...p, ...o.c }));
      restart();
      bringIntoView(rootRef.current);
    },
  }));
  const v = vAt(mode, c, t),
    E = c.B * L * v,
    I = E / c.R;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(380px,42vw,480px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="导体棒在导轨上切割磁感线，产生感应电流" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">导轨间距 L = 0.5 m，导体棒质量 0.1 kg，不计摩擦和导轨电阻。磁场垂直纸面向里。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Button variant="fire" size="lg" onClick={restart}>
          再来一次
        </Button>
        <Seg label="实验" value={mode} onChange={(m) => { setMode(m); restart(); }} options={[{ value: "const", label: "匀速拉动" }, { value: "release", label: "给初速度后松手" }, { value: "force", label: "恒力拉动" }]} />
        <LabeledSlider label="磁感应强度 B" ariaLabel="B" value={c.B} display={`${c.B.toFixed(2)} T`} min={0.2} max={1} step={0.05} onChange={(B) => set({ B })} />
        <LabeledSlider label="电阻 R" ariaLabel="R" value={c.R} display={`${c.R} Ω`} min={0.5} max={4} step={0.5} onChange={(R) => set({ R })} />
        {mode === "force" ? (
          <LabeledSlider label="拉力 F" ariaLabel="F" value={c.F} display={`${c.F.toFixed(2)} N`} min={0.05} max={0.5} step={0.05} onChange={(F) => set({ F })} />
        ) : (
          <LabeledSlider label={mode === "const" ? "速度 v" : "初速度 v₀"} ariaLabel="v" value={c.v} display={`${c.v.toFixed(1)} m/s`} min={1} max={8} step={0.5} onChange={(v) => set({ v })} />
        )}
        <Readout
          cols={2}
          cells={[
            { label: "感应电动势 E = BLv", value: `${E.toFixed(2)} V`, tone: "red" },
            { label: "电流 I = E/R", value: `${I.toFixed(2)} A`, tone: "red" },
            { label: "安培力 BIL", value: `${(c.B * I * L).toFixed(3)} N`, tone: "blue" },
            { label: "发热功率 I²R", value: `${(I * I * c.R).toFixed(2)} W` },
          ]}
        />
        {mode === "force" && <p className="text-[13px]">最终匀速：F = B²L²v/R → v = FR/(B²L²) = {((c.F * c.R) / (c.B * c.B * L * L)).toFixed(2)} m/s</p>}
      </div>
    </div>
  );
}
