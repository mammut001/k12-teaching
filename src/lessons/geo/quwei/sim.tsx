"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha } from "../_kit";

/* ---------------- least transport cost (Weber) ---------------- */

/** Raw material, fuel and market at the corners of a triangle (km). */
export const SITES = { R: [0, 0], F: [300, 0], M: [130, 260] } as const;
export function cost(x: number, y: number, wr: number, wf: number) {
  const d = (p: readonly number[]) => Math.hypot(x - p[0], y - p[1]);
  return wr * d(SITES.R) + wf * d(SITES.F) + 1 * d(SITES.M);
}
/** Weiszfeld iteration for the point of least transport cost. */
export function optimum(wr: number, wf: number) {
  const pts = [
    { p: SITES.R, w: wr },
    { p: SITES.F, w: wf },
    { p: SITES.M, w: 1 },
  ];
  // a corner wins outright when its weight is at least the sum of the other two
  for (const a of pts) {
    const others = pts.filter((b) => b !== a).reduce((s, b) => s + b.w, 0);
    if (a.w >= others) return { x: a.p[0], y: a.p[1] };
  }
  let x = 140,
    y = 90;
  for (let it = 0; it < 300; it++) {
    let nx = 0,
      ny = 0,
      den = 0;
    for (const { p, w } of pts) {
      const d = Math.max(1e-6, Math.hypot(x - p[0], y - p[1]));
      nx += (w * p[0]) / d;
      ny += (w * p[1]) / d;
      den += w / d;
    }
    x = nx / den;
    y = ny / den;
  }
  return { x, y };
}
export function orientation(wr: number, wf: number) {
  const o = optimum(wr, wf);
  const near = (p: readonly number[]) => Math.hypot(o.x - p[0], o.y - p[1]) < 25;
  if (near(SITES.R)) return "原料导向型";
  if (near(SITES.F)) return "动力（燃料）导向型";
  if (near(SITES.M)) return "市场导向型";
  return "运费最低点在三地之间";
}

/* ---------------- location-factor radar ---------------- */

export const FACTORS = ["自然条件", "原料", "能源", "劳动力", "市场", "交通", "科技", "政策"];
export type CaseKey = "cotton" | "flower" | "sugar" | "cloth" | "chip" | "alu";
export const CASES: Record<CaseKey, { name: string; s: number[]; lead: string; text: string }> = {
  cotton: { name: "新疆长绒棉", s: [5, 0, 1, 2, 2, 2, 4, 3], lead: "自然条件", text: "光照充足、热量较丰富、昼夜温差大，有利于棉纤维生长；灌溉和机械化采收等技术也很重要。" },
  flower: { name: "云南鲜切花", s: [5, 0, 1, 3, 4, 5, 3, 2], lead: "自然条件、交通", text: "低纬高原，四季如春，适合花卉生长；鲜花易损耗，要靠航空和冷链运输快速送到全国乃至国外市场。" },
  sugar: { name: "甘蔗制糖", s: [2, 5, 1, 2, 1, 2, 1, 1], lead: "原料", text: "约 8～10 吨甘蔗才能制成 1 吨糖，甘蔗又不耐储存，糖厂建在甘蔗产区能大大节省运费。" },
  cloth: { name: "服装加工", s: [0, 2, 1, 5, 3, 3, 1, 2], lead: "劳动力", text: "生产环节需要大量工人，劳动力成本在总成本中占比高，常向劳动力丰富、廉价的地区转移。" },
  chip: { name: "集成电路", s: [0, 1, 2, 3, 3, 4, 5, 4], lead: "科技", text: "研发投入大、技术更新快，需要高素质人才和科研机构，常布局在大学和科研院所集中的地区。" },
  alu: { name: "电解铝", s: [0, 3, 5, 1, 1, 2, 2, 2], lead: "能源", text: "电解铝耗电量极大，电费是主要成本，常布局在水电、火电丰富、电价低的地区。" },
};

type Mode = "weber" | "radar";
export type QwCfg = { mode: Mode; wr: number; wf: number; cs: CaseKey };
export const START: QwCfg = { mode: "weber", wr: 1.5, wf: 1, cs: "flower" };

function drawWeber(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: QwCfg) {
  const { txt, dot } = makePen(ctx, C);
  const sc = Math.min((W - 60) / 380, (H - 80) / 320);
  const ox = (W - 300 * sc) / 2,
    oy = H - 50;
  const X = (x: number) => ox + x * sc,
    Y = (y: number) => oy - y * sc;
  // cost field
  let mn = Infinity,
    mx = -Infinity;
  const N = 70;
  const vals: number[][] = [];
  for (let j = 0; j <= N; j++) {
    vals.push([]);
    for (let i = 0; i <= N; i++) {
      const x = -40 + (380 * i) / N,
        y = -30 + (330 * j) / N;
      const v = cost(x, y, c.wr, c.wf);
      vals[j].push(v);
      mn = Math.min(mn, v);
      mx = Math.max(mx, v);
    }
  }
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const t = (vals[j][i] - mn) / (mx - mn);
      ctx.fillStyle = `rgba(${Math.round(60 + 190 * t)},${Math.round(150 + 60 * (1 - t))},${Math.round(200 - 120 * t)},0.35)`;
      const x0 = X(-40 + (380 * i) / N),
        y0 = Y(-30 + (330 * (j + 1)) / N);
      ctx.fillRect(x0, y0, (380 / N) * sc + 0.6, (330 / N) * sc + 0.6);
    }
  // contours of equal cost
  ctx.strokeStyle = alpha(C.ink, 0.35);
  ctx.lineWidth = 1;
  for (let k = 1; k <= 8; k++) {
    const L = mn + ((mx - mn) * k) / 12;
    ctx.beginPath();
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const a = vals[j][i],
          b = vals[j][i + 1],
          d = vals[j + 1][i];
        const px = (ii: number) => X(-40 + (380 * ii) / N),
          py = (jj: number) => Y(-30 + (330 * jj) / N);
        if (a < L !== b < L) {
          const t = (L - a) / (b - a);
          ctx.moveTo(px(i + t) - 0.8, py(j));
          ctx.lineTo(px(i + t) + 0.8, py(j));
        }
        if (a < L !== d < L) {
          const t = (L - a) / (d - a);
          ctx.moveTo(px(i), py(j + t) - 0.8);
          ctx.lineTo(px(i), py(j + t) + 0.8);
        }
      }
    ctx.stroke();
  }
  ctx.strokeStyle = alpha(C.ink, 0.5);
  ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(X(SITES.R[0]), Y(SITES.R[1]));
  ctx.lineTo(X(SITES.F[0]), Y(SITES.F[1]));
  ctx.lineTo(X(SITES.M[0]), Y(SITES.M[1]));
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);
  const site = (p: readonly number[], name: string, w: number, col: string) => {
    dot(X(p[0]), Y(p[1]), 6 + w * 3, col, "#ffffff");
    txt(`${name}（${fm(w)} t）`, X(p[0]), Y(p[1]) + 12 + w * 3, col, "center", "700 12px " + FF);
  };
  site(SITES.R, "原料地", c.wr, "#9a6b12");
  site(SITES.F, "燃料地", c.wf, "#555");
  site(SITES.M, "市场", 1, C.blue);
  const o = optimum(c.wr, c.wf);
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(X(o.x) - 9, Y(o.y) - 9);
  ctx.lineTo(X(o.x) + 9, Y(o.y) + 9);
  ctx.moveTo(X(o.x) + 9, Y(o.y) - 9);
  ctx.lineTo(X(o.x) - 9, Y(o.y) + 9);
  ctx.stroke();
  txt("运费最低点", X(o.x) + 12, Y(o.y) - 12, C.red, "left", "700 12px " + FF);
  txt("生产 1 t 产品的总运费（颜色越暖越贵，细线为等运费线）", 10, 16, C.ink, "left", "600 12px " + FF);
}

function drawRadar(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: QwCfg) {
  const { txt, seg } = makePen(ctx, C);
  const cs = CASES[c.cs];
  const cx = W / 2,
    cy = H / 2 + 8;
  const R = Math.min(W, H) * 0.34;
  const n = FACTORS.length;
  const P = (i: number, r: number) => [cx + r * Math.sin((2 * Math.PI * i) / n), cy - r * Math.cos((2 * Math.PI * i) / n)];
  for (let k = 1; k <= 5; k++) {
    ctx.strokeStyle = alpha(C.ink, 0.15);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const [x, y] = P(i % n, (R * k) / 5);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  for (let i = 0; i < n; i++) {
    const [x, y] = P(i, R);
    ctx.strokeStyle = alpha(C.ink, 0.2);
    seg(cx, cy, x, y);
    const [lx, ly] = P(i, R + 22);
    txt(FACTORS[i], lx, ly, C.ink, "center", "600 12px " + FF);
  }
  ctx.fillStyle = alpha(C.red, 0.25);
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  cs.s.forEach((v, i) => {
    const [x, y] = P(i, (R * v) / 5);
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  txt(`${cs.name}：各区位因素的重要程度（示意）`, 10, 16, C.ink, "left", "600 13px " + FF);
}

export type QwHandle = { go: (c: Partial<QwCfg>) => void };

export function QuweiSim({ ref }: { ref?: React.Ref<QwHandle> }) {
  const [c, setC] = React.useState<QwCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<QwCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.mode === "weber") drawWeber(ctx, W, H, C, c);
      else drawRadar(ctx, W, H, C, c);
    },
    [c],
  );
  const o = optimum(c.wr, c.wf);
  const cs = CASES[c.cs];
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[480px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(420px,44vw,520px)]">
          <canvas ref={canvasRef} role="img" aria-label={c.mode === "weber" ? "工业区位运费示意图" : "产业区位因素雷达图"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意：运费模型假设各地运价相同、直线运输；雷达图的分值只表示相对重要程度。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "weber", label: "工厂建在哪最省运费" }, { value: "radar", label: "主导区位因素" }]} />
        {c.mode === "weber" ? (
          <>
            <LabeledSlider label="每吨产品需要的原料" ariaLabel="原料重量" value={c.wr} display={`${c.wr} t`} min={0.2} max={6} step={0.1} onChange={(wr) => set({ wr })} />
            <LabeledSlider label="每吨产品需要的燃料" ariaLabel="燃料重量" value={c.wf} display={`${c.wf} t`} min={0} max={4} step={0.1} onChange={(wf) => set({ wf })} />
            <Readout
              cols={2}
              cells={[
                { label: "导向类型", value: orientation(c.wr, c.wf), tone: "red" },
                { label: "最低运费（相对）", value: fm(cost(o.x, o.y, c.wr, c.wf)), tone: "blue" },
              ]}
            />
            <p className="text-[14px] leading-relaxed">原料在生产中失重越多（如甘蔗制糖），工厂越应靠近原料地；产品比原料重或容易变质、不便运输（如啤酒、家具、印刷），工厂越应靠近市场。某一地点的“权重”不小于另外两地之和时，它就是运费最低点。</p>
          </>
        ) : (
          <>
            <Seg label="产业" value={c.cs} onChange={(cs) => set({ cs })} options={(Object.keys(CASES) as CaseKey[]).map((k) => ({ value: k, label: CASES[k].name }))} />
            <Readout cols={2} cells={[{ label: "主导区位因素", value: cs.lead, tone: "red" }]} />
            <p className="text-[14px] leading-relaxed">{cs.text}</p>
          </>
        )}
      </div>
    </div>
  );
}
