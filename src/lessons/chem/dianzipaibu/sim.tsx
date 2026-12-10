"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, useTicker } from "../_kit";
import { ELS } from "../zhouqibiao/sim";

type Sub = { n: number; l: "s" | "p" | "d"; cap: number };
const ORDER: Sub[] = [
  { n: 1, l: "s", cap: 2 },
  { n: 2, l: "s", cap: 2 },
  { n: 2, l: "p", cap: 6 },
  { n: 3, l: "s", cap: 2 },
  { n: 3, l: "p", cap: 6 },
  { n: 4, l: "s", cap: 2 },
  { n: 3, l: "d", cap: 10 },
  { n: 4, l: "p", cap: 6 },
];
const key = (s: Sub) => `${s.n}${s.l}`;
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (k: number) => String(k).replace(/\d/g, (d) => SUP[+d]);

/** Electrons in each subshell, filled by the Aufbau order with the Cr and Cu exceptions. */
export function fill(z: number): Record<string, number> {
  const out: Record<string, number> = {};
  let left = z;
  for (const s of ORDER) {
    const k = Math.min(s.cap, left);
    if (k > 0) out[key(s)] = k;
    left -= k;
  }
  if (z === 24 || z === 29) {
    out["4s"] = 1;
    out["3d"] = z === 24 ? 5 : 10;
  }
  return out;
}
/** Boxes for one subshell: Hund first (all up), then pair. Each entry 0, 1 (↑) or 2 (↑↓). */
const boxes = (cap: number, e: number) => {
  const m = cap / 2;
  return Array.from({ length: m }, (_, i) => (e > i ? 1 : 0) + (e > m + i ? 1 : 0));
};
export function info(z: number) {
  const f = fill(z);
  const subs = ORDER.filter((s) => f[key(s)]);
  const byShell = [...subs].sort((a, b) => a.n - b.n || "spd".indexOf(a.l) - "spd".indexOf(b.l));
  const conf = byShell.map((s) => `${key(s)}${sup(f[key(s)])}`).join("");
  const el = ELS[z - 1];
  const nMax = Math.max(...subs.map((s) => s.n));
  const dBlock = f["3d"] && z <= 30;
  const val = dBlock ? `3d${sup(f["3d"])}4s${sup(f["4s"])}` : byShell.filter((s) => s.n === nMax).map((s) => `${key(s)}${sup(f[key(s)])}`).join("");
  const valN = dBlock ? f["3d"] + f["4s"] : byShell.filter((s) => s.n === nMax).reduce((a, s) => a + f[key(s)], 0);
  let unpaired = 0,
    occupied = 0;
  for (const s of subs) for (const b of boxes(s.cap, f[key(s)])) {
    if (b === 1) unpaired++;
    if (b > 0) occupied++;
  }
  const region = el.col <= 2 ? "s 区" : el.col >= 13 ? "p 区" : el.col <= 10 ? "d 区" : "ds 区";
  const core = z > 18 ? "[Ar]" : z > 10 ? "[Ne]" : z > 2 ? "[He]" : "";
  const coreN = z > 18 ? 18 : z > 10 ? 10 : z > 2 ? 2 : 0;
  const short = core + byShell.filter((s) => !(coreN >= 18 && s.n <= 3 && s.l !== "d") && !(coreN === 10 && s.n <= 2) && !(coreN === 2 && s.n === 1)).map((s) => `${key(s)}${sup(f[key(s)])}`).join("");
  return { f, subs, conf, short, val, valN, unpaired, occupied, region, el };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, z: number, shown: number) {
  const { txt, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const f = fill(z);
  // energy positions (schematic, keeps 4s below 3d)
  const LEV: Record<string, number> = { "1s": 0, "2s": 1.6, "2p": 2.5, "3s": 3.9, "3p": 4.7, "4s": 5.9, "3d": 6.6, "4p": 7.5 };
  const bw = Math.min(30, (W - 140) / 12),
    T = 24,
    B = 30;
  const Y = (e: number) => H - B - (e / 8) * (H - T - B);
  txt("能量", 14, T - 6, C.mute, "left", "12px " + FF);
  arrow(20, H - B, 20, T + 4, C.mute, 1.2);
  // when animating, count electrons up to `shown` in Aufbau order
  let budget = shown;
  ORDER.forEach((s) => {
    const k = key(s);
    const e = Math.min(f[k] ?? 0, budget);
    budget -= f[k] ?? 0;
    const y = Y(LEV[k]);
    const xs = 70 + (s.l === "s" ? 0 : s.l === "p" ? bw * 1.6 : bw * 5.4);
    txt(k, xs - 10, y, f[k] ? C.ink : C.mute, "right", "600 14px " + FF);
    boxes(s.cap, Math.max(0, e)).forEach((b, i) => {
      const x = xs + i * bw;
      ctx.fillStyle = b ? alpha(C.blue, 0.08) : C.bg;
      ctx.fillRect(x, y - bw / 2, bw, bw);
      ctx.strokeStyle = f[k] ? C.ink : C.line;
      ctx.lineWidth = 1.3;
      ctx.strokeRect(x, y - bw / 2, bw, bw);
      if (b >= 1) arrow(x + bw * 0.33, y + bw * 0.34, x + bw * 0.33, y - bw * 0.34, C.red, 1.8);
      if (b === 2) arrow(x + bw * 0.67, y - bw * 0.34, x + bw * 0.67, y + bw * 0.34, C.blue, 1.8);
    });
  });
  if (z === 24 || z === 29) txt(z === 24 ? "Cr：3d⁵4s¹ 半充满更稳定" : "Cu：3d¹⁰4s¹ 全充满更稳定", W - 12, T + 4, C.red, "right", "600 13px " + FF);
}

export type DzpbHandle = { show: (z: number) => void };

export function DzpbSim({ ref }: { ref?: React.Ref<DzpbHandle> }) {
  const [z, setZ] = React.useState(7);
  const [shown, setShown] = React.useState(7);
  const [run, setRun] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  useTicker(run, (dt) => {
    const n = Math.min(z, shown + dt * 4);
    setShown(n);
    if (n >= z) setRun(false);
  });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, z, Math.floor(shown + 1e-9)), [z, shown]);
  React.useImperativeHandle(ref, () => ({
    show(x) {
      setZ(x);
      setShown(0);
      setRun(true);
      bringIntoView(rootRef.current);
    },
  }));
  const I = info(z);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(360px,36vw,440px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`${I.el.name}原子的轨道表示式`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">每个方框是一个原子轨道，箭头是电子，方向表示自旋。能级高低为示意：4s 比 3d 先填入（能级交错）。</p>
      </div>
      <div className="grid content-start gap-3">
        <LabeledSlider
          label="原子序数 Z"
          ariaLabel="原子序数"
          value={z}
          display={`${z}  ${I.el.sym} ${I.el.name}`}
          min={1}
          max={36}
          step={1}
          onChange={(x) => {
            setZ(x);
            setShown(x);
            setRun(false);
          }}
        />
        <div className="flex gap-2">
          <Button
            variant="fire"
            size="lg"
            className="flex-[2]"
            onClick={() => {
              setShown(0);
              setRun(true);
            }}
          >
            逐个填入电子
          </Button>
          <Button variant="outline" size="lg" className="flex-1" onClick={() => (setRun(false), setShown(z))}>
            直接看结果
          </Button>
        </div>
        <div className="rounded-lg bg-panel p-3">
          <p className="text-sm text-muted-foreground">电子排布式</p>
          <p className="text-lg font-semibold break-all">{I.conf}</p>
          <p className="mt-1 text-sm text-muted-foreground">简化：{I.short}</p>
        </div>
        <Readout
          cells={[
            { label: "价电子排布", value: I.val, tone: "red" },
            { label: "价电子数", value: String(I.valN) },
            { label: "所在区", value: I.region },
            { label: "未成对电子", value: String(I.unpaired), tone: "blue" },
            { label: "占据轨道数", value: String(I.occupied) },
            { label: "周期 / 列", value: `${I.el.period} / ${I.el.col}` },
          ]}
        />
      </div>
    </div>
  );
}
