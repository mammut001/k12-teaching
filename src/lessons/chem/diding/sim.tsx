"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, drawPlot, sig, useTicker } from "../_kit";

export type Acid = "hcl" | "hac";
type Ind = "phph" | "mo";
const KA = 1.75e-5,
  KW = 1e-14,
  CA = 0.1,
  VA = 20,
  CB = 0.1;

/** pH after adding vb mL of 0.1 mol/L NaOH to 20 mL of 0.1 mol/L acid: solve the charge balance exactly. */
export function pH(acid: Acid, vb: number) {
  const vt = VA + vb;
  const cA = (CA * VA) / vt,
    cNa = (CB * vb) / vt;
  const f = (p: number) => {
    const h = 10 ** -p;
    const a = acid === "hcl" ? cA : (cA * KA) / (KA + h);
    return h + cNa - a - KW / h;
  };
  let lo = 0,
    hi = 14;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (f(m) > 0) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}
const CURVE = { hcl: Array.from({ length: 401 }, (_, i) => [i * 0.1, pH("hcl", i * 0.1)] as [number, number]), hac: Array.from({ length: 401 }, (_, i) => [i * 0.1, pH("hac", i * 0.1)] as [number, number]) };

function indColor(ind: Ind, p: number): [number[], number, string] {
  if (ind === "phph") {
    const t = Math.min(1, Math.max(0, (p - 8.2) / 1.8));
    return [[230, 40, 150], t * 0.6, t < 0.05 ? "无色" : t < 0.95 ? "浅红" : "红色"];
  }
  const t = Math.min(1, Math.max(0, (p - 3.1) / 1.3));
  const c = [Math.round(220 + (240 - 220) * t), Math.round(40 + (190 - 40) * t), 30];
  return [c, 0.45, t < 0.05 ? "红色" : t < 0.95 ? "橙色" : "黄色"];
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, acid: Acid, ind: Ind, vb: number) {
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const stack = W < 640;
  const aw = stack ? W : W * 0.34;
  const ah = stack ? H * 0.45 : H;
  const p = pH(acid, vb);
  // burette
  const ux = aw / 2;
  const bt = 14,
    bb = ah * 0.5;
  ctx.fillStyle = C.panel;
  ctx.fillRect(ux - 8, bt, 16, bb - bt);
  ctx.fillStyle = alpha(C.blue, 0.15);
  ctx.fillRect(ux - 8, bt + ((bb - bt) * vb) / 50, 16, (bb - bt) * (1 - vb / 50));
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.3;
  ctx.strokeRect(ux - 8, bt, 16, bb - bt);
  for (let k = 0; k <= 5; k++) seg(ux + 8, bt + ((bb - bt) * k) / 5, ux + 14, bt + ((bb - bt) * k) / 5);
  txt("NaOH", ux + 16, bt + 10, C.ink, "left", "600 12px " + FF);
  seg(ux, bb, ux, bb + 16);
  // conical flask
  const fy = bb + 30,
    fb = ah - 22,
    fw = Math.min(150, aw * 0.7);
  const [rgb, a] = indColor(ind, p);
  ctx.beginPath();
  ctx.moveTo(ux - 10, fy);
  ctx.lineTo(ux - 10, fy + 18);
  ctx.lineTo(ux - fw / 2, fb);
  ctx.lineTo(ux + fw / 2, fb);
  ctx.lineTo(ux + 10, fy + 18);
  ctx.lineTo(ux + 10, fy);
  ctx.save();
  ctx.clip();
  const ly = fb - (fb - fy - 18) * (0.45 + 0.35 * (vb / 40));
  ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${Math.max(0.08, a)})`;
  ctx.fillRect(0, ly, aw, fb - ly);
  ctx.restore();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  txt(acid === "hcl" ? "盐酸 20 mL" : "醋酸 20 mL", ux, fb + 12, C.mute, "center");

  // pH curve
  const box = stack ? { L: 40, T: ah + 30, W: W - 56, H: H - ah - 58 } : { L: aw + 36, T: 28, W: W - aw - 52, H: H - 62 };
  const { X, Y } = drawPlot(ctx, C, box, { x0: 0, x1: 40, y0: 0, y1: 14, xlab: "V(NaOH) / mL", ylab: "pH", xstep: 10, ystep: 2 }, [
    { pts: CURVE[acid], col: alpha(C.ink, 0.22), w: 2 },
    { pts: CURVE[acid].filter((q) => q[0] <= vb + 1e-9), col: C.red, w: 2.6 },
  ]);
  // indicator range band
  const [r0, r1] = ind === "phph" ? [8.2, 10] : [3.1, 4.4];
  ctx.fillStyle = alpha(ind === "phph" ? "#e62896" : "#f0a01e", 0.14);
  ctx.fillRect(box.L, Y(r1), box.W, Y(r0) - Y(r1));
  txt(`${ind === "phph" ? "酚酞" : "甲基橙"}变色范围 ${r0}–${r1}`, box.L + box.W - 4, Y(r1) - 8, C.mute, "right", "11px " + FF);
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  seg(X(20), box.T, X(20), box.T + box.H);
  ctx.setLineDash([]);
  txt(`恰好中和 pH = ${sig(pH(acid, 20), 3)}`, X(20) + 4, box.T + 10, C.mute);
  if (acid === "hac") txt("半中和点 pH = pKa ≈ 4.76", X(10) + 4, Y(4.76) + 16, C.blue, "left", "11px " + FF);
  ctx.beginPath();
  ctx.arc(X(vb), Y(p), 5, 0, 7);
  ctx.fillStyle = C.red;
  ctx.fill();
}

export type DidingHandle = { demo: (acid: Acid, ind: Ind, to: number) => void };

export function DidingSim({ ref }: { ref?: React.Ref<DidingHandle> }) {
  const [acid, setAcid] = React.useState<Acid>("hcl");
  const [ind, setInd] = React.useState<Ind>("phph");
  const [vb, setVb] = React.useState(0);
  const [run, setRun] = React.useState(false);
  const [to, setTo] = React.useState(40);
  const rootRef = React.useRef<HTMLDivElement>(null);
  useTicker(run, (dt) => {
    // slow down near the equivalence point, like a careful titration
    const rate = Math.abs(vb - 20) < 2 ? 0.8 : 4;
    const n = Math.min(to, vb + dt * rate);
    setVb(n);
    if (n >= to) setRun(false);
  });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, acid, ind, vb), [acid, ind, vb]);
  React.useImperativeHandle(ref, () => ({
    demo(a, i, t) {
      setAcid(a);
      setInd(i);
      setVb(0);
      setTo(t);
      setRun(true);
      bringIntoView(rootRef.current);
    },
  }));
  const p = pH(acid, vb);
  const solute =
    vb < 19.95 ? (acid === "hcl" ? (vb > 0 ? "HCl、NaCl" : "HCl") : vb > 0 ? "CH₃COOH、CH₃COONa" : "CH₃COOH") : vb < 20.05 ? (acid === "hcl" ? "NaCl" : "CH₃COONa") : acid === "hcl" ? "NaCl、NaOH" : "CH₃COONa、NaOH";
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[600px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(380px,38vw,450px)]">
          <canvas ref={canvasRef} role="img" aria-label="酸碱中和滴定：滴定管、锥形瓶和 pH 随加入 NaOH 体积变化的曲线" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">25 ℃，酸和 NaOH 的浓度都是 0.1 mol·L⁻¹，Ka(CH₃COOH) = 1.75×10⁻⁵。pH 由电荷守恒精确解出。接近终点时自动放慢滴加。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg label="锥形瓶中的酸" value={acid} onChange={(a) => (setAcid(a), setVb(0), setRun(false))} options={[{ value: "hcl", label: "盐酸（强酸）" }, { value: "hac", label: "醋酸（弱酸）" }]} />
        <Seg label="指示剂" value={ind} onChange={setInd} options={[{ value: "phph", label: "酚酞" }, { value: "mo", label: "甲基橙" }]} />
        <div className="flex gap-2">
          <Button
            variant="fire"
            size="lg"
            className="flex-[2]"
            onClick={() => {
              if (run) return setRun(false);
              if (vb >= 39.9) setVb(0);
              setTo(40);
              setRun(true);
            }}
          >
            {run ? "暂停" : vb >= 39.9 ? "重新滴定" : "开始滴定"}
          </Button>
          <Button variant="outline" size="lg" className="flex-1" onClick={() => (setRun(false), setVb(0))}>
            重置
          </Button>
        </div>
        <LabeledSlider label="加入 NaOH" ariaLabel="加入 NaOH 的体积" value={vb} display={`${vb.toFixed(2)} mL`} min={0} max={40} step={0.05} onChange={(x) => (setRun(false), setVb(x))} />
        <Readout
          cols={2}
          cells={[
            { label: "pH", value: p.toFixed(2), tone: "red" },
            { label: "指示剂颜色", value: indColor(ind, p)[2] },
            { label: "溶质", value: solute },
            { label: "c(H⁺) / mol·L⁻¹", value: (10 ** -p).toExponential(1).replace("e-", "×10⁻").replace(/⁻(\d+)/, (_, d) => "⁻" + d.replace(/\d/g, (x: string) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+x])), tone: "blue" },
          ]}
        />
        <p className="text-sm leading-relaxed">
          {Math.abs(vb - 20) < 0.6
            ? `突跃范围：在 19.98 → 20.02 mL 之间，pH 从 ${pH(acid, 19.98).toFixed(1)} 跳到 ${pH(acid, 20.02).toFixed(1)}，一滴就能让指示剂变色。`
            : vb < 20
              ? "酸过量，溶液显酸性。曲线开始比较平缓。"
              : "NaOH 过量，溶液显碱性。"}
        </p>
      </div>
    </div>
  );
}
