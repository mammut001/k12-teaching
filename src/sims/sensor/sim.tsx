"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { curve, graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { ldrR, ntcR } from "@/sims/circuit/model";

type Kind = "ldr" | "ntc";
export type SCfg = { kind: Kind; light: number; temp: number; R1: number };
const E = 6,
  U0 = 3; // the control circuit switches when its input passes 3 V

/** The control input: across the LDR (it is high in the dark) or across R1 (it is high when the thermistor is hot). */
export function input(c: SCfg, x?: number) {
  const R1 = c.R1 * 1000; // kΩ → Ω
  if (c.kind === "ldr") {
    const Rs = ldrR(x ?? c.light);
    return (E * Rs) / (R1 + Rs);
  }
  const Rs = ntcR(x ?? c.temp);
  return (E * R1) / (R1 + Rs);
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: SCfg) {
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const narrow = W < 640;
  const U = input(c),
    on = U > U0;
  // schematic: battery, R1 on top, sensor below, control box reading the voltage
  const x0 = 50,
    x1 = narrow ? W - 140 : W * 0.4,
    y0 = 40,
    y1 = narrow ? H * 0.46 : H - 50,
    mid = (y0 + y1) / 2;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  seg(x0, y0, x1, y0);
  seg(x0, y1, x1, y1);
  seg(x0, y0, x0, mid - 10);
  seg(x0, mid + 10, x0, y1);
  seg(x0 - 14, mid - 10, x0 + 14, mid - 10);
  ctx.lineWidth = 5;
  seg(x0 - 7, mid + 10, x0 + 7, mid + 10);
  ctx.lineWidth = 2;
  txt(`${E} V`, x0 + 18, mid, C.ink, "left", "12px " + FF);
  // txt() leaves a halo stroke style behind: restore the wire style
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  const rx = x1;
  const r1y = y0 + (y1 - y0) * 0.3,
    rsy = y0 + (y1 - y0) * 0.72;
  seg(rx, y0, rx, r1y - 22);
  seg(rx, r1y + 22, rx, rsy - 22);
  seg(rx, rsy + 22, rx, y1);
  ctx.strokeRect(rx - 8, r1y - 22, 16, 44);
  ctx.strokeRect(rx - 8, rsy - 22, 16, 44);
  ctx.lineWidth = 2;
  txt(`R₁ = ${c.R1} kΩ`, rx - 14, r1y, C.ink, "right", "600 12px " + FF);
  txt(c.kind === "ldr" ? "光敏电阻" : "热敏电阻", rx - 14, rsy, C.ink, "right", "600 12px " + FF);
  if (c.kind === "ldr") {
    ctx.strokeStyle = "#e0a200";
    ctx.lineWidth = 2;
    for (const d of [-10, 6]) seg(rx - 40, rsy - 40 + d, rx - 14, rsy - 14 + d);
  } else {
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 1.5;
    seg(rx - 14, rsy + 22, rx + 14, rsy - 22);
  }
  // control box across the monitored component
  const cy = c.kind === "ldr" ? rsy : r1y;
  ctx.strokeStyle = C.blue;
  ctx.lineWidth = 1.5;
  seg(rx, cy - 30, rx + 34, cy - 30);
  seg(rx, cy + 30, rx + 34, cy + 30);
  ctx.fillStyle = C.panel;
  ctx.fillRect(rx + 34, cy - 40, 64, 80);
  ctx.strokeRect(rx + 34, cy - 40, 64, 80);
  txt("控制电路", rx + 66, cy - 22, C.blue, "center", "600 11px " + FF);
  txt(`${U.toFixed(2)} V`, rx + 66, cy, C.blue, "center", "700 13px " + FF);
  txt(`> ${U0} V 动作`, rx + 66, cy + 20, C.mute, "center", "11px " + FF);
  // output device
  const ox = rx + 66,
    oy = narrow ? (c.kind === "ldr" ? cy - 78 : cy + 70) : cy + 80;
  if (c.kind === "ldr") {
    if (on) {
      const g = ctx.createRadialGradient(ox, oy, 2, ox, oy, 40);
      g.addColorStop(0, "rgba(255,200,60,0.9)");
      g.addColorStop(1, "rgba(255,200,60,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ox, oy, 40, 0, 7);
      ctx.fill();
    }
    ctx.strokeStyle = C.ink;
    ctx.beginPath();
    ctx.arc(ox, oy, 12, 0, 7);
    ctx.stroke();
    txt(on ? "路灯亮" : "路灯灭", ox, oy + 26, on ? C.red : C.mute, "center", "600 12px " + FF);
  } else {
    txt(on ? "🔔 报警！" : "安静", ox, oy, on ? C.red : C.mute, "center", "700 14px " + FF);
  }
  // graph of the control voltage against the environment
  const box = narrow ? { x: 50, y: H * 0.56, w: W - 70, h: H * 0.36 } : { x: W * 0.62, y: 30, w: W * 0.35, h: H - 70 };
  const isL = c.kind === "ldr";
  const g = graph(ctx, C, box, isL ? [0, 100] : [0, 100], [0, E], { xl: isL ? "光照 / %" : "温度 / °C", yl: "U / V", xs: 25, ys: 1, title: "控制电压随环境变化" });
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = C.mute;
  seg(box.x, g.Y(U0), box.x + box.w, g.Y(U0));
  ctx.setLineDash([]);
  ctx.strokeStyle = C.blue;
  ctx.lineWidth = 2.5;
  curve(ctx, box, g.X, g.Y, (x) => input(c, isL ? x / 100 : x), 0, 100, 200);
  const xv = isL ? c.light * 100 : c.temp;
  ctx.fillStyle = on ? C.red : C.blue;
  ctx.beginPath();
  ctx.arc(g.X(xv), g.Y(U), 6, 0, 7);
  ctx.fill();
}

export type SensorHandle = { go: (o: Partial<SCfg>) => void };

export function SensorSim({ ref }: { ref?: React.Ref<SensorHandle> }) {
  const [c, setC] = React.useState<SCfg>({ kind: "ldr", light: 0.6, temp: 25, R1: 10 });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, c), [c]);
  React.useImperativeHandle(ref, () => ({
    go(o) {
      setC((p) => ({ ...p, ...o }));
      bringIntoView(rootRef.current);
    },
  }));
  const set = (p: Partial<SCfg>) => setC({ ...c, ...p });
  const Rs = c.kind === "ldr" ? ldrR(c.light) : ntcR(c.temp);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(380px,40vw,460px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="用光敏电阻或热敏电阻做的自动控制电路" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">控制电路的输入超过 3 V 就动作（接通路灯或报警器）。改变 R₁ 可以调节“多暗才开灯”“多热才报警”。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="装置" value={c.kind} onChange={(kind) => set({ kind })} options={[{ value: "ldr", label: "光控路灯（光敏电阻）" }, { value: "ntc", label: "温度报警器（热敏电阻）" }]} />
        {c.kind === "ldr" ? (
          <LabeledSlider label="光照强度" ariaLabel="light" value={c.light} display={`${Math.round(c.light * 100)}%`} min={0} max={1} step={0.01} onChange={(light) => set({ light })} />
        ) : (
          <LabeledSlider label="温度" ariaLabel="temp" value={c.temp} display={`${c.temp} °C`} min={0} max={100} step={1} onChange={(temp) => set({ temp })} />
        )}
        <LabeledSlider label="可调电阻 R₁" ariaLabel="R1" value={c.R1} display={`${c.R1} kΩ`} min={1} max={30} step={1} onChange={(R1) => set({ R1 })} />
        <Readout
          cols={2}
          cells={[
            { label: c.kind === "ldr" ? "光敏电阻阻值" : "热敏电阻阻值", value: `${(Rs / 1000).toFixed(1)} kΩ`, tone: "blue" },
            { label: "控制电压", value: `${input(c).toFixed(2)} V`, tone: "red" },
          ]}
        />
      </div>
    </div>
  );
}
