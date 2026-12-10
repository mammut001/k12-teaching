"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, clamp, fmt, nearest, snap, useDrag } from "../_kit";

/* ───────────── Venn ───────────── */

export type SetId = "m2" | "m3" | "m4" | "prime" | "le6";
const SETS: Record<SetId, { name: string; has: (k: number) => boolean }> = {
  m2: { name: "2 的倍数", has: (k) => k % 2 === 0 },
  m3: { name: "3 的倍数", has: (k) => k % 3 === 0 },
  m4: { name: "4 的倍数", has: (k) => k % 4 === 0 },
  prime: { name: "质数", has: (k) => k > 1 && [2, 3, 5, 7, 11].includes(k) },
  le6: { name: "不大于 6", has: (k) => k <= 6 },
};
export type Op = "and" | "or" | "notA" | "aNotB" | "nor";
const OPS: Record<Op, { label: string; has: (a: boolean, b: boolean) => boolean }> = {
  and: { label: "A ∩ B", has: (a, b) => a && b },
  or: { label: "A ∪ B", has: (a, b) => a || b },
  notA: { label: "∁U A", has: (a) => !a },
  aNotB: { label: "A ∩ ∁U B", has: (a, b) => a && !b },
  nor: { label: "∁U (A ∪ B)", has: (a, b) => !a && !b },
};
const U = Array.from({ length: 12 }, (_, i) => i + 1);

function drawVenn(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, A: SetId, B: SetId, op: Op) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const rx = 14,
    ry = 30,
    rw = W - 28,
    rh = H - 44;
  const R = Math.min(rw * 0.24, rh * 0.36),
    d = R * 0.58,
    cx = W / 2,
    cy = ry + rh / 2 + 4;
  const circ = (x: number) => {
    ctx.moveTo(x + R, cy);
    ctx.arc(x, cy, R, 0, Math.PI * 2);
  };
  const pathA = () => {
    ctx.beginPath();
    circ(cx - d);
  };
  const pathB = () => {
    ctx.beginPath();
    circ(cx + d);
  };
  const pathAB = () => {
    ctx.beginPath();
    circ(cx - d);
    circ(cx + d);
  };
  const shade = alpha(C.red, 0.22);
  const rect = () => ctx.fillRect(rx, ry, rw, rh);
  ctx.save();
  ctx.fillStyle = shade;
  if (op === "and") {
    pathA();
    ctx.clip();
    pathB();
    ctx.fill();
  } else if (op === "or") {
    pathAB();
    ctx.fill("nonzero");
  } else if (op === "notA") {
    rect();
    pathA();
    ctx.fillStyle = C.bg;
    ctx.fill();
  } else if (op === "aNotB") {
    pathA();
    ctx.clip();
    rect();
    pathB();
    ctx.fillStyle = C.bg;
    ctx.fill();
  } else {
    rect();
    pathAB();
    ctx.fillStyle = C.bg;
    ctx.fill("nonzero");
  }
  ctx.restore();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(rx, ry, rw, rh);
  ctx.strokeStyle = C.blue;
  ctx.lineWidth = 2;
  pathA();
  ctx.stroke();
  ctx.strokeStyle = C.ink;
  pathB();
  ctx.stroke();
  txt("U", rx + 10, ry + 14, C.ink, "left", "italic 700 15px " + FF);
  txt(`A：${SETS[A].name}`, cx - d - R * 0.5, cy - R - 12, C.blue, "center", "600 13px " + FF);
  txt(`B：${SETS[B].name}`, cx + d + R * 0.5, cy - R - 12, C.ink, "center", "600 13px " + FF);
  // place the elements of each region on a little grid around an anchor
  const groups: Record<string, number[]> = { a: [], ab: [], b: [], n: [] };
  for (const k of U) {
    const a = SETS[A].has(k),
      b = SETS[B].has(k);
    groups[a && b ? "ab" : a ? "a" : b ? "b" : "n"].push(k);
  }
  const g = 22;
  const put = (ks: number[], ax: number, ay: number, cols: number) =>
    ks.map((k, i) => {
      const rows = Math.ceil(ks.length / cols);
      const r = Math.floor(i / cols),
        c = i % cols,
        inRow = Math.min(cols, ks.length - r * cols);
      return [k, ax + (c - (inRow - 1) / 2) * g, ay + (r - (rows - 1) / 2) * g] as const;
    });
  const lens = Math.max(1, Math.floor((2 * R - 2 * d) / g));
  const pts = [
    ...put(groups.a, cx - d - R * 0.42, cy, Math.max(1, Math.min(3, Math.floor((R * 0.95) / g)))),
    ...put(groups.ab, cx, cy, Math.min(lens, 2)),
    ...put(groups.b, cx + d + R * 0.42, cy, Math.max(1, Math.min(3, Math.floor((R * 0.95) / g)))),
  ];
  // the rest sit in the corners of U, outside both circles
  const corners: [number, number][] = [
    [rx + 26, ry + rh - 20],
    [rx + rw - 26, ry + rh - 20],
    [rx + rw - 26, ry + 22],
    [rx + 50, ry + 22],
  ];
  groups.n.forEach((k, i) => {
    const [x, y] = corners[i % 4];
    const j = Math.floor(i / 4);
    pts.push([k, x + (i % 4 === 0 || i % 4 === 3 ? j * g : -j * g), y] as const);
  });
  for (const [k, x, y] of pts) {
    const inRes = OPS[op].has(SETS[A].has(k), SETS[B].has(k));
    txt(String(k), x, y, inRes ? C.red : C.mute, "center", (inRes ? "700 " : "") + "14px " + FF);
  }
}

/* ───────────── number line ───────────── */

export type Iv = { a1: number; a2: number; b1: number; b2: number };
const LO = -4,
  HI = 6;
type End = "a1" | "a2" | "b1" | "b2";

function lineFrame(W: number) {
  const L = 28,
    R = W - 28;
  return { X: (x: number) => L + ((x - LO) / (HI - LO)) * (R - L), ix: (px: number) => LO + ((px - L) / (R - L)) * (HI - LO), L, R };
}

/** A = [a1, a2] (closed), B = (b1, b2) (open). */
export function relate(v: Iv) {
  const lo = Math.max(v.a1, v.b1),
    hi = Math.min(v.a2, v.b2);
  const inter = hi > lo ? `${v.a1 >= v.b1 && v.a1 > v.b1 ? "[" : "("}${fmt(lo)}, ${fmt(hi)}${v.a2 < v.b2 ? "]" : ")"}` : "∅";
  const aInB = v.a1 > v.b1 && v.a2 < v.b2;
  const bInA = v.b1 >= v.a1 && v.b2 <= v.a2;
  const word = aInB ? "充分不必要条件" : bInA ? "必要不充分条件" : "既不充分也不必要条件";
  return { inter, aInB, bInA, word };
}

function drawLine(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, v: Iv, act: End | null) {
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const F = lineFrame(W);
  const y0 = H * 0.62;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  seg(F.L - 10, y0, F.R + 12, y0);
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.moveTo(F.R + 14, y0);
  ctx.lineTo(F.R + 4, y0 - 5);
  ctx.lineTo(F.R + 4, y0 + 5);
  ctx.fill();
  for (let x = LO; x <= HI; x++) {
    seg(F.X(x), y0 - 4, F.X(x), y0 + 4);
    txt(fmt(x), F.X(x), y0 + 18, C.mute, "center", "12px " + FF);
  }
  // A above the line (closed), B higher (open)
  const band = (x1: number, x2: number, y: number, col: string, closed: boolean, name: string, k1: End, k2: End) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.4;
    seg(F.X(x1), y0, F.X(x1), y);
    seg(F.X(x2), y0, F.X(x2), y);
    seg(F.X(x1), y, F.X(x2), y);
    ctx.fillStyle = alpha(col, 0.1);
    ctx.fillRect(F.X(x1), y, F.X(x2) - F.X(x1), y0 - y);
    for (const [x, k] of [
      [x1, k1],
      [x2, k2],
    ] as const) {
      ctx.beginPath();
      ctx.arc(F.X(x), y0, act === k ? 8 : 6, 0, 7);
      ctx.fillStyle = closed ? col : C.bg;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = col;
      ctx.stroke();
    }
    txt(name, (F.X(x1) + F.X(x2)) / 2, y - 12, col, "center", "600 13px " + FF);
  };
  band(v.b1, v.b2, y0 - 78, C.ink, false, `B = (${fmt(v.b1)}, ${fmt(v.b2)})`, "b1", "b2");
  band(v.a1, v.a2, y0 - 40, C.blue, true, `A = [${fmt(v.a1)}, ${fmt(v.a2)}]`, "a1", "a2");
  const lo = Math.max(v.a1, v.b1),
    hi = Math.min(v.a2, v.b2);
  if (hi > lo) {
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 6;
    ctx.globalAlpha = 0.7;
    seg(F.X(lo), y0, F.X(hi), y0);
    ctx.globalAlpha = 1;
    txt("A ∩ B", (F.X(lo) + F.X(hi)) / 2, y0 + 36, C.red, "center", "600 13px " + FF);
  }
  txt("拖动圆点改变端点。实心点包含端点，空心点不包含。", W / 2, 16, C.mute, "center", "12px " + FF);
}

/* ───────────── component ───────────── */

export type JiheHandle = { venn: (a: SetId, b: SetId, op: Op) => void; line: (v: Iv) => void };

export function JiheSim({ ref }: { ref?: React.Ref<JiheHandle> }) {
  const [mode, setMode] = React.useState<"venn" | "line">("venn");
  const [A, setA] = React.useState<SetId>("m2");
  const [B, setB] = React.useState<SetId>("m3");
  const [op, setOp] = React.useState<Op>("and");
  const [iv, setIv] = React.useState<Iv>({ a1: 0, a2: 2, b1: -1, b2: 3 });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const sizeRef = React.useRef({ W: 600, H: 340 });
  const drag = useDrag<End>(
    (px, py) => {
      if (mode !== "line") return null;
      const F = lineFrame(sizeRef.current.W),
        y0 = sizeRef.current.H * 0.62;
      return nearest(px, py, (["a1", "a2", "b1", "b2"] as End[]).map((k) => [k, F.X(iv[k]), y0] as [End, number, number]), 26);
    },
    (k, px) => {
      const F = lineFrame(sizeRef.current.W);
      const x = clamp(snap(F.ix(px), 0.5), LO, HI);
      setIv((v) => {
        const n = { ...v, [k]: x };
        if (n.a1 >= n.a2 || n.b1 >= n.b2) return v;
        return n;
      });
    },
  );
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      sizeRef.current = { W, H };
      if (mode === "venn") drawVenn(ctx, W, H, C, A, B, op);
      else drawLine(ctx, W, H, C, iv, drag.active);
    },
    [mode, A, B, op, iv, drag.active],
  );
  React.useImperativeHandle(ref, () => ({
    venn(a, b, o) {
      setMode("venn");
      setA(a);
      setB(b);
      setOp(o);
      bringIntoView(rootRef.current);
    },
    line(v) {
      setMode("line");
      setIv(v);
      bringIntoView(rootRef.current);
    },
  }));
  const res = U.filter((k) => OPS[op].has(SETS[A].has(k), SETS[B].has(k)));
  const nA = U.filter((k) => SETS[A].has(k)).length,
    nB = U.filter((k) => SETS[B].has(k)).length,
    nAB = U.filter((k) => SETS[A].has(k) && SETS[B].has(k)).length;
  const rel = relate(iv);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} {...drag.props} className={"relative h-[clamp(300px,30vw,360px)] overflow-hidden rounded-lg border bg-background" + (mode === "line" ? " touch-none" : "")}>
          <canvas ref={canvasRef} role="img" aria-label={mode === "venn" ? "全集 U 中集合 A、B 的韦恩图" : "数轴上的区间 A 与 B"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">{mode === "venn" ? "全集 U = {1, 2, …, 12}。红色数字和阴影是运算结果。" : "A 用实心端点（闭区间），B 用空心端点（开区间）。"}</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          value={mode}
          onChange={setMode}
          options={[
            { value: "venn", label: "韦恩图" },
            { value: "line", label: "数轴与充要条件" },
          ]}
        />
        {mode === "venn" ? (
          <>
            <Seg label="集合 A" value={A} onChange={setA} options={(Object.keys(SETS) as SetId[]).map((k) => ({ value: k, label: SETS[k].name }))} />
            <Seg label="集合 B" value={B} onChange={setB} options={(Object.keys(SETS) as SetId[]).map((k) => ({ value: k, label: SETS[k].name }))} />
            <Seg label="运算" value={op} onChange={setOp} options={(Object.keys(OPS) as Op[]).map((k) => ({ value: k, label: OPS[k].label }))} />
            <div className="rounded-lg bg-panel p-3 text-[15px]">
              {OPS[op].label} = {res.length ? `{${res.join(", ")}}` : "∅"}
            </div>
            <Readout
              cells={[
                { label: "card(A)", value: String(nA) },
                { label: "card(B)", value: String(nB) },
                { label: "card(A ∩ B)", value: String(nAB), tone: "red" },
              ]}
            />
            <p className="text-sm text-muted-foreground">
              card(A ∪ B) = {nA} + {nB} − {nAB} = {nA + nB - nAB}
            </p>
          </>
        ) : (
          <>
            <Readout
              cols={2}
              cells={[
                { label: "A ∩ B", value: rel.inter, tone: "red" },
                { label: "包含关系", value: rel.aInB ? "A ⫋ B" : rel.bInA ? "B ⫋ A" : "互不包含" },
              ]}
            />
            <div className="rounded-lg bg-panel p-3 text-[15px]">
              p：<i>x</i> ∈ A，q：<i>x</i> ∈ B。
              <br />p 是 q 的<b className="text-carmine">{rel.word}</b>。
            </div>
            <p className="text-sm text-muted-foreground">小范围能推出大范围：A ⫋ B 时，由 p 能推出 q，反过来不行。</p>
          </>
        )}
      </div>
    </div>
  );
}
