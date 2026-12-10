"use client";

import * as React from "react";

import { Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, drawPlot, tone } from "../_kit";

export type Day = { sky: "sun" | "cloud"; nap: boolean; night: "warm" | "cool" };
const N = 24 * 12; // 5-minute steps

/** Net CO₂ uptake (mg/h) of a plant in a sealed glass box over one day, and the CO₂ amount in the box. */
export function day(d: Day) {
  const Pmax = d.sky === "sun" ? 30 : 14;
  const rDay = 4,
    rNight = d.night === "warm" ? 5 : 2.5;
  const net: number[] = [],
    co2: number[] = [];
  let c = 600; // mg of CO₂ in the box at 0:00
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * 24;
    const light = t > 6 && t < 18 ? Math.sin((Math.PI * (t - 6)) / 12) : 0;
    let P = Pmax * (1 - Math.exp(-3 * light));
    if (d.nap) P *= 1 - 0.45 * Math.exp(-(((t - 13) / 1.1) ** 2));
    const R = light > 0 ? rDay : rNight;
    const n = P - R;
    net.push(n);
    co2.push(c);
    c -= n * (24 / N);
  }
  // compensation points: where net crosses zero
  const cross: number[] = [];
  for (let i = 1; i <= N; i++) if (Math.sign(net[i]) !== Math.sign(net[i - 1]) && net[i] !== 0) cross.push((i / N) * 24);
  return { net, co2, cross, gain: co2[0] - co2[N] };
}
const hm = (t: number) => `${Math.floor(t)}:${String(Math.round((t % 1) * 60)).padStart(2, "0")}`;

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, d: Day) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const r = day(d);
  const wide = W >= 700;
  const b1 = wide ? { L: 52, T: 40, W: W / 2 - 74, H: H - 90 } : { L: 46, T: 36, W: W - 64, H: H / 2 - 70 };
  const b2 = wide ? { L: W / 2 + 52, T: 40, W: W / 2 - 70, H: H - 90 } : { L: 46, T: H / 2 + 34, W: W - 64, H: H / 2 - 70 };
  const pts = (arr: number[]) => arr.map((v, i) => [(i / N) * 24, v] as [number, number]);
  const p1 = drawPlot(ctx, C, b1, { x0: 0, x1: 24, y0: -8, y1: 32, xlab: "时", ylab: "净光合速率（CO₂ 吸收，mg/h）", xstep: 6, ystep: 8 }, []);
  // shaded areas: above zero = net uptake, below = net release
  ctx.beginPath();
  ctx.moveTo(p1.X(0), p1.Y(0));
  r.net.forEach((v, i) => ctx.lineTo(p1.X((i / N) * 24), p1.Y(v)));
  ctx.lineTo(p1.X(24), p1.Y(0));
  ctx.closePath();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = alpha(tone(C, "#2e7d32", "#7cc47a"), 0.25);
  ctx.fillRect(b1.L, b1.T, b1.W, p1.Y(0) - b1.T);
  ctx.fillStyle = alpha(C.red, 0.18);
  ctx.fillRect(b1.L, p1.Y(0), b1.W, b1.T + b1.H - p1.Y(0));
  ctx.restore();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(b1.L, p1.Y(0));
  ctx.lineTo(b1.L + b1.W, p1.Y(0));
  ctx.stroke();
  ctx.strokeStyle = tone(C, "#2e7d32", "#7cc47a");
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  r.net.forEach((v, i) => (i ? ctx.lineTo(p1.X((i / N) * 24), p1.Y(v)) : ctx.moveTo(p1.X(0), p1.Y(v))));
  ctx.stroke();
  const p2 = drawPlot(ctx, C, b2, { x0: 0, x1: 24, y0: Math.min(...r.co2) - 40, y1: Math.max(...r.co2) + 40, xlab: "时", ylab: "密闭容器中 CO₂ 的量（mg）", xstep: 6 }, [{ pts: pts(r.co2), col: C.blue, w: 2.4 }]);
  // start level
  ctx.strokeStyle = alpha(C.mute, 0.7);
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(b2.L, p2.Y(r.co2[0]));
  ctx.lineTo(b2.L + b2.W, p2.Y(r.co2[0]));
  ctx.stroke();
  ctx.setLineDash([]);
  r.cross.forEach((t, k) => {
    for (const [p, b] of [
      [p1, b1],
      [p2, b2],
    ] as const) {
      ctx.strokeStyle = alpha(C.red, 0.6);
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(p.X(t), b.T);
      ctx.lineTo(p.X(t), b.T + b.H);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const i = Math.round((t / 24) * N);
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(p2.X(t), p2.Y(r.co2[i]), 4.5, 0, 7);
    ctx.fill();
    txt(`${k % 2 === 0 ? "最高" : "最低"} ${hm(t)}`, p2.X(t) + 6, p2.Y(r.co2[i]) + (k % 2 === 0 ? -10 : 12), C.red, "left", "600 11px " + FF);
  });
  txt("光合 = 呼吸", p1.X(r.cross[0] ?? 6) + 4, p1.Y(0) + 12, C.red, "left", "11px " + FF);
}

export function GkGuangheSim() {
  const [d, setD] = React.useState<Day>({ sky: "sun", nap: false, night: "warm" });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, d), [d]);
  const r = day(d);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[560px] overflow-hidden rounded-lg border bg-background lg:h-[400px]">
          <canvas ref={canvasRef} role="img" aria-label={`一昼夜：光合等于呼吸的时刻 ${r.cross.map(hm).join("、")}；一天${r.gain > 0 ? "积累" : "消耗"}有机物`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">左图绿色面积 = 白天的净积累，红色面积 = 呼吸的消耗；两者之差决定一天是否积累有机物。右图中 CO₂ 最高、最低点正好对应左图的两个“光合 = 呼吸”时刻。数值为示意。</p>
      </div>
      <div className="grid content-start gap-4">
        <Seg
          label="天气"
          value={d.sky}
          options={[
            { value: "sun" as const, label: "晴天" },
            { value: "cloud" as const, label: "阴天" },
          ]}
          onChange={(v) => setD({ ...d, sky: v })}
        />
        <Seg
          label="中午"
          value={d.nap ? "y" : "n"}
          options={[
            { value: "n", label: "正常" },
            { value: "y", label: "气孔部分关闭（“午休”）" },
          ]}
          onChange={(v) => setD({ ...d, nap: v === "y" })}
        />
        <Seg
          label="夜间温度"
          value={d.night}
          options={[
            { value: "warm" as const, label: "较高" },
            { value: "cool" as const, label: "较低" },
          ]}
          onChange={(v) => setD({ ...d, night: v })}
        />
        <Readout
          cells={[
            { label: "光合 = 呼吸", value: r.cross.map(hm).join("、") || "—" },
            { label: "一天净吸收 CO₂", value: `${r.gain.toFixed(0)} mg`, tone: r.gain > 0 ? "blue" : "red" },
            { label: "是否积累有机物", value: r.gain > 0 ? "积累（能生长）" : "消耗（不能生长）", tone: r.gain > 0 ? undefined : "red" },
          ]}
          cols={2}
        />
      </div>
    </div>
  );
}
