"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, tone, useTicker } from "../_kit";

export type First = "vaccine" | "infect" | "serum";
export type Second = "same" | "other" | "none";
export type Cfg = { first: First; second: Second; day2: number; thymus: boolean };
export const FIRST_NAME: Record<First, string> = { vaccine: "接种疫苗（X）", infect: "感染病原体 X", serum: "注射抗 X 抗体" };
export const SECOND_NAME: Record<Second, string> = { same: "再次感染 X", other: "感染另一种病原体 Y", none: "不再接触" };

/** Active response to one exposure: lag, then a peak, then decay. */
function wave(s: number, secondary: boolean, thymus: boolean) {
  const lag = secondary ? 1.5 : 6;
  const tp = secondary ? 3.5 : 6;
  const amp = (secondary ? 60 : 3) * (thymus ? 1 : 0.01);
  const td = secondary ? 40 : 15;
  const x = s - lag;
  if (x <= 0) return 0;
  if (x <= tp) return amp * (x / tp) ** 2 * (3 - (2 * x) / tp);
  return amp * Math.exp(-(x - tp) / td);
}

export type Series = { days: number[]; abX: number[]; abY: number[]; pX: number[]; pY: number[] };
export function simulate(c: Cfg): Series {
  const end = c.second === "none" ? 60 : c.day2 + 40;
  const dt = 0.05;
  const out: Series = { days: [], abX: [], abY: [], pX: [], pY: [] };
  let pX = c.first === "infect" ? 0.01 : 0;
  let pY = 0;
  const activeFirst = c.first !== "serum";
  for (let t = 0; t <= end + 1e-9; t += dt) {
    let aX = 0,
      aY = 0;
    if (activeFirst) aX += wave(t, false, c.thymus);
    if (c.first === "serum") aX += 20 * Math.exp(-t / 8);
    if (c.second === "same" && t >= c.day2) aX += wave(t - c.day2, activeFirst, c.thymus);
    if (c.second === "other" && t >= c.day2) aY += wave(t - c.day2, false, c.thymus);
    if (c.second === "same" && Math.abs(t - c.day2) < dt / 2) pX = Math.max(pX, 0.01);
    if (c.second === "other" && Math.abs(t - c.day2) < dt / 2) pY = 0.01;
    const step = (p: number, a: number) => (p <= 0 ? 0 : Math.max(0, p + dt * (1.0 * p * (1 - p / 100) - 1.0 * a * p)));
    pX = step(pX, aX);
    pY = step(pY, aY);
    if (pX < 1e-4) pX = 0;
    if (pY < 1e-4) pY = 0;
    out.days.push(t);
    out.abX.push(aX);
    out.abY.push(aY);
    out.pX.push(pX);
    out.pY.push(pY);
  }
  return out;
}
export const SYMPTOM = 5;
export function stats(c: Cfg, s: Series) {
  const i2 = s.days.findIndex((d) => d >= c.day2);
  const peak = (arr: number[], a: number, b: number) => Math.max(0, ...arr.slice(a, b));
  const n = s.days.length;
  const firstEnd = c.second === "none" ? n : i2;
  return {
    peak1: peak(s.abX, 0, firstEnd),
    peak2: c.second === "same" ? peak(s.abX, i2, n) : c.second === "other" ? peak(s.abY, i2, n) : 0,
    sick1: peak(s.pX, 0, firstEnd) > SYMPTOM,
    sick2: c.second === "same" ? peak(s.pX, i2, n) > SYMPTOM : c.second === "other" ? peak(s.pY, i2, n) > SYMPTOM : false,
  };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: Cfg, s: Series, upto: number) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const L = 54,
    R = W - 16;
  const end = s.days[s.days.length - 1];
  const X = (d: number) => L + (d / end) * (R - L);
  const t1 = 28,
    h1 = H * 0.5;
  const lo = -2,
    hi = 2.2; // log10 of antibody
  const Ya = (v: number) => t1 + h1 - ((Math.log10(Math.max(v, 10 ** lo)) - lo) / (hi - lo)) * h1;
  const t2 = t1 + h1 + 46,
    h2 = H - t2 - 30;
  const Yp = (v: number) => t2 + h2 - (Math.min(v, 25) / 25) * h2;
  const xC = tone(C, "#c0392b", "#f08a7e"),
    yC = tone(C, "#2c7a6e", "#5cc0b0");
  // axes
  txt("抗体浓度（相对值，对数刻度）", L, t1 - 14, C.ink, "left", "600 12px " + FF);
  for (const e of [-2, -1, 0, 1, 2]) {
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(L, Ya(10 ** e));
    ctx.lineTo(R, Ya(10 ** e));
    ctx.stroke();
    txt(e >= 0 ? String(10 ** e) : `0.${"0".repeat(-e - 1)}1`, L - 6, Ya(10 ** e), C.mute, "right", "11px " + FF);
  }
  txt("病原体数量（相对值）", L, t2 - 14, C.ink, "left", "600 12px " + FF);
  txt("红线：X　" + (c.second === "other" ? "绿线：Y" : ""), R, t2 - 14, C.mute, "right", "11px " + FF);
  ctx.strokeStyle = C.line;
  ctx.beginPath();
  ctx.moveTo(L, t2 + h2);
  ctx.lineTo(R, t2 + h2);
  ctx.moveTo(L, t2);
  ctx.lineTo(L, t2 + h2);
  ctx.stroke();
  ctx.strokeStyle = alpha(C.red, 0.6);
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(L, Yp(SYMPTOM));
  ctx.lineTo(R, Yp(SYMPTOM));
  ctx.stroke();
  ctx.setLineDash([]);
  txt("出现明显症状", R, Yp(SYMPTOM) - 8, C.red, "right", "11px " + FF);
  const tick = end > 80 ? 20 : 10;
  for (let d = 0; d <= end; d += tick) txt(`${d}`, X(d), t2 + h2 + 12, C.mute, "center", "11px " + FF);
  txt("天", R, t2 + h2 + 12, C.mute, "right", "11px " + FF);
  // exposure markers
  const marks: [number, string][] = [[0, FIRST_NAME[c.first]]];
  if (c.second !== "none") marks.push([c.day2, SECOND_NAME[c.second]]);
  for (const [d, nm] of marks) {
    ctx.strokeStyle = alpha(C.mute, 0.7);
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(X(d), t1);
    ctx.lineTo(X(d), t2 + h2);
    ctx.stroke();
    ctx.setLineDash([]);
    txt(nm, X(d) + 4, t1 + 8, C.ink, d === 0 ? "left" : "left", "600 11px " + FF);
  }
  // curves
  const n = Math.min(upto, s.days.length);
  const curve = (arr: number[], Y: (v: number) => number, col: string, w: number, skipZero = false) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    let on = false;
    for (let i = 0; i < n; i++) {
      if (skipZero && arr[i] <= 0) {
        on = false;
        continue;
      }
      const y = Y(arr[i]);
      if (on) ctx.lineTo(X(s.days[i]), y);
      else ctx.moveTo(X(s.days[i]), y);
      on = true;
    }
    ctx.stroke();
  };
  curve(s.abX, Ya, xC, 2.6, true);
  if (c.second === "other") curve(s.abY, Ya, yC, 2.6, true);
  curve(s.pX, Yp, xC, 2);
  if (c.second === "other") curve(s.pY, Yp, yC, 2);
  if (c.second === "other") {
    txt("X", R - 22, t1 - 14, xC, "right", "700 12px " + FF);
    txt("Y", R, t1 - 14, yC, "right", "700 12px " + FF);
  }
  if (!c.thymus) txt("已切除胸腺", L + 6, t1 + h1 - 10, C.red, "left", "700 12px " + FF);
}

export type MyHandle = { show: (c: Partial<Cfg>) => void };

export function MianyiSim({ ref }: { ref?: React.Ref<MyHandle> }) {
  const [cfg, setCfg] = React.useState<Cfg>({ first: "vaccine", second: "same", day2: 30, thymus: true });
  const [upto, setUpto] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const s = React.useMemo(() => simulate(cfg), [cfg]);
  const playing = upto < s.days.length;
  useTicker(playing, (dt) => setUpto((u) => Math.min(s.days.length, u + Math.ceil(dt * 300))));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, cfg, s, upto), [cfg, s, upto]);
  const set = (p: Partial<Cfg>) => {
    setCfg({ ...cfg, ...p });
    setUpto(0);
  };
  React.useImperativeHandle(ref, () => ({
    show(p) {
      setCfg({ first: "vaccine", second: "same", day2: 30, thymus: true, ...p });
      setUpto(100000);
      bringIntoView(rootRef.current);
    },
  }));
  const st = stats(cfg, s);
  const fold = st.peak1 > 0 && cfg.second === "same" ? st.peak2 / st.peak1 : 0;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[480px] overflow-hidden rounded-lg border bg-background lg:h-[460px]">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`${FIRST_NAME[cfg.first]}，第 ${cfg.day2} 天${SECOND_NAME[cfg.second]}：第一次抗体峰值 ${st.peak1.toFixed(2)}，第二次 ${st.peak2.toFixed(1)}；第二次${st.sick2 ? "出现" : "没有"}明显症状`}
            className="absolute inset-0 size-full"
          />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">曲线是示意模型：抗体越多，病原体被清除得越快；病原体数量越过虚线就出现明显症状。</p>
      </div>
      <div className="grid content-start gap-4">
        <Seg label="第 0 天" value={cfg.first} options={(Object.keys(FIRST_NAME) as First[]).map((k) => ({ value: k, label: FIRST_NAME[k] }))} onChange={(v) => set({ first: v })} />
        <Seg label="之后" value={cfg.second} options={(Object.keys(SECOND_NAME) as Second[]).map((k) => ({ value: k, label: SECOND_NAME[k] }))} onChange={(v) => set({ second: v })} />
        {cfg.second !== "none" ? (
          <Seg
            label="第二次接触在"
            value={cfg.day2}
            options={[30, 60].map((d) => ({ value: d, label: `第 ${d} 天` }))}
            onChange={(v) => set({ day2: v })}
          />
        ) : null}
        <Seg
          label="胸腺"
          value={cfg.thymus ? "y" : "n"}
          options={[
            { value: "y", label: "正常" },
            { value: "n", label: "切除" },
          ]}
          onChange={(v) => set({ thymus: v === "y" })}
        />
        <Button variant="outline" onClick={() => setUpto(0)}>
          重放
        </Button>
        <Readout
          cells={[
            { label: "第一次抗体峰值", value: st.peak1.toFixed(st.peak1 < 1 ? 2 : 1) },
            { label: "第二次抗体峰值", value: cfg.second === "none" ? "—" : st.peak2.toFixed(st.peak2 < 1 ? 2 : 1), tone: "red" },
            { label: "二次 / 一次", value: fold ? `约 ${Math.round(fold)} 倍` : "—" },
            { label: "第二次是否患病", value: cfg.second === "none" ? "—" : st.sick2 ? "出现症状" : "没有症状" },
          ]}
          cols={2}
        />
      </div>
    </div>
  );
}
