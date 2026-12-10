"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, clamp, fmt, fplot, frame, handle, mark, plane, useDrag, type Frame } from "../_kit";

export type Kind = "ell" | "hyp" | "par";
type St = { kind: Kind; a: number; c: number; p: number; t: number };

/** The point P for parameter t, and the key lengths. */
export function point(s: St) {
  const { kind, a, c, p, t } = s;
  if (kind === "ell") {
    const b = Math.sqrt(a * a - c * c);
    return { P: [a * Math.cos(t), b * Math.sin(t)] as [number, number], b };
  }
  if (kind === "hyp") {
    const b = Math.sqrt(c * c - a * a);
    return { P: [a * Math.cosh(t), b * Math.sinh(t)] as [number, number], b };
  }
  return { P: [(t * t) / (2 * p), t] as [number, number], b: NaN };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, s: St, act: boolean, out: { F?: Frame }) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt, seg } = makePen(ctx, C);
  const F = frame(W, H, s.kind === "par" ? { x0: -3, x1: 8, y0: -5.5, y1: 5.5 } : { x0: -8, x1: 8, y0: -6, y1: 6 }, [14, 14, 14, 14], true);
  out.F = F;
  plane(ctx, C, F, { xstep: 1, ystep: 1 });
  const { P, b } = point(s);
  const PX = F.X(P[0]),
    PY = F.Y(P[1]);
  const line = (x1: number, y1: number, col: string, label: string, w = 2.2) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    seg(PX, PY, F.X(x1), F.Y(y1));
    txt(label, (PX + F.X(x1)) / 2, (PY + F.Y(y1)) / 2 - 10, col, "center", "600 13px " + FF);
  };
  ctx.lineWidth = 2.8;
  ctx.strokeStyle = C.blue;
  if (s.kind === "ell") {
    ctx.beginPath();
    ctx.ellipse(F.X(0), F.Y(0), F.X(s.a) - F.X(0), F.X(b) - F.X(0), 0, 0, 7);
    ctx.stroke();
  } else if (s.kind === "hyp") {
    for (const sg of [1, -1]) {
      ctx.beginPath();
      for (let i = 0; i <= 160; i++) {
        const u = -3 + (6 * i) / 160;
        const x = F.X(sg * s.a * Math.cosh(u)),
          y = F.Y(b * Math.sinh(u));
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    fplot(ctx, F, (x) => (b / s.a) * x, alpha(C.mute, 0.8), 1.2, [5, 4]);
    fplot(ctx, F, (x) => (-b / s.a) * x, alpha(C.mute, 0.8), 1.2, [5, 4]);
  } else {
    fplot(ctx, F, (x) => (x >= 0 ? Math.sqrt(2 * s.p * x) : NaN), C.blue, 2.8);
    fplot(ctx, F, (x) => (x >= 0 ? -Math.sqrt(2 * s.p * x) : NaN), C.blue, 2.8);
    ctx.strokeStyle = C.ink;
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 1.6;
    seg(F.X(-s.p / 2), F.T, F.X(-s.p / 2), F.T + F.H);
    ctx.setLineDash([]);
    txt(`准线 x = ${fmt(-s.p / 2)}`, F.X(-s.p / 2) - 6, F.T + F.H - 12, C.ink, "right", "12px " + FF);
  }
  if (s.kind === "par") {
    const f = s.p / 2;
    const dPF = Math.hypot(P[0] - f, P[1]);
    line(f, 0, C.red, `|PF| = ${fmt(dPF, 2)}`);
    line(-s.p / 2, P[1], C.ink, `d = ${fmt(P[0] + s.p / 2, 2)}`, 1.8);
    mark(ctx, C, F.X(f), F.Y(0), C.red, "F", { r: 4.5, dy: 16 });
  } else {
    const d1 = Math.hypot(P[0] + s.c, P[1]),
      d2 = Math.hypot(P[0] - s.c, P[1]);
    line(-s.c, 0, C.red, `${fmt(d1, 2)}`);
    line(s.c, 0, C.ink, `${fmt(d2, 2)}`);
    mark(ctx, C, F.X(-s.c), F.Y(0), C.red, "F₁", { r: 4.5, dy: 16, dx: -4, al: "right" });
    mark(ctx, C, F.X(s.c), F.Y(0), C.ink, "F₂", { r: 4.5, dy: 16 });
  }
  handle(ctx, C, PX, PY, C.blue, "P", act);
  const eq =
    s.kind === "ell"
      ? `x²/${fmt(s.a * s.a, 2)} + y²/${fmt(b * b, 2)} = 1`
      : s.kind === "hyp"
        ? `x²/${fmt(s.a * s.a, 2)} − y²/${fmt(b * b, 2)} = 1`
        : `y² = ${fmt(2 * s.p, 2)}x`;
  txt(eq, F.L + 8, F.T + 14, C.blue, "left", "600 14px " + FF);
}

export type YzHandle = { set: (k: Kind, a?: number, c?: number, p?: number) => void };

export function YuanzhuiSim({ ref }: { ref?: React.Ref<YzHandle> }) {
  const [s, setS] = React.useState<St>({ kind: "ell", a: 5, c: 3, p: 2, t: 1.1 });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const out = React.useRef<{ F?: Frame }>({});
  const drag = useDrag<"P">(
    (x, y) => {
      const F = out.current.F;
      if (!F) return null;
      const { P } = point(s);
      return Math.hypot(x - F.X(P[0]), y - F.Y(P[1])) < 28 ? "P" : null;
    },
    (_, x, y) => {
      const F = out.current.F;
      if (!F) return;
      const wx = F.ix(x),
        wy = F.iy(y);
      setS((o) => {
        const { b } = point(o);
        let t = o.t;
        if (o.kind === "ell") t = Math.atan2(wy / b, wx / o.a);
        else if (o.kind === "hyp") t = clamp(Math.asinh(wy / b), -2.2, 2.2);
        else t = clamp(wy, -5, 5);
        return { ...o, t };
      });
    },
  );
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, s, drag.active !== null, out.current), [s, drag.active]);
  React.useImperativeHandle(ref, () => ({
    set(k, a, c, p) {
      setS((o) => ({ kind: k, a: a ?? o.a, c: c ?? (k === "hyp" ? Math.max(o.c, (a ?? o.a) + 1) : Math.min(o.c, (a ?? o.a) - 0.5)), p: p ?? o.p, t: k === "par" ? 2 : 0.9 }));
      bringIntoView(rootRef.current);
    },
  }));
  const { P, b } = point(s);
  const setKind = (k: Kind) =>
    setS((o) => {
      if (k === "ell") return { ...o, kind: k, a: 5, c: 3, t: 1.1 };
      if (k === "hyp") return { ...o, kind: k, a: 2, c: 3, t: 0.8 };
      return { ...o, kind: k, t: 2 };
    });
  const d1 = Math.hypot(P[0] + s.c, P[1]),
    d2 = Math.hypot(P[0] - s.c, P[1]);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} {...drag.props} className="relative h-[clamp(320px,34vw,420px)] touch-none overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="圆锥曲线与焦点" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">沿曲线拖动点 P，看距离之和、之差或“到焦点 = 到准线”是否保持不变。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          value={s.kind}
          onChange={setKind}
          options={[
            { value: "ell", label: "椭圆" },
            { value: "hyp", label: "双曲线" },
            { value: "par", label: "抛物线" },
          ]}
        />
        {s.kind === "ell" && (
          <>
            <LabeledSlider label={<>长半轴 <i>a</i></>} ariaLabel="a" display={fmt(s.a)} min={2} max={7} step={0.5} value={s.a} onChange={(v) => setS((o) => ({ ...o, a: v, c: Math.min(o.c, v - 0.5) }))} />
            <LabeledSlider label={<>半焦距 <i>c</i></>} ariaLabel="c" display={fmt(s.c)} min={0} max={s.a - 0.5} step={0.5} value={Math.min(s.c, s.a - 0.5)} onChange={(v) => setS((o) => ({ ...o, c: v }))} />
          </>
        )}
        {s.kind === "hyp" && (
          <>
            <LabeledSlider label={<>实半轴 <i>a</i></>} ariaLabel="a" display={fmt(s.a)} min={1} max={4} step={0.5} value={s.a} onChange={(v) => setS((o) => ({ ...o, a: v, c: Math.max(o.c, v + 0.5) }))} />
            <LabeledSlider label={<>半焦距 <i>c</i></>} ariaLabel="c" display={fmt(s.c)} min={s.a + 0.5} max={6} step={0.5} value={Math.max(s.c, s.a + 0.5)} onChange={(v) => setS((o) => ({ ...o, c: v }))} />
          </>
        )}
        {s.kind === "par" && <LabeledSlider label={<>焦参数 <i>p</i></>} ariaLabel="p" display={fmt(s.p)} min={0.5} max={4} step={0.5} value={s.p} onChange={(v) => setS((o) => ({ ...o, p: v }))} />}
        {s.kind === "par" ? (
          <Readout
            cells={[
              { label: "焦点", value: `(${fmt(s.p / 2)}, 0)` },
              { label: "|PF|", value: fmt(Math.hypot(P[0] - s.p / 2, P[1]), 3), tone: "red" },
              { label: "P 到准线", value: fmt(P[0] + s.p / 2, 3), tone: "red" },
            ]}
          />
        ) : (
          <Readout
            cells={[
              { label: "b", value: fmt(b, 3) },
              { label: "离心率 e", value: fmt(s.c / s.a, 3), tone: "red" },
              { label: s.kind === "ell" ? "|PF₁| + |PF₂|" : "||PF₁| − |PF₂||", value: fmt(s.kind === "ell" ? d1 + d2 : Math.abs(d1 - d2), 3), tone: "red" },
            ]}
          />
        )}
        <div className="rounded-lg bg-panel p-3 text-[15px]">
          {s.kind === "ell" ? (
            <>
              到两个焦点的距离之和等于 2a = {fmt(2 * s.a)}。b² = a² − c²。e = c/a 越接近 1，椭圆越扁。
            </>
          ) : s.kind === "hyp" ? (
            <>
              到两个焦点的距离之差的绝对值等于 2a = {fmt(2 * s.a)}。b² = c² − a²，渐近线 y = ±{fmt(b / s.a, 3)}x。
            </>
          ) : (
            <>到焦点的距离等于到准线的距离，e = 1。焦点 (p/2, 0)，准线 x = −p/2。</>
          )}
        </div>
      </div>
    </div>
  );
}
