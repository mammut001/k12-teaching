"use client";

import * as React from "react";

import { bringIntoView, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, useTicker } from "../_kit";

export type Aa = "Gly" | "Ala" | "Ser" | "Cys" | "Glu" | "Lys" | "Phe";
export const AA: Record<Aa, { name: string; R: string; M: number; nh2?: boolean; cooh?: boolean }> = {
  Gly: { name: "甘氨酸", R: "−H", M: 75 },
  Ala: { name: "丙氨酸", R: "−CH₃", M: 89 },
  Ser: { name: "丝氨酸", R: "−CH₂OH", M: 105 },
  Cys: { name: "半胱氨酸", R: "−CH₂SH", M: 121 },
  Glu: { name: "谷氨酸", R: "−(CH₂)₂COOH", M: 147, cooh: true },
  Lys: { name: "赖氨酸", R: "−(CH₂)₄NH₂", M: 146, nh2: true },
  Phe: { name: "苯丙氨酸", R: "−CH₂C₆H₅", M: 165 },
};
export const MAX = 8;

export function stats(chain: Aa[]) {
  const n = chain.length;
  const bonds = Math.max(0, n - 1);
  return {
    n,
    bonds,
    water: bonds,
    M: chain.reduce((s, a) => s + AA[a].M, 0) - 18 * bonds,
    nh2: n ? 1 + chain.filter((a) => AA[a].nh2).length : 0,
    cooh: n ? 1 + chain.filter((a) => AA[a].cooh).length : 0,
  };
}

/** Snake layout: beads left→right, then right→left on the next row. */
function layout(n: number, W: number) {
  const gap = Math.max(92, Math.min(112, (W - 70) / (MAX - 1)));
  const per = Math.max(2, Math.min(MAX, Math.floor((W - 60) / gap) + 1));
  const rows = Math.max(1, Math.ceil(n / per));
  const span = (Math.min(n, per) - 1) * gap;
  const x0 = W / 2 - span / 2;
  return {
    rows,
    gap,
    at(i: number, H: number): [number, number] {
      const r = Math.floor(i / per),
        c = i % per;
      const x = r % 2 === 0 ? x0 + c * gap : x0 + (per - 1 - c) * gap;
      const rowH = Math.min(118, (H - 40) / rows);
      const y = 40 + rowH * (r + 0.5) + (H - 40 - rowH * rows) / 2 - 10;
      return [x, y];
    },
    /** does the link between i and i+1 turn a row corner (vertical)? */
    turn: (i: number) => (i + 1) % per === 0,
  };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, chain: Aa[], waters: { age: number; i: number }[]) {
  const { txt, dot } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const n = chain.length;
  if (!n) {
    txt("点右边的氨基酸，把它们一个个连起来。", W / 2, H / 2, C.mute, "center", "15px " + FF);
    return;
  }
  const L = layout(n, W);
  const P = chain.map((_, i) => L.at(i, H));
  const R = L.gap < 100 ? 22 : 26,
    bw = Math.min(50, L.gap - 2 * R - 2),
    bf = bw < 50 ? "600 10px " : "600 11px ";
  /** centred text kept inside the canvas */
  const ctxt = (s: string, x: number, y: number, c: string, font: string) => {
    ctx.font = font;
    const w = ctx.measureText(s).width / 2 + 4;
    txt(s, Math.min(W - w, Math.max(w, x)), y, c, "center", font);
  };
  // peptide bonds
  for (let i = 1; i < n; i++) {
    const [x1, y1] = P[i - 1],
      [x2, y2] = P[i];
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    const mx = (x1 + x2) / 2,
      my = (y1 + y2) / 2;
    const vert = Math.abs(x2 - x1) < 4;
    ctx.fillStyle = C.bg;
    ctx.beginPath();
    ctx.roundRect(mx - (vert ? 26 : bw / 2), my - 11, vert ? 52 : bw, 22, 5);
    ctx.fill();
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    txt("CO−NH", mx, my, C.red, "center", (vert ? "600 11px " : bf) + FF);
  }
  // residues
  chain.forEach((a, i) => {
    const [x, y] = P[i];
    dot(x, y, R, C.panel, C.ink);
    txt(a, x, y, C.ink, "center", "700 14px " + FF);
    // a vertical link leaves downward from this bead → put the side chain above it instead
    const up = i < n - 1 && L.turn(i);
    ctxt(AA[a].R, x, up ? y - R - 14 : y + R + 14, AA[a].nh2 || AA[a].cooh ? C.blue : C.mute, "12px " + FF);
  });
  const [fx, fy] = P[0],
    [lx, ly] = P[n - 1];
  if (n === 1) {
    txt("H₂N−", fx - R - 4, fy, C.blue, "right", "700 13px " + FF);
    txt("−COOH", lx + R + 4, ly, C.blue, "left", "700 13px " + FF);
  } else {
    ctxt("H₂N−", fx, fy - R - 14, C.blue, "700 13px " + FF);
    if (L.turn(n - 2)) {
      const right = lx > W / 2;
      txt("−COOH", lx + (right ? -R - 6 : R + 6), ly, C.blue, right ? "right" : "left", "700 13px " + FF);
    } else ctxt("−COOH", lx, ly - R - 14, C.blue, "700 13px " + FF);
  }
  // released water
  waters.forEach((w) => {
    if (w.i < 1 || w.i >= n) return;
    const [x1, y1] = P[w.i - 1],
      [x2, y2] = P[w.i];
    const k = Math.min(1, w.age / 1.4);
    txt("H₂O", (x1 + x2) / 2 + 18 * k, (y1 + y2) / 2 - 18 - 40 * k, alpha(C.blue, 1 - k), "center", "700 14px " + FF);
  });
}

export type SwHandle = { build: (c: Aa[]) => void };

export function ShengwuSim({ ref }: { ref?: React.Ref<SwHandle> }) {
  const [chain, setChain] = React.useState<Aa[]>(["Gly", "Ala"]);
  const [waters, setWaters] = React.useState<{ age: number; i: number }[]>([]);
  const rootRef = React.useRef<HTMLDivElement>(null);
  useTicker(waters.length > 0, (dt) => setWaters((ws) => ws.map((w) => ({ ...w, age: w.age + dt })).filter((w) => w.age < 1.4)));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, chain, waters), [chain, waters]);
  const push = (a: Aa) => {
    if (chain.length >= MAX) return;
    if (chain.length) setWaters((ws) => [...ws, { age: 0, i: chain.length }]);
    setChain([...chain, a]);
  };
  React.useImperativeHandle(ref, () => ({
    build(c) {
      setChain(c);
      setWaters(c.slice(1).map((_, i) => ({ age: -0.25 * i, i: i + 1 })));
      bringIntoView(rootRef.current);
    },
  }));
  const s = stats(chain);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(320px,32vw,380px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`由 ${s.n} 个氨基酸脱水缩合形成的肽链`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">红框是肽键 −CO−NH−；蓝字是游离的氨基和羧基。</p>
      </div>
      <div className="grid content-start gap-3">
        <div>
          <div className="mb-1 text-[15px]">接上一个氨基酸（最多 {MAX} 个）</div>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(AA) as Aa[]).map((a) => (
              <Button key={a} variant="pill" size="sm" disabled={chain.length >= MAX} onClick={() => push(a)}>
                {AA[a].name}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={!chain.length} onClick={() => setChain(chain.slice(0, -1))}>
            去掉最后一个
          </Button>
          <Button variant="outline" size="sm" onClick={() => (setChain([]), setWaters([]))}>
            清空
          </Button>
        </div>
        <Readout
          cells={[
            { label: "氨基酸数", value: String(s.n) },
            { label: "肽键数", value: String(s.bonds), tone: "red" },
            { label: "脱去水", value: `${s.water} 个` },
            { label: "相对分子质量", value: String(s.M), tone: "red" },
            { label: "游离 −NH₂", value: String(s.nh2), tone: "blue" },
            { label: "游离 −COOH", value: String(s.cooh), tone: "blue" },
          ]}
        />
        <p className="text-sm text-muted-foreground">
          {s.n ? <>Mr = {chain.map((a) => AA[a].M).join(" + ")}{s.bonds ? <> − 18 × {s.bonds}</> : null} = {s.M}</> : "还没有氨基酸。"}
        </p>
      </div>
    </div>
  );
}
