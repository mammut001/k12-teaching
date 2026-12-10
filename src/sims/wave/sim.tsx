"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { curve, graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

export type WMode = "travel" | "pulses" | "phase" | "standing";
type L = "zh" | "ial";
export type WCfg = { lam: number; f: number; A: number; dir: 1 | -1; lng: boolean; xP: number; A2: number; ph: number; n: number; v: number; comp: boolean };
const LX = 4; // metres of rope shown
const LS = 1.2; // string length for standing waves
const TAU = 2 * Math.PI;

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, mode: WMode, c: WCfg, t: number, lang: L) {
  const zh = lang === "zh";
  const { txt, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const left = 46,
    right = W - 24;
  if (mode === "travel") {
    const k = TAU / c.lam,
      w = TAU * c.f;
    const y = (x: number, tt: number) => c.A * Math.sin(w * tt - c.dir * k * x);
    const box = { x: left, y: 30, w: right - left, h: H * 0.42 };
    const g = graph(ctx, C, box, [0, LX], [-0.32, 0.32], { xl: "x / m", yl: "y / m", xs: 0.5, ys: 0.1, title: zh ? `波形图（t 时刻），向${c.dir > 0 ? "右" : "左"}传播` : `Snapshot of the wave, travelling to the ${c.dir > 0 ? "right" : "left"}` });
    if (!c.lng) {
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2;
      curve(ctx, box, g.X, g.Y, (x) => y(x, t), 0, LX, 400);
      ctx.fillStyle = C.blue;
      for (let x = 0; x <= LX + 1e-9; x += 0.125) {
        ctx.beginPath();
        ctx.arc(g.X(x), g.Y(y(x, t)), 2.6, 0, 7);
        ctx.fill();
      }
    } else {
      // longitudinal: particles displaced along x; three rows of dots
      ctx.fillStyle = C.blue;
      for (const row of [-0.16, 0, 0.16])
        for (let x = 0; x <= LX + 1e-9; x += 0.08) {
          const xx = x + y(x, t);
          if (xx < 0 || xx > LX) continue;
          ctx.beginPath();
          ctx.arc(g.X(xx), g.Y(row), 2.4, 0, 7);
          ctx.fill();
        }
      txt(zh ? "密部、疏部向前移动；每个质点只在原位置附近左右振动" : "compressions and rarefactions move on; each particle only oscillates about its own position", box.x + 4, box.y + box.h + 28, C.mute, "left", "12px " + FF);
    }
    // particle P
    const yP = y(c.xP, t);
    const vP = c.A * w * Math.cos(w * t - c.dir * k * c.xP);
    const px = c.lng ? g.X(c.xP + yP) : g.X(c.xP),
      py = c.lng ? g.Y(0) : g.Y(yP);
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, 7);
    ctx.fill();
    txt("P", px + 8, py - 10, C.red, "left", "700 13px " + FF);
    if (Math.abs(vP) > 0.02) {
      const Lv = (28 * vP) / (c.A * w + 1e-9);
      if (c.lng) arrow(px, py - 14, px + Lv, py - 14, C.red, 2);
      else arrow(px + 14, py, px + 14, py - Lv, C.red, 2);
    }
    arrow(box.x + box.w / 2 - c.dir * 30, box.y + 12, box.x + box.w / 2 + c.dir * 30, box.y + 12, C.ink, 2);
    // vibration graph of P
    const T = 1 / c.f;
    const b2 = { x: left, y: box.y + box.h + 58, w: right - left, h: H - box.y - box.h - 82 };
    const g2 = graph(ctx, C, b2, [0, 2 * T], [-0.32, 0.32], { xl: "t / s", yl: "y / m", xs: T / 2, ys: 0.1, title: zh ? `P 点的振动图像（x = ${c.xP.toFixed(2)} m）` : `Displacement–time graph of P (x = ${c.xP.toFixed(2)} m)` });
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 2;
    curve(ctx, b2, g2.X, g2.Y, (tt) => y(c.xP, tt), 0, 2 * T, 300);
    const tm = t % (2 * T);
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(g2.X(tm), g2.Y(y(c.xP, tm)), 5, 0, 7);
    ctx.fill();
    return;
  }
  if (mode === "pulses") {
    const box = { x: left, y: 40, w: right - left, h: H - 90 };
    const g = graph(ctx, C, box, [0, LX], [-0.45, 0.45], { xl: "x / m", yl: "y / m", xs: 0.5, ys: 0.15, title: zh ? "两列脉冲相遇：位移相加（叠加原理），相遇后各自保持原样" : "Two pulses meet: displacements add, then each carries on unchanged" });
    const P = 6; // seconds per loop
    const tt = t % P;
    const sp = 0.8;
    const pulse = (x: number, x0: number, a: number) => a * Math.exp(-(((x - x0) / 0.22) ** 2));
    const y1 = (x: number) => pulse(x, -0.4 + sp * tt, c.A),
      y2 = (x: number) => pulse(x, LX + 0.4 - sp * tt, c.A2);
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = C.red;
    curve(ctx, box, g.X, g.Y, y1, 0, LX, 300);
    ctx.strokeStyle = C.blue;
    curve(ctx, box, g.X, g.Y, y2, 0, LX, 300);
    ctx.setLineDash([]);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.5;
    curve(ctx, box, g.X, g.Y, (x) => y1(x) + y2(x), 0, LX, 400);
    txt(zh ? "虚线：各自的脉冲；实线：绳子实际的形状" : "dashed: each pulse; solid: the actual rope", box.x + 6, box.y + box.h - 12, C.mute, "left", "12px " + FF);
    return;
  }
  if (mode === "phase") {
    const k = TAU / c.lam,
      w = TAU * c.f;
    const phr = (c.ph * Math.PI) / 180;
    const y1 = (x: number) => c.A * Math.sin(w * t - k * x),
      y2 = (x: number) => c.A2 * Math.sin(w * t - k * x + phr);
    const box = { x: left, y: 40, w: right - left, h: H - 90 };
    const R = Math.sqrt(c.A * c.A + c.A2 * c.A2 + 2 * c.A * c.A2 * Math.cos(phr));
    const g = graph(ctx, C, box, [0, LX], [-0.45, 0.45], { xl: "x / m", yl: "y / m", xs: 0.5, ys: 0.15, title: zh ? `两列同频波叠加，相位差 ${c.ph}°` : `Two waves of the same frequency, phase difference ${c.ph}°` });
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = C.red;
    curve(ctx, box, g.X, g.Y, y1, 0, LX, 300);
    ctx.strokeStyle = C.blue;
    curve(ctx, box, g.X, g.Y, y2, 0, LX, 300);
    ctx.setLineDash([]);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.5;
    curve(ctx, box, g.X, g.Y, (x) => y1(x) + y2(x), 0, LX, 400);
    const word = c.ph % 360 === 0 ? (zh ? "同相：振动加强" : "in phase: constructive") : c.ph === 180 ? (zh ? "反相：振动减弱" : "antiphase: destructive") : "";
    txt(`${zh ? "合振幅" : "resultant amplitude"} = ${R.toFixed(2)} m  ${word}`, box.x + 6, box.y + box.h - 12, C.ink, "left", "600 13px " + FF);
    return;
  }
  // standing waves on a string of length LS fixed at both ends
  const k = (c.n * Math.PI) / LS,
    f = (c.n * c.v) / (2 * LS),
    w = TAU * f;
  const box = { x: left, y: 40, w: right - left, h: H - 90 };
  const g = graph(ctx, C, box, [0, LS], [-0.3, 0.3], { xl: "x / m", yl: "y / m", xs: 0.2, ys: 0.1, title: zh ? `第 ${c.n} 种驻波：${c.n} 个“半波长”` : `Harmonic n = ${c.n}: ${c.n} loop${c.n > 1 ? "s" : ""}` });
  const Ab = 0.12;
  const slow = 0.15; // shown in slow motion
  const env = (x: number) => 2 * Ab * Math.sin(k * x);
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1.2;
  curve(ctx, box, g.X, g.Y, env, 0, LS, 300);
  curve(ctx, box, g.X, g.Y, (x) => -env(x), 0, LS, 300);
  ctx.setLineDash([]);
  if (c.comp) {
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = C.red;
    curve(ctx, box, g.X, g.Y, (x) => Ab * Math.sin(k * x - w * slow * t), 0, LS, 300);
    ctx.strokeStyle = C.blue;
    curve(ctx, box, g.X, g.Y, (x) => Ab * Math.sin(k * x + w * slow * t), 0, LS, 300);
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.6;
  curve(ctx, box, g.X, g.Y, (x) => env(x) * Math.cos(w * slow * t), 0, LS, 400);
  for (let i = 0; i <= c.n; i++) {
    const x = (i * LS) / c.n;
    ctx.fillStyle = C.blue;
    ctx.beginPath();
    ctx.arc(g.X(x), g.Y(0), 5, 0, 7);
    ctx.fill();
    txt(zh ? "节" : "N", g.X(x) + (i === 0 ? 14 : i === c.n ? -14 : 0), g.Y(0) + 16, C.blue, "center", "600 12px " + FF);
    if (i < c.n) txt(zh ? "腹" : "A", g.X(x + LS / c.n / 2), g.Y(2 * Ab) - 12, C.red, "center", "600 12px " + FF);
  }
  ctx.fillStyle = C.ink;
  ctx.fillRect(g.X(0), g.Y(0.05), 5, g.Y(-0.05) - g.Y(0.05));
  ctx.fillRect(g.X(LS) - 5, g.Y(0.05), 5, g.Y(-0.05) - g.Y(0.05));
  txt(zh ? "实际频率很高，这里慢放显示" : "shown in slow motion", box.x + box.w - 6, box.y + box.h - 12, C.mute, "right", "12px " + FF);
}

export type WaveHandle = { go: (o: { mode?: WMode; c?: Partial<WCfg> }) => void };

export function WaveSim({ ref, lang = "zh", modes = ["travel", "pulses", "phase", "standing"] }: { ref?: React.Ref<WaveHandle>; lang?: L; modes?: WMode[] }) {
  const zh = lang === "zh";
  const [mode, setMode] = React.useState<WMode>(modes[0]);
  const [c, setC] = React.useState<WCfg>({ lam: 2, f: 0.5, A: 0.2, dir: 1, lng: false, xP: 1, A2: 0.2, ph: 90, n: 2, v: 24, comp: false });
  const [t, setT] = React.useState(0);
  const [run, setRun] = React.useState(true);
  const rootRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!run) return;
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      setT((x) => x + d);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, mode, c, t, lang), [mode, c, t, lang]);
  const set = (p: Partial<WCfg>) => setC({ ...c, ...p });
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.mode) setMode(o.mode);
      if (o.c) setC((p) => ({ ...p, ...o.c }));
      setT(0);
      setRun(true);
      bringIntoView(rootRef.current);
    },
  }));
  const labels: Record<WMode, string> = zh ? { travel: "行波", pulses: "脉冲相遇", phase: "相位差与叠加", standing: "驻波" } : { travel: "Progressive wave", pulses: "Pulses meeting", phase: "Phase & superposition", standing: "Stationary wave" };
  const ms = zh ? "m/s" : "m s⁻¹";
  let cells: { label: React.ReactNode; value: string; tone?: "red" | "blue" }[] = [];
  if (mode === "travel")
    cells = [
      { label: zh ? "波速 v = λf" : "wave speed v = fλ", value: `${(c.lam * c.f).toFixed(2)} ${ms}`, tone: "red" },
      { label: zh ? "周期 T = 1/f" : "period T = 1/f", value: `${(1 / c.f).toFixed(2)} s`, tone: "blue" },
    ];
  if (mode === "phase") {
    const r = (c.ph * Math.PI) / 180;
    cells = [
      { label: zh ? "合振幅" : "resultant amplitude", value: `${Math.sqrt(c.A * c.A + c.A2 * c.A2 + 2 * c.A * c.A2 * Math.cos(r)).toFixed(2)} m`, tone: "red" },
      { label: zh ? "相当于错开" : "equivalent path difference", value: `${(c.ph / 360).toFixed(2)} λ`, tone: "blue" },
    ];
  }
  if (mode === "standing")
    cells = [
      { label: zh ? "波长 λ = 2L/n" : "wavelength λ = 2L/n", value: `${((2 * LS) / c.n).toFixed(2)} m`, tone: "blue" },
      { label: zh ? "频率 f = nv/2L" : "frequency f = nv/2L", value: `${((c.n * c.v) / (2 * LS)).toFixed(1)} Hz`, tone: "red" },
    ];

  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(360px,42vw,480px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={zh ? "绳上的波，以及波形图和振动图" : "Waves on a rope, with the wave profile and a displacement–time graph"} className="absolute inset-0 size-full" />
        </div>
      </div>
      <div className="grid content-start gap-2.5">
        <Button variant="fire" size="lg" onClick={() => setRun(!run)}>
          {run ? (zh ? "暂停" : "Pause") : zh ? "继续" : "Play"}
        </Button>
        {modes.length > 1 && <Seg label={zh ? "演示" : "Demo"} value={mode} onChange={(m) => { setMode(m); setT(0); }} options={modes.map((m) => ({ value: m, label: labels[m] }))} />}
        {mode === "travel" && (
          <>
            <Seg label={zh ? "波的类型" : "Wave type"} value={c.lng ? "l" : "t"} onChange={(v) => set({ lng: v === "l" })} options={[{ value: "t", label: zh ? "横波" : "transverse" }, { value: "l", label: zh ? "纵波" : "longitudinal" }]} />
            <Seg label={zh ? "传播方向" : "Direction"} value={c.dir} onChange={(dir) => set({ dir })} options={[{ value: 1, label: zh ? "向右" : "→ right" }, { value: -1, label: zh ? "向左" : "← left" }]} />
            <LabeledSlider label={zh ? "波长 λ" : "wavelength λ"} ariaLabel="lambda" value={c.lam} display={`${c.lam.toFixed(2)} m`} min={0.5} max={4} step={0.25} onChange={(lam) => set({ lam })} />
            <LabeledSlider label={zh ? "频率 f" : "frequency f"} ariaLabel="f" value={c.f} display={`${c.f.toFixed(2)} Hz`} min={0.25} max={2} step={0.25} onChange={(f) => set({ f })} />
            <LabeledSlider label={zh ? "质点 P 的位置" : "position of P"} ariaLabel="xP" value={c.xP} display={`${c.xP.toFixed(2)} m`} min={0} max={LX} step={0.125} onChange={(xP) => set({ xP })} />
          </>
        )}
        {mode === "pulses" && (
          <>
            <LabeledSlider label={zh ? "左边脉冲的高度" : "left pulse height"} ariaLabel="A1" value={c.A} display={`${c.A.toFixed(2)} m`} min={-0.2} max={0.2} step={0.05} onChange={(A) => set({ A })} />
            <LabeledSlider label={zh ? "右边脉冲的高度" : "right pulse height"} ariaLabel="A2" value={c.A2} display={`${c.A2.toFixed(2)} m`} min={-0.2} max={0.2} step={0.05} onChange={(A2) => set({ A2 })} />
          </>
        )}
        {mode === "phase" && (
          <>
            <LabeledSlider label={zh ? "相位差 φ" : "phase difference φ"} ariaLabel="phase" value={c.ph} display={`${c.ph}°`} min={0} max={360} step={15} onChange={(ph) => set({ ph })} />
            <LabeledSlider label={zh ? "第二列波的振幅" : "amplitude of wave 2"} ariaLabel="A2" value={c.A2} display={`${c.A2.toFixed(2)} m`} min={0} max={0.2} step={0.05} onChange={(A2) => set({ A2 })} />
          </>
        )}
        {mode === "standing" && (
          <>
            <LabeledSlider label={zh ? "第几种驻波 n" : "harmonic n"} ariaLabel="n" value={c.n} display={`${c.n}`} min={1} max={6} step={1} onChange={(n) => set({ n })} />
            <LabeledSlider label={zh ? "绳上波速 v" : "wave speed v"} ariaLabel="v" value={c.v} display={`${c.v} ${ms}`} min={6} max={60} step={6} onChange={(v) => set({ v })} />
            <Seg label={zh ? "显示" : "Show"} value={c.comp ? "y" : "n"} onChange={(v) => set({ comp: v === "y" })} options={[{ value: "n", label: zh ? "只看驻波" : "stationary wave" }, { value: "y", label: zh ? "加上两列反向行波" : "+ the two travelling waves" }]} />
            <p className="text-[13px] text-muted-foreground">{zh ? `绳长 L = ${LS} m，两端固定。` : `String length L = ${LS} m, fixed at both ends.`}</p>
          </>
        )}
        {cells.length > 0 && <Readout cols={2} cells={cells} />}
      </div>
    </div>
  );
}
