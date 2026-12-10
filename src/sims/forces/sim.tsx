"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg, Toggles } from "@/components/lesson/controls";
import { localPoint } from "@/components/lesson/plot";
import { useCanvas } from "@/components/lesson/use-canvas";

import { ang, between, composeGeom, drawCompose, drawIncline, FMAX, inclineState, mag, type ForceLang, type Incline, type Vec } from "./draw";

type Mode = "compose" | "incline";
export type ForceSimHandle = {
  go: (o: { mode?: Mode; F1?: Vec; F2?: Vec; sweep?: boolean; incline?: Partial<Incline>; sweepTo?: number; opt?: Partial<Opts> }) => void;
};
type Opts = { tri: boolean; comp: boolean };

const PRE: Record<string, [Vec, Vec]> = {
  same: [{ x: 8, y: 0 }, { x: 6, y: 0 }],
  opp: [{ x: 8, y: 0 }, { x: -6, y: 0 }],
  perp: [{ x: 8, y: 0 }, { x: 0, y: 6 }],
  e120: [{ x: 10, y: 0 }, { x: -5, y: 8.66 }],
};

export function ForceSim({ ref, lang = "zh", modes = ["compose", "incline"] }: { ref?: React.Ref<ForceSimHandle>; lang?: ForceLang; modes?: Mode[] }) {
  const zh = lang === "zh";
  const [mode, setMode] = React.useState<Mode>(modes[0]);
  const [F1, setF1] = React.useState<Vec>({ x: 9, y: 2 });
  const [F2, setF2] = React.useState<Vec>({ x: 3, y: 8 });
  const [opt, setOpt] = React.useState<Opts>({ tri: false, comp: false });
  const [inc, setInc] = React.useState<Incline>({ th: 30, m: 2, mu: 0.75 });
  const [pre, setPre] = React.useState<string | null>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<0 | 1 | 2>(0);
  const anim = React.useRef(0);

  const { wrapRef, canvasRef, size } = useCanvas(
    (ctx, W, H, C) => (mode === "compose" ? drawCompose(ctx, W, H, C, F1, F2, opt, lang) : drawIncline(ctx, W, H, C, inc, { comp: true }, lang)),
    [mode, F1, F2, opt, inc, lang],
  );

  React.useEffect(() => () => cancelAnimationFrame(anim.current), []);

  function sweepF2(m1: number, m2: number) {
    cancelAnimationFrame(anim.current);
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 3500);
      const a = Math.PI * p;
      setF1({ x: m1, y: 0 });
      setF2({ x: m2 * Math.cos(a), y: m2 * Math.sin(a) });
      if (p < 1) anim.current = requestAnimationFrame(tick);
    };
    anim.current = requestAnimationFrame(tick);
  }
  function sweepTheta(from: number, to: number) {
    cancelAnimationFrame(anim.current);
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 3000);
      setInc((prev) => ({ ...prev, th: from + (to - from) * p }));
      if (p < 1) anim.current = requestAnimationFrame(tick);
    };
    anim.current = requestAnimationFrame(tick);
  }

  React.useImperativeHandle(ref, () => ({
    go(o) {
      cancelAnimationFrame(anim.current);
      if (o.mode) setMode(o.mode);
      if (o.opt) setOpt((prev) => ({ ...prev, ...o.opt }));
      if (o.F1) setF1(o.F1);
      if (o.F2) setF2(o.F2);
      if (o.incline) setInc((prev) => ({ ...prev, ...o.incline }));
      setPre(null);
      bringIntoView(rootRef.current);
      if (o.sweep && o.F1 && o.F2) window.setTimeout(() => sweepF2(mag(o.F1!), mag(o.F2!)), 450);
      if (o.sweepTo !== undefined && o.incline?.th !== undefined) window.setTimeout(() => sweepTheta(o.incline!.th!, o.sweepTo!), 450);
    },
  }));

  function onDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (mode !== "compose") return;
    const pt = localPoint(e, e.currentTarget);
    const { ox, oy, k } = composeGeom(size.w, size.h);
    const d1 = Math.hypot(pt.x - (ox + F1.x * k), pt.y - (oy - F1.y * k));
    const d2 = Math.hypot(pt.x - (ox + F2.x * k), pt.y - (oy - F2.y * k));
    const best = d1 <= d2 ? 1 : 2;
    if (Math.min(d1, d2) < 28) {
      cancelAnimationFrame(anim.current);
      drag.current = best;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.preventDefault();
    }
  }
  function onMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drag.current) return;
    const pt = localPoint(e, e.currentTarget);
    const { ox, oy, k } = composeGeom(size.w, size.h);
    let v = { x: Math.round(((pt.x - ox) / k) * 2) / 2, y: Math.round(((oy - pt.y) / k) * 2) / 2 };
    const m = mag(v);
    if (m > FMAX) v = { x: (v.x / m) * FMAX, y: (v.y / m) * FMAX };
    setPre(null);
    if (drag.current === 1) setF1(v);
    else setF2(v);
  }
  function onUp() {
    drag.current = 0;
  }

  const R = { x: F1.x + F2.x, y: F1.y + F2.y };
  const lo = Math.abs(mag(F1) - mag(F2)),
    hi = mag(F1) + mag(F2);
  const s = inclineState(inc);
  const N = zh ? "N" : "N";

  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(340px,46vw,520px)] overflow-hidden rounded-lg border bg-background">
          <canvas
            ref={canvasRef}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            role="img"
            aria-label={mode === "compose" ? (zh ? "两个可以拖动的力和它们的合力" : "Two draggable forces and their resultant") : zh ? "斜面上物块的受力分析" : "Forces on a block on a slope"}
            className={"absolute inset-0 size-full " + (mode === "compose" ? "cursor-grab touch-none" : "")}
          />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {mode === "compose"
            ? zh
              ? "蓝色是两个分力，红色是合力，虚线是平行四边形。网格每格 2 N。"
              : "Blue: the two forces. Red: the resultant. Dashed: the parallelogram. Grid squares are 2 N."
            : zh
              ? "g 取 10 m/s²。黑色是重力，灰色虚线是它沿斜面和垂直斜面的两个分力，蓝色是支持力，红色是摩擦力。这里把最大静摩擦力近似取为滑动摩擦力 μF_N。"
              : "g = 10 m s⁻². Black: weight. Grey dashed: its components along and perpendicular to the slope. Blue: normal force. Red: friction (maximum friction taken as μN)."}
        </p>
      </div>
      <div className="grid content-start gap-3">
        {modes.length > 1 && (
          <Seg
            label={zh ? "模式" : "Mode"}
            value={mode}
            onChange={setMode}
            options={[
              { value: "compose", label: zh ? "力的合成" : "Adding forces" },
              { value: "incline", label: zh ? "斜面上的分解" : "Resolving on a slope" },
            ]}
          />
        )}
        {mode === "compose" ? (
          <>
            <Seg
              label={zh ? "预设" : "Presets"}
              value={pre}
              onChange={(k) => {
                cancelAnimationFrame(anim.current);
                setPre(k);
                setF1(PRE[k][0]);
                setF2(PRE[k][1]);
              }}
              options={[
                { value: "same", label: zh ? "同向" : "Same way" },
                { value: "opp", label: zh ? "反向" : "Opposite" },
                { value: "perp", label: zh ? "垂直" : "At 90°" },
                { value: "e120", label: zh ? "等大 120°" : "Equal, 120°" },
              ]}
            />
            <Toggles
              value={opt}
              onChange={(k, on) => setOpt({ ...opt, [k]: on })}
              items={[
                { key: "tri", label: zh ? "三角形定则" : "Tip-to-tail" },
                { key: "comp", label: zh ? "合力的正交分解" : "Resultant components" },
              ]}
            />
            <button
              className="min-h-10 cursor-pointer rounded-md border px-3 text-sm hover:bg-muted"
              onClick={() => sweepF2(mag(F1) || 8, mag(F2) || 6)}
            >
              {zh ? "让夹角从 0° 转到 180°" : "Sweep the angle from 0° to 180°"}
            </button>
            <Readout
              cols={2}
              cells={[
                { label: "F₁", value: `${mag(F1).toFixed(1)} ${N}`, tone: "blue" },
                { label: "F₂", value: `${mag(F2).toFixed(1)} ${N}`, tone: "blue" },
                { label: zh ? "夹角 θ" : "angle θ", value: `${between(F1, F2).toFixed(0)}°` },
                { label: zh ? "合力大小" : "resultant", value: `${mag(R).toFixed(1)} ${N}`, tone: "red" },
                { label: zh ? "合力与 F₁ 夹角" : "angle to F₁", value: `${between(F1, R).toFixed(0)}°` },
                { label: zh ? "合力方向（与 x 轴）" : "direction (from +x)", value: `${ang(R).toFixed(0)}°` },
              ]}
            />
            <div className="rounded-lg bg-panel p-3 text-sm">
              <div className="mb-1.5 flex justify-between text-muted-foreground">
                <span>{zh ? "合力的范围" : "possible range"}</span>
                <span className="tabular-nums">
                  {lo.toFixed(1)} ≤ F ≤ {hi.toFixed(1)} N
                </span>
              </div>
              <div className="relative h-2 rounded-full bg-border">
                <div
                  className="absolute h-2 rounded-full bg-carmine/30"
                  style={{ left: `${(lo / (2 * FMAX)) * 100}%`, width: `${((hi - lo) / (2 * FMAX)) * 100}%` }}
                />
                <div className="absolute -top-1 size-4 -translate-x-1/2 rounded-full bg-carmine" style={{ left: `${(mag(R) / (2 * FMAX)) * 100}%` }} />
              </div>
            </div>
          </>
        ) : (
          <>
            <LabeledSlider label={<>{zh ? "倾角" : "angle"} <i>θ</i></>} ariaLabel="θ" value={inc.th} display={`${inc.th.toFixed(0)}°`} min={0} max={60} step={1} onChange={(v) => { cancelAnimationFrame(anim.current); setInc({ ...inc, th: v }); }} />
            <LabeledSlider label={<>{zh ? "质量" : "mass"} <i>m</i></>} ariaLabel="m" value={inc.m} display={`${inc.m.toFixed(0)} kg`} min={1} max={10} step={1} onChange={(v) => setInc({ ...inc, m: v })} />
            <LabeledSlider label={<>{zh ? "动摩擦因数" : "coefficient"} <i>μ</i></>} ariaLabel="μ" value={inc.mu} display={inc.mu.toFixed(2)} min={0} max={1} step={0.05} onChange={(v) => setInc({ ...inc, mu: v })} />
            <Readout
              cols={2}
              cells={[
                { label: zh ? "重力 G = mg" : "weight W = mg", value: `${s.Gw.toFixed(0)} N` },
                { label: zh ? "沿斜面分力 mg sinθ" : "W sinθ", value: `${s.G1.toFixed(1)} N` },
                { label: zh ? "垂直斜面分力 mg cosθ" : "W cosθ", value: `${s.G2.toFixed(1)} N` },
                { label: zh ? "支持力" : "normal force", value: `${s.N.toFixed(1)} N`, tone: "blue" },
                { label: s.slides ? (zh ? "滑动摩擦力" : "friction (sliding)") : zh ? "静摩擦力" : "friction (static)", value: `${s.f.toFixed(1)} N`, tone: "red" },
                { label: zh ? "加速度" : "acceleration", value: `${s.a.toFixed(2)} ${zh ? "m/s²" : "m s⁻²"}` },
              ]}
            />
            <button className="min-h-10 cursor-pointer rounded-md border px-3 text-sm hover:bg-muted" onClick={() => sweepTheta(0, 60)}>
              {zh ? "倾角从 0° 慢慢加到 60°" : "Tilt slowly from 0° to 60°"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
