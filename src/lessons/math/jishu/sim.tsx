"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha } from "../_kit";

export const C = (n: number, k: number): number => {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
};
export const A = (n: number, k: number) => {
  let r = 1;
  for (let i = 0; i < k; i++) r *= n - i;
  return r;
};
const L = "ABCDEFGH";

function list(n: number, k: number, ordered: boolean, cap = 60) {
  const out: string[] = [];
  const rec = (pre: string, used: Set<number>, start: number) => {
    if (out.length >= cap) return;
    if (pre.length === k) {
      out.push(pre || "∅");
      return;
    }
    for (let i = ordered ? 0 : start; i < n; i++) {
      if (used.has(i)) continue;
      used.add(i);
      rec(pre + L[i], used, i + 1);
      used.delete(i);
    }
  };
  rec("", new Set(), 0);
  return out;
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, Pl: Palette, n: number, k: number) {
  ctx.fillStyle = Pl.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt } = makePen(ctx, Pl);
  const rows = 9;
  const cw = Math.min(54, (W - 20) / rows),
    rh = Math.min(40, (H - 30) / rows);
  const pos = (r: number, j: number) => [W / 2 + (j - r / 2) * cw, 22 + r * rh] as const;
  // the two cells that add up to C(n, k)
  if (n >= 1)
    for (const j of [k - 1, k]) {
      if (j < 0 || j > n - 1) continue;
      const [x1, y1] = pos(n - 1, j),
        [x2, y2] = pos(n, k);
      ctx.strokeStyle = alpha(Pl.red, 0.6);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1 + 10);
      ctx.lineTo(x2, y2 - 10);
      ctx.stroke();
    }
  for (let r = 0; r < rows; r++)
    for (let j = 0; j <= r; j++) {
      const [x, y] = pos(r, j);
      const hot = r === n && j === k;
      const parent = r === n - 1 && (j === k - 1 || j === k);
      const row = r === n;
      if (hot || parent || row) {
        ctx.fillStyle = hot ? alpha(Pl.red, 0.22) : parent ? alpha(Pl.red, 0.1) : alpha(Pl.blue, 0.08);
        ctx.beginPath();
        ctx.roundRect(x - cw * 0.44, y - rh * 0.4, cw * 0.88, rh * 0.8, 6);
        ctx.fill();
      }
      txt(String(C(r, j)), x, y, hot ? Pl.red : parent ? Pl.red : Pl.ink, "center", (hot ? "700 " : "") + `${cw < 40 ? 12 : 14}px ` + FF);
    }
  txt("杨辉三角：每个数等于它肩上两个数之和", W / 2, H - 10, Pl.mute, "center", "12px " + FF);
}

export type JsHandle = { set: (n: number, k: number, ordered: boolean) => void };

export function JishuSim({ ref }: { ref?: React.Ref<JsHandle> }) {
  const [n, setN] = React.useState(5);
  const [k, setK] = React.useState(2);
  const [ordered, setOrdered] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, P) => draw(ctx, W, H, P, n, k), [n, k]);
  React.useImperativeHandle(ref, () => ({
    set(a, b, o) {
      setN(a);
      setK(b);
      setOrdered(o);
      bringIntoView(rootRef.current);
    },
  }));
  const total = ordered ? A(n, k) : C(n, k);
  const items = list(n, k, ordered);
  let fact = 1;
  for (let i = 2; i <= k; i++) fact *= i;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(320px,32vw,380px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="杨辉三角" className="absolute inset-0 size-full" />
        </div>
        <div className="mt-3 rounded-lg border p-3">
          <p className="mb-2 text-sm text-muted-foreground">
            从 {L.slice(0, n).split("").join("、")} 中取 {k} 个{ordered ? "排成一列" : "（不计顺序）"}，共 {total} 种{items.length < total ? `，下面列出前 ${items.length} 种` : ""}：
          </p>
          <div className="flex flex-wrap gap-1.5 font-mono text-sm">
            {items.map((s) => (
              <span key={s} className="rounded bg-panel px-1.5 py-0.5">
                {s}
              </span>
            ))}
            {items.length < total && <span className="px-1.5 py-0.5 text-muted-foreground">…</span>}
          </div>
        </div>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="顺序要不要紧"
          value={ordered ? "A" : "C"}
          onChange={(v) => setOrdered(v === "A")}
          options={[
            { value: "C", label: "不要紧：组合" },
            { value: "A", label: "要紧：排列" },
          ]}
        />
        <LabeledSlider label="元素个数 n" ariaLabel="n" display={String(n)} min={1} max={8} step={1} value={n} onChange={(v) => (setN(v), setK((x) => Math.min(x, v)))} />
        <LabeledSlider label="取出个数 k" ariaLabel="k" display={String(k)} min={0} max={n} step={1} value={k} onChange={setK} />
        <Readout
          cells={[
            { label: `A(${n}, ${k})`, value: String(A(n, k)), tone: ordered ? "red" : undefined },
            { label: `C(${n}, ${k})`, value: String(C(n, k)), tone: ordered ? undefined : "red" },
            { label: `${k}!`, value: String(fact) },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px]">
          A(n, k) = C(n, k) × k!：先选出 k 个（{C(n, k)} 种），再把它们排好（{fact} 种）。
          <br />
          {n >= 1 && (
            <>
              C({n}, {k}) = C({n - 1}, {k - 1}) + C({n - 1}, {k}) = {C(n - 1, k - 1)} + {C(n - 1, k)}
            </>
          )}
        </div>
        <p className="text-sm text-muted-foreground">(a + b)ⁿ 展开后，第 k + 1 项的系数是 C(n, k)：就是杨辉三角第 n 行。</p>
      </div>
    </div>
  );
}
