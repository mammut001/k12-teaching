"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, tone, useTicker } from "../_kit";

export type Model = "semi" | "cons" | "disp";
export const MODEL_NAME: Record<Model, string> = { semi: "半保留复制", cons: "全保留复制", disp: "分散复制" };

/** Molecules after g generations in ¹⁴N medium, each as [top strand, bottom strand] heavy fractions (1 = all ¹⁵N). */
export function molecules(model: Model, g: number): [number, number][] {
  const n = 2 ** g;
  if (g === 0) return [[1, 1]];
  if (model === "semi") return Array.from({ length: n }, (_, i) => (i === 0 ? [1, 0] : i === 1 ? [0, 1] : [0, 0]));
  if (model === "cons") return Array.from({ length: n }, (_, i) => (i === 0 ? [1, 1] : [0, 0]));
  const f = 1 / n;
  return Array.from({ length: n }, () => [f, f]);
}
/** Band position (0 = light, 1 = heavy) → share of molecules. */
export function bands(model: Model, g: number) {
  const m = new Map<number, number>();
  const all = molecules(model, g);
  for (const [a, b] of all) {
    const k = Math.round(((a + b) / 2) * 1000) / 1000;
    m.set(k, (m.get(k) ?? 0) + 1 / all.length);
  }
  return [...m.entries()].sort((x, y) => x[0] - y[0]);
}

const GEN = ["亲代", "第一代", "第二代", "第三代", "第四代"];

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, model: Model, g: number, spin: number) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const heavy = tone(C, "#1d4f9c", "#5b8fe0");
  const light = tone(C, "#a9cdf3", "#2c4a6e");
  const wide = W >= 640;
  const tubeW = wide ? 250 : 150;
  const mol = { x: 12, y: 50, w: W - tubeW - 28, h: H - 70 };
  txt(`${GEN[g]}：${2 ** g} 个 DNA 分子（${MODEL_NAME[model]}）`, 12, 16, C.ink, "left", "700 14px " + FF);
  txt(g === 0 ? "两条链都含 ¹⁵N，转入 ¹⁴N 培养基" : `在 ¹⁴N 培养基中繁殖了 ${g} 代`, 12, 34, C.mute, "left", "12px " + FF);

  // ---- molecules ----
  const ms = molecules(model, g);
  const cols = Math.max(1, Math.min(ms.length, Math.floor(mol.w / 84)));
  const rows = Math.ceil(ms.length / cols);
  const cw = mol.w / cols;
  const rh = Math.min(64, mol.h / Math.max(rows, 1));
  const segW = Math.min(cw - 18, 120);
  const N = 8;
  ms.forEach(([a, b], i) => {
    const c = i % cols,
      r = Math.floor(i / cols);
    const x0 = mol.x + c * cw + (cw - segW) / 2,
      y0 = mol.y + r * rh + rh / 2;
    const strand = (y: number, f: number, seed: number) => {
      ctx.lineCap = "butt";
      ctx.lineWidth = 6;
      for (let k = 0; k < N; k++) {
        // dispersive model: the ¹⁵N pieces are scattered along the strand
        let h: number;
        if (f === 0 || f === 1) h = f;
        else {
          const nh = f * N; // heavy segments, may be fractional
          const order = (k * 5 + seed * 3) % N;
          h = order < Math.floor(nh) ? 1 : order === Math.floor(nh) ? nh - Math.floor(nh) : 0;
        }
        ctx.strokeStyle = h >= 0.5 ? heavy : light;
        ctx.beginPath();
        ctx.moveTo(x0 + (k * segW) / N, y);
        ctx.lineTo(x0 + ((k + 1) * segW) / N - 0.5, y);
        ctx.stroke();
      }
    };
    // base-pair rungs
    ctx.strokeStyle = alpha(C.mute, 0.5);
    ctx.lineWidth = 1;
    for (let k = 0; k <= 10; k++) {
      const x = x0 + (k / 10) * segW;
      ctx.beginPath();
      ctx.moveTo(x, y0 - 6);
      ctx.lineTo(x, y0 + 6);
      ctx.stroke();
    }
    strand(y0 - 8, a, i);
    strand(y0 + 8, b, i + 3);
  });
  if (rows * rh < mol.h - 40) {
    const ly = mol.y + rows * rh + 24;
    ctx.lineWidth = 6;
    ctx.strokeStyle = heavy;
    ctx.beginPath();
    ctx.moveTo(mol.x + 4, ly);
    ctx.lineTo(mol.x + 30, ly);
    ctx.stroke();
    txt("含 ¹⁵N 的链", mol.x + 36, ly, C.ink, "left", "12px " + FF);
    ctx.strokeStyle = light;
    ctx.beginPath();
    ctx.moveTo(mol.x + 130, ly);
    ctx.lineTo(mol.x + 156, ly);
    ctx.stroke();
    txt("含 ¹⁴N 的链", mol.x + 162, ly, C.ink, "left", "12px " + FF);
  }

  // ---- centrifuge tube ----
  const tx = W - tubeW - 8 + (wide ? 30 : 10),
    tw = wide ? 60 : 50;
  const ty = 50,
    th = H - 80;
  const grad = ctx.createLinearGradient(0, ty, 0, ty + th);
  grad.addColorStop(0, alpha(C.mute, 0.04));
  grad.addColorStop(1, alpha(C.mute, 0.22));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(tx, ty + th - tw / 2);
  ctx.arc(tx + tw / 2, ty + th - tw / 2, tw / 2, Math.PI, 0, true);
  ctx.lineTo(tx + tw, ty);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  txt("密度梯度离心", tx + tw / 2, ty - 10, C.mute, "center", "11px " + FF);
  const posY = (f: number) => ty + th * (0.36 + 0.3 * f); // light high, heavy low
  const REF: [number, string][] = [
    [0, "轻带"],
    [0.5, "中带"],
    [1, "重带"],
  ];
  for (const [f, nm] of REF) {
    ctx.strokeStyle = alpha(C.mute, 0.5);
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tx + tw + 2, posY(f));
    ctx.lineTo(tx + tw + 10, posY(f));
    ctx.stroke();
    ctx.setLineDash([]);
    txt(nm, tx + tw + 13, posY(f) - (wide ? 7 : 0), C.mute, "left", "12px " + FF);
    if (wide) txt(f === 0 ? "¹⁴N/¹⁴N" : f === 0.5 ? "¹⁵N/¹⁴N" : "¹⁵N/¹⁵N", tx + tw + 13, posY(f) + 8, C.mute, "left", "11px " + FF);
  }
  const bs = bands(model, g);
  ctx.save();
  ctx.beginPath();
  ctx.rect(tx + 1, ty, tw - 2, th);
  ctx.clip();
  for (const [f, share] of bs) {
    const y = posY(f) * spin + (ty + th * 0.5) * (1 - spin);
    const sig = 3 + (1 - spin) * th * 0.25;
    const peak = (0.35 + 0.65 * share) * (0.4 + 0.6 * spin);
    const gr = ctx.createLinearGradient(0, y - 3 * sig, 0, y + 3 * sig);
    for (let k = 0; k <= 12; k++) {
      const z = (k / 12) * 6 - 3;
      gr.addColorStop(k / 12, alpha(heavy, peak * Math.exp(-z * z * 1.2)));
    }
    ctx.fillStyle = gr;
    ctx.fillRect(tx, y - 3 * sig, tw, 6 * sig);
  }
  ctx.restore();
  if (spin >= 1)
    bs.forEach(([f, share]) => {
      const lbl = share === 1 ? "全部" : `${Math.round(share * 1000) / 10}%`;
      txt(lbl, tx - 6, posY(f), C.ink, "right", "600 12px " + FF);
    });
  else txt("离心中…", tx + tw / 2, ty + th + 14, C.mute, "center", "12px " + FF);
}

export type FzHandle = { set: (s: { model?: Model; gen?: number }) => void };

export function FuzhiSim({ ref }: { ref?: React.Ref<FzHandle> }) {
  const [model, setModel] = React.useState<Model>("semi");
  const [gen, setGen] = React.useState(0);
  const [spin, setSpin] = React.useState(1);
  const rootRef = React.useRef<HTMLDivElement>(null);
  useTicker(spin < 1, (dt) => setSpin((s) => Math.min(1, s + dt / 1.1)));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, model, gen, spin), [model, gen, spin]);
  const go = (m: Model, g: number) => {
    setModel(m);
    setGen(g);
    setSpin(0);
  };
  React.useImperativeHandle(ref, () => ({
    set(s) {
      go(s.model ?? model, s.gen ?? gen);
      bringIntoView(rootRef.current);
    },
  }));
  const ms = molecules(model, gen);
  const with15 = ms.filter(([a, b]) => a > 0 || b > 0).length;
  const only14 = ms.length - with15;
  const strands15 = model === "disp" ? "—" : `${ms.flat().filter((x) => x === 1).length} / ${ms.length * 2}`;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[440px] overflow-hidden rounded-lg border bg-background lg:h-[420px]">
          <canvas ref={canvasRef} role="img" aria-label={`${MODEL_NAME[model]}，${GEN[gen]}，离心条带：${bands(model, gen).map(([f, s]) => `${f === 0 ? "轻带" : f === 0.5 ? "中带" : f === 1 ? "重带" : "介于轻带和中带之间"} ${Math.round(s * 100)}%`).join("，")}`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          1958 年梅塞尔森和斯塔尔的实验：大肠杆菌先在 ¹⁵NH₄Cl 培养基中繁殖多代，再转到 ¹⁴NH₄Cl 培养基中，每繁殖一代取样、提取 DNA 离心。含 ¹⁵N 越多，DNA 密度越大，条带越靠下。
        </p>
      </div>
      <div className="grid content-start gap-4">
        <Seg
          label="假设的复制方式"
          value={model}
          options={(["semi", "cons", "disp"] as Model[]).map((m) => ({ value: m, label: MODEL_NAME[m] }))}
          onChange={(m) => go(m, gen)}
        />
        <Seg label="在 ¹⁴N 培养基中繁殖" value={gen} options={GEN.map((nm, i) => ({ value: i, label: nm }))} onChange={(g) => go(model, g)} />
        <Readout
          cells={[
            { label: "DNA 分子", value: String(ms.length) },
            { label: "含 ¹⁵N 的", value: model === "disp" && gen > 0 ? `全部 ${ms.length}` : String(with15), tone: "blue" },
            { label: "只含 ¹⁴N 的", value: model === "disp" && gen > 0 ? "0" : String(only14) },
            { label: "¹⁵N 链 / 总链数", value: strands15 },
          ]}
          cols={2}
        />
        <p className="text-[13px] text-muted-foreground">实际实验结果与“半保留复制”的预测一致：第一代全部是中带，第二代中带、轻带各一半。</p>
      </div>
    </div>
  );
}
