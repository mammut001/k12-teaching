"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg, Toggles } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, sig } from "../_kit";

/* ---------------- 能量图 ---------------- */
/** Ea must stay above both ends of the curve. */
export const effEa = (Ea: number, dH: number) => Math.max(Ea, dH + 20, 20);
const eaCat = (Ea: number, dH: number) => Math.max(Ea * 0.6, dH + 10, 10);

function drawProfile(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, dH: number, Ea: number, cat: boolean) {
  const { txt, seg, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const L = 60,
    R = 20,
    T = 30,
    B = 40;
  const top = Math.max(Ea, 60) + 30,
    bot = Math.min(0, dH) - 40;
  const Y = (e: number) => T + ((top - e) / (top - bot)) * (H - T - B);
  const X = (s: number) => L + s * (W - L - R);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  seg(L, T - 10, L, H - B);
  seg(L, H - B, W - R, H - B);
  txt("能量", L - 8, T - 14, C.mute, "right");
  txt("反应过程", W - R, H - B + 18, C.mute, "right");
  // reactants flat, a cosine rise to exactly Ea at s = 0.5, a cosine fall to ΔH, products flat
  const energy = (s: number, ea: number) =>
    s <= 0.22 ? 0 : s >= 0.78 ? dH : s <= 0.5 ? (ea * (1 - Math.cos((Math.PI * (s - 0.22)) / 0.28))) / 2 : dH + ((ea - dH) * (1 + Math.cos((Math.PI * (s - 0.5)) / 0.28))) / 2;
  const curve = (ea: number, col: string, dash: number[]) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.6;
    ctx.setLineDash(dash);
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const s = i / 200;
      if (i) ctx.lineTo(X(s), Y(energy(s, ea)));
      else ctx.moveTo(X(s), Y(energy(s, ea)));
    }
    ctx.stroke();
    ctx.setLineDash([]);
  };
  curve(Ea, C.red, []);
  if (cat) curve(eaCat(Ea, dH), C.blue, [7, 5]);
  const pk = { e: Ea, s: 0.5 };
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);
  seg(X(0.05), Y(0), X(0.95), Y(0));
  seg(X(0.6), Y(dH), X(0.95), Y(dH));
  seg(X(pk.s) - 60, Y(pk.e), X(pk.s) + 40, Y(pk.e));
  ctx.setLineDash([]);
  txt("反应物", X(0.11), Y(0) - 14, C.ink, "center", "600 13px " + FF);
  txt("生成物", X(0.89), Y(dH) - 14, C.ink, "center", "600 13px " + FF);
  // Ea arrow (reactants → peak) and ΔH arrow (reactants → products)
  const ax = X(pk.s) - 46;
  arrow(ax, Y(0), ax, Y(pk.e), C.red, 1.8);
  txt(`Ea = ${Math.round(pk.e)}`, ax - 6, (Y(0) + Y(pk.e)) / 2, C.red, "right", "600 13px " + FF);
  const hx = X(0.92);
  arrow(hx, Y(0), hx, Y(dH), dH < 0 ? C.blue : C.red, 1.8);
  txt(`ΔH = ${dH > 0 ? "+" : ""}${dH}`, hx - 8, (Y(0) + Y(dH)) / 2, dH < 0 ? C.blue : C.red, "right", "600 13px " + FF);
  const bx = X(pk.s) + 34;
  arrow(bx, Y(dH), bx, Y(pk.e), alpha(C.ink, 0.6), 1.4);
  txt(`Ea′ = ${Math.round(pk.e - dH)}`, bx + 6, (Y(dH) + Y(pk.e)) / 2, C.mute, "left", "12px " + FF);
  if (cat) txt("加催化剂：活化能降低，ΔH 不变", X(0.5), T - 6, C.blue, "center", "600 13px " + FF);
}

/* ---------------- 盖斯定律 ---------------- */
type Eq = { s: Record<string, number>; dH: number };
type Prob = { target: Record<string, number>; given: Eq[]; levels: [string, number][]; answer: number };
export const PROBS: Prob[] = [
  {
    target: { "C(s)": -1, "O₂(g)": -0.5, "CO(g)": 1 },
    given: [
      { s: { "C(s)": -1, "O₂(g)": -1, "CO₂(g)": 1 }, dH: -393.5 },
      { s: { "CO(g)": -1, "O₂(g)": -0.5, "CO₂(g)": 1 }, dH: -283.0 },
    ],
    levels: [
      ["C(s) + O₂(g)", 0],
      ["CO(g) + ½O₂(g)", -110.5],
      ["CO₂(g)", -393.5],
    ],
    answer: -110.5,
  },
  {
    target: { "C(s)": -1, "H₂(g)": -2, "CH₄(g)": 1 },
    given: [
      { s: { "C(s)": -1, "O₂(g)": -1, "CO₂(g)": 1 }, dH: -393.5 },
      { s: { "H₂(g)": -1, "O₂(g)": -0.5, "H₂O(l)": 1 }, dH: -285.8 },
      { s: { "CH₄(g)": -1, "O₂(g)": -2, "CO₂(g)": 1, "H₂O(l)": 2 }, dH: -890.3 },
    ],
    levels: [
      ["C(s) + 2H₂(g) + 2O₂(g)", 0],
      ["CH₄(g) + 2O₂(g)", -74.8],
      ["CO₂(g) + 2H₂O(l)", -965.1],
    ],
    answer: -74.8,
  },
];

const frac = (k: number) => (Math.abs(k - 0.5) < 1e-9 ? "½" : Math.abs(k - 1.5) < 1e-9 ? "3/2" : Math.abs(k - 1) < 1e-9 ? "" : String(sig(k)));
export function eqText(s: Record<string, number>) {
  const L = Object.entries(s).filter(([, k]) => k < -1e-9);
  const Rr = Object.entries(s).filter(([, k]) => k > 1e-9);
  const side = (xs: [string, number][]) => xs.map(([f, k]) => frac(Math.abs(k)) + f).join(" + ") || "0";
  return `${side(L)} = ${side(Rr)}`;
}
export function combine(p: Prob, ks: number[]) {
  const s: Record<string, number> = {};
  let dH = 0;
  p.given.forEach((g, i) => {
    dH += ks[i] * g.dH;
    for (const [f, k] of Object.entries(g.s)) s[f] = (s[f] ?? 0) + ks[i] * k;
  });
  for (const f of Object.keys(s)) if (Math.abs(s[f]) < 1e-9) delete s[f];
  const keys = new Set([...Object.keys(s), ...Object.keys(p.target)]);
  const ok = [...keys].every((f) => Math.abs((s[f] ?? 0) - (p.target[f] ?? 0)) < 1e-9);
  return { s, dH, ok };
}

function drawHess(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, p: Prob, solved: boolean) {
  const { txt, seg, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const T = 40,
    B = 30;
  const lo = p.levels[2][1];
  const Y = (e: number) => T + (e / lo) * (H - T - B);
  const x0 = W * 0.08,
    x1 = W * 0.92;
  p.levels.forEach(([lab, e], i) => {
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.5;
    const a = i === 1 ? W * 0.42 : x0,
      b = i === 1 ? x1 : W * 0.58;
    seg(a, Y(e), b, Y(e));
    txt(lab, (a + b) / 2, Y(e) - 12, C.ink, "center", "600 13px " + FF);
  });
  const xa = W * 0.22,
    xb = W * 0.7;
  arrow(xa, Y(0), xa, Y(lo), C.red, 2);
  txt(`ΔH = ${p.levels[2][1]} kJ·mol⁻¹`, xa + 8, (Y(0) + Y(lo)) / 2, C.red, "left", "13px " + FF);
  arrow(xb, Y(p.levels[1][1]), xb, Y(lo), C.blue, 2);
  txt(`${sig(p.levels[1][1] - lo, 4)} kJ·mol⁻¹`, xb + 8, (Y(p.levels[1][1]) + Y(lo)) / 2, C.blue, "left", "13px " + FF);
  ctx.setLineDash(solved ? [] : [6, 5]);
  arrow(W * 0.5, Y(0), W * 0.5, Y(p.levels[1][1]), solved ? C.ink : C.mute, 2);
  ctx.setLineDash([]);
  txt(solved ? `目标 ΔH = ${p.answer} kJ·mol⁻¹` : "目标 ΔH = ?", W * 0.5 + 8, Y(p.levels[1][1] / 2), solved ? C.ink : C.mute, "left", "600 13px " + FF);
  txt("焓 H（示意）", 8, 16, C.mute, "left", "12px " + FF);
}

export type RxyHandle = { profile: (dH: number, Ea: number, cat: boolean) => void; hess: (pi: number, solve: boolean) => void };

export function RxySim({ ref }: { ref?: React.Ref<RxyHandle> }) {
  const [mode, setMode] = React.useState<"profile" | "hess">("profile");
  const [dH, setDH] = React.useState(-120);
  const [Ea, setEa] = React.useState(150);
  const [cat, setCat] = React.useState(false);
  const [pi, setPi] = React.useState(0);
  const [ks, setKs] = React.useState<number[]>([0, 0, 0]);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const p = PROBS[pi];
  const comb = combine(p, ks);
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => (mode === "profile" ? drawProfile(ctx, W, H, C, dH, effEa(Ea, dH), cat) : drawHess(ctx, W, H, C, p, comb.ok)),
    [mode, dH, Ea, cat, pi, comb.ok],
  );
  React.useImperativeHandle(ref, () => ({
    profile(h, e, c) {
      setMode("profile");
      setDH(h);
      setEa(e);
      setCat(c);
      bringIntoView(rootRef.current);
    },
    hess(i, solve) {
      setMode("hess");
      setPi(i);
      setKs(solve ? (i === 0 ? [1, -1, 0] : [1, 2, -1]) : [0, 0, 0]);
      bringIntoView(rootRef.current);
    },
  }));
  const step = (i: number, d: number) => setKs(ks.map((k, j) => (j === i ? Math.max(-2, Math.min(2, k + d)) : k)));
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(340px,36vw,420px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={mode === "profile" ? "反应过程能量图，标出活化能和反应热" : "盖斯定律焓变示意图"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {mode === "profile" ? "单位 kJ·mol⁻¹。Ea 是正反应活化能，Ea′ 是逆反应活化能，ΔH = Ea − Ea′。" : "数据为 25 ℃、101 kPa 下的标准值。按“×1”“×(−1)”等系数把已知方程式相加，凑出目标方程式。"}
        </p>
      </div>
      <div className="grid content-start gap-3">
        <Seg value={mode} onChange={setMode} options={[{ value: "profile", label: "能量图" }, { value: "hess", label: "盖斯定律" }]} />
        {mode === "profile" ? (
          <>
            <LabeledSlider label="反应热 ΔH" ariaLabel="反应热" value={dH} display={`${dH > 0 ? "+" : ""}${dH} kJ·mol⁻¹`} min={-300} max={200} step={10} onChange={setDH} />
            <LabeledSlider label="正反应活化能 Ea" ariaLabel="活化能" value={Ea} display={`${Ea} kJ·mol⁻¹`} min={40} max={300} step={10} onChange={setEa} />
            <Toggles value={{ cat }} onChange={(_, on) => setCat(on)} items={[{ key: "cat", label: "加催化剂" }]} />
            <Readout
              cells={[
                { label: "类型", value: dH < 0 ? "放热反应" : dH > 0 ? "吸热反应" : "—", tone: dH < 0 ? "blue" : "red" },
                { label: "Ea′（逆）", value: `${effEa(Ea, dH) - dH}` },
                { label: "催化后 Ea", value: cat ? `${Math.round(eaCat(effEa(Ea, dH), dH))}` : "—", tone: "blue" },
              ]}
            />
          </>
        ) : (
          <>
            <Seg
              label="题目"
              value={pi}
              onChange={(i) => {
                setPi(i);
                setKs([0, 0, 0]);
              }}
              options={[{ value: 0, label: "C → CO" }, { value: 1, label: "C + H₂ → CH₄" }]}
            />
            <div className="rounded-lg bg-panel p-3 text-[15px]">
              <p className="text-sm text-muted-foreground">目标</p>
              <p className="font-semibold">{eqText(p.target)}　ΔH = ?</p>
            </div>
            {p.given.map((g, i) => (
              <div key={i} className="rounded-lg border p-2.5 text-sm">
                <p>
                  {"①②③"[i]} {eqText(g.s)}
                </p>
                <p className="text-muted-foreground">ΔH = {g.dH} kJ·mol⁻¹</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <Button variant="outline" size="sm" className="w-10 font-normal" onClick={() => step(i, -1)} aria-label="系数减一">
                    −
                  </Button>
                  <b className="w-14 text-center tabular-nums">×{sig(ks[i])}</b>
                  <Button variant="outline" size="sm" className="w-10 font-normal" onClick={() => step(i, 1)} aria-label="系数加一">
                    +
                  </Button>
                </div>
              </div>
            ))}
            <div className={`rounded-lg p-3 text-[15px] ${comb.ok ? "bg-ok/15" : "bg-panel"}`}>
              <p className="text-sm text-muted-foreground">相加的结果</p>
              <p className="font-semibold">{Object.keys(comb.s).length ? eqText(comb.s) : "（先调系数）"}</p>
              <p>ΔH = {sig(comb.dH, 5)} kJ·mol⁻¹</p>
              <p className={comb.ok ? "text-ok" : "text-muted-foreground"}>{comb.ok ? "和目标方程式一致！" : "还没凑出目标方程式。"}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
