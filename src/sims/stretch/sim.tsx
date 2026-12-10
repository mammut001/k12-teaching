"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { sci } from "@/lib/utils";

type SMode = "spring" | "wire";
type Arr = "one" | "series" | "parallel";
const KS = { soft: 25, stiff: 60 } as const;
const FLIM = 6; // N per spring: beyond this the spring is permanently stretched

/** Materials (stress in MPa). Ductile metals: linear to σy, work-hardening to σu at εu, necking to break at εb. */
export const MATS = {
  steel: { en: "steel", E: 200e3, sy: 250, su: 400, eu: 0.15, eb: 0.25, kind: "ductile" },
  copper: { en: "copper", E: 120e3, sy: 70, su: 220, eu: 0.3, eb: 0.45, kind: "ductile" },
  glass: { en: "glass", E: 70e3, sy: 50, su: 50, eu: 50 / 70e3, eb: 50 / 70e3, kind: "brittle" },
  rubber: { en: "rubber", E: 2, sy: 0, su: 9, eu: 5, eb: 5, kind: "rubber" },
} as const;
export type Mat = keyof typeof MATS;

/** Loading curve σ(ε) in MPa. */
export function sigma(m: Mat, e: number) {
  const M = MATS[m];
  if (M.kind === "rubber") return 2 * e - 0.9 * e * e + 0.17 * e * e * e; // S-shaped, stiffens at large strain
  const ey = M.sy / M.E;
  if (e <= ey) return M.E * e;
  if (e <= M.eu) return M.sy + (M.su - M.sy) * (1 - Math.exp(-(e - ey) / (0.25 * (M.eu - ey)))) / (1 - Math.exp(-4));
  return M.su - (M.su - 0.8 * M.su) * ((e - M.eu) / (M.eb - M.eu)) ** 2;
}
/** Strain axis "not to scale": the elastic region gets 30% of the width for metals. */
function xmap(m: Mat, e: number) {
  const M = MATS[m];
  if (M.kind !== "ductile") return e / (M.eb * 1.1);
  const ey = M.sy / M.E;
  return e <= ey ? (0.3 * e) / ey : 0.3 + (0.65 * (e - ey)) / (M.eb - ey);
}

function wireState(m: Mat, e: number, emax: number) {
  const M = MATS[m];
  const broken = emax >= M.eb - 1e-12;
  if (broken) return { s: 0, broken, set: 0 };
  if (M.kind === "rubber") {
    // unloading follows a lower curve (hysteresis); no permanent set
    const s = e >= emax ? sigma(m, e) : sigma(m, e) * (0.55 + 0.45 * (e / Math.max(emax, 1e-9)) ** 2);
    return { s, broken, set: 0 };
  }
  const ey = M.sy / M.E;
  if (e >= emax || emax <= ey) return { s: sigma(m, e), broken, set: 0 };
  const smax = sigma(m, emax);
  const set = emax - smax / M.E;
  return { s: Math.max(0, smax - M.E * (emax - e)), broken, set };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, mode: SMode, k: number, arr: Arr, F: number, Fmax: number, mat: Mat, e: number, emax: number) {
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const colW = Math.min(180, W * 0.3);
  const box = { x: colW + 64, y: 34, w: W - colW - 88, h: H - 74 };
  if (mode === "spring") {
    const kEff = arr === "series" ? k / 2 : arr === "parallel" ? 2 * k : k;
    const perSpring = arr === "parallel" ? F / 2 : F;
    const perm = Math.max(0, (Math.max(Fmax, F) / (arr === "parallel" ? 2 : 1) - FLIM) * 0.04); // permanent set per spring, m
    const xOne = (f: number) => (f <= FLIM ? f / k : FLIM / k + (f - FLIM) / (k * 0.35)) + (f < Math.max(Fmax, F) / (arr === "parallel" ? 2 : 1) ? perm : 0);
    const x1 = xOne(perSpring);
    const x = arr === "series" ? 2 * x1 : x1;
    // drawing: ceiling, springs, mass hanger
    const cx = colW / 2 + 16,
      top = 24,
      px = 260; // px per metre
    ctx.fillStyle = C.ink;
    ctx.fillRect(cx - 50, top - 6, 100, 6);
    const coil = (x0: number, y0: number, L: number) => {
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      const n = 12;
      for (let i = 1; i < n * 2; i++) ctx.lineTo(x0 + (i % 2 ? -9 : 9), y0 + (L * i) / (n * 2));
      ctx.lineTo(x0, y0 + L);
      ctx.stroke();
    };
    const L0 = 70;
    let yEnd = 0;
    if (arr === "parallel") {
      coil(cx - 22, top, L0 + x1 * px);
      coil(cx + 22, top, L0 + x1 * px);
      yEnd = top + L0 + x1 * px;
      seg(cx - 28, yEnd, cx + 28, yEnd);
    } else if (arr === "series") {
      coil(cx, top, L0 + x1 * px);
      coil(cx, top + L0 + x1 * px, L0 + x1 * px);
      yEnd = top + 2 * (L0 + x1 * px);
    } else {
      coil(cx, top, L0 + x1 * px);
      yEnd = top + L0 + x1 * px;
    }
    const mh = 14 + F * 3;
    ctx.fillStyle = C.panel;
    ctx.fillRect(cx - 18, yEnd + 6, 36, mh);
    ctx.strokeStyle = C.ink;
    ctx.strokeRect(cx - 18, yEnd + 6, 36, mh);
    seg(cx, yEnd, cx, yEnd + 6);
    txt(`${F.toFixed(1)} N`, cx + 24, yEnd + 6 + mh / 2, C.red, "left", "600 12px " + FF);
    // F–x graph
    const xmaxPlot = 0.9;
    const g = graph(ctx, C, box, [0, 10], [0, xmaxPlot], { xl: "F / N", yl: "extension / m", xs: 2, ys: 0.2, title: "extension against force" });
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    const lim = arr === "parallel" ? 2 * FLIM : FLIM;
    if (lim < 10) seg(g.X(lim), box.y, g.X(lim), box.y + box.h);
    ctx.setLineDash([]);
    if (lim < 10) txt("elastic limit", g.X(lim) + 4, box.y + 14, C.mute, "left", "12px " + FF);
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const f = (Math.max(Fmax, F) * i) / 100;
      const pf = arr === "parallel" ? f / 2 : f;
      const xx = (pf <= FLIM ? pf / k : FLIM / k + (pf - FLIM) / (k * 0.35)) * (arr === "series" ? 2 : 1);
      if (i) ctx.lineTo(g.X(f), g.Y(Math.min(xmaxPlot, xx)));
      else ctx.moveTo(g.X(f), g.Y(xx));
    }
    ctx.stroke();
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(g.X(F), g.Y(Math.min(xmaxPlot, x)), 6, 0, 7);
    ctx.fill();
    txt(`gradient = 1/k = 1/${kEff} m N⁻¹`, box.x + box.w - 8, box.y + box.h - 30, C.ink, "right", "600 12px " + FF);
    return;
  }
  const M = MATS[mat];
  const st = wireState(mat, e, emax);
  // wire drawing
  const cx = colW / 2 + 16,
    top = 24,
    L = H - 150;
  ctx.fillStyle = C.ink;
  ctx.fillRect(cx - 40, top - 6, 80, 6);
  const stretch = M.kind === "rubber" ? Math.min(1.6, e * 0.3) : Math.min(0.9, e * 3);
  const Lw = L * (0.7 + stretch * 0.3);
  ctx.strokeStyle = mat === "copper" ? "#b87333" : mat === "rubber" ? "#555" : mat === "glass" ? "#7fb8d0" : C.mute;
  ctx.lineWidth = mat === "rubber" ? 5 : 2.5;
  if (st.broken) {
    seg(cx, top, cx, top + Lw * 0.55);
    seg(cx, top + Lw * 0.62, cx, top + Lw);
    txt("snapped!", cx + 10, top + Lw * 0.58, C.red, "left", "700 13px " + FF);
  } else seg(cx, top, cx, top + Lw);
  ctx.fillStyle = C.panel;
  ctx.fillRect(cx - 16, top + Lw, 32, 24);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(cx - 16, top + Lw, 32, 24);
  // stress–strain graph
  const smax = M.su * 1.12;
  const g = graph(ctx, C, { ...box }, [0, 1], [0, smax], { xl: M.kind === "ductile" ? "strain (not to scale)" : "strain", yl: "stress / MPa", xs: 2, ys: smax > 300 ? 100 : smax > 100 ? 50 : 10, title: `stress–strain graph: ${M.en}` });
  const X = (ee: number) => box.x + xmap(mat, ee) * box.w;
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  for (let i = 0; i <= 300; i++) {
    const ee = (M.eb * i) / 300;
    if (i) ctx.lineTo(X(ee), g.Y(sigma(mat, ee)));
    else ctx.moveTo(X(ee), g.Y(0));
  }
  ctx.stroke();
  ctx.setLineDash([]);
  // the path actually followed
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  const upto = Math.min(emax, M.eb);
  for (let i = 0; i <= 300; i++) {
    const ee = (upto * i) / 300;
    if (i) ctx.lineTo(X(ee), g.Y(sigma(mat, ee)));
    else ctx.moveTo(X(ee), g.Y(0));
  }
  ctx.stroke();
  if (!st.broken && e < emax) {
    ctx.strokeStyle = C.blue;
    ctx.beginPath();
    ctx.moveTo(X(emax), g.Y(sigma(mat, emax)));
    ctx.lineTo(X(e), g.Y(st.s));
    ctx.stroke();
  }
  if (!st.broken) {
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(X(e), g.Y(st.s), 6, 0, 7);
    ctx.fill();
  }
  if (M.kind === "ductile") {
    const ey = M.sy / M.E;
    txt("limit of proportionality / yield", X(ey) + 6, g.Y(M.sy) + 14, C.mute, "left", "11px " + FF);
    txt("UTS", X(M.eu), g.Y(M.su) - 10, C.mute, "center", "11px " + FF);
  }

}

export type StretchHandle = { go: (o: { mode?: SMode; k?: "soft" | "stiff"; arr?: Arr; F?: number; mat?: Mat; u?: number }) => void };

export function StretchSim({ ref, modes = ["spring", "wire"] }: { ref?: React.Ref<StretchHandle>; modes?: SMode[] }) {
  const [mode, setMode] = React.useState<SMode>(modes[0]);
  const [kk, setKk] = React.useState<"soft" | "stiff">("soft");
  const [arr, setArr] = React.useState<Arr>("one");
  const [F, setF] = React.useState(3);
  const [Fmax, setFmax] = React.useState(3);
  const [mat, setMat] = React.useState<Mat>("steel");
  const [u, setU] = React.useState(0.15); // slider 0..1 along the strain axis
  const [umax, setUmax] = React.useState(0.15);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const k = KS[kk];
  const M = MATS[mat];
  // slider position → strain, using the same not-to-scale mapping as the graph
  const eOf = React.useCallback(
    (x: number) => {
      const m = MATS[mat];
      if (m.kind !== "ductile") return x * m.eb;
      const ey = m.sy / m.E;
      return x <= 0.3 / 0.95 ? (x * 0.95 * ey) / 0.3 : ey + ((x * 0.95 - 0.3) / 0.65) * (m.eb - ey);
    },
    [mat],
  );
  const e = eOf(u),
    emax = eOf(umax);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, mode, k, arr, F, Fmax, mat, e, emax), [mode, k, arr, F, Fmax, mat, e, emax]);
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.mode) setMode(o.mode);
      if (o.k) setKk(o.k);
      if (o.arr) setArr(o.arr);
      if (o.F !== undefined) {
        setF(o.F);
        setFmax(o.F);
      }
      if (o.mat) {
        setMat(o.mat);
        setU(0.15);
        setUmax(0.15);
      }
      if (o.u !== undefined) {
        setU(o.u);
        setUmax(o.u);
      }
      bringIntoView(rootRef.current);
    },
  }));
  const st = wireState(mat, e, emax);
  const A = Math.PI * (0.25e-3) ** 2; // 0.5 mm diameter wire
  const kEff = arr === "series" ? k / 2 : arr === "parallel" ? 2 * k : k;
  const xLin = F / kEff;
  const region = st.broken ? "broken" : M.kind === "rubber" ? (e < emax ? "unloading (hysteresis)" : "loading") : emax <= M.sy / M.E ? "elastic (Hooke’s law)" : e < emax ? `unloading: permanent strain ${sci(st.set, 2)}` : emax < M.eu ? "plastic" : "necking";
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div ref={wrapRef} className="relative h-[clamp(340px,40vw,460px)] overflow-hidden rounded-lg border bg-background">
        <canvas ref={canvasRef} role="img" aria-label={mode === "spring" ? "Springs stretched by a load, with an extension–force graph" : "A wire being stretched, with its stress–strain graph"} className="absolute inset-0 size-full" />
      </div>
      <div className="grid content-start gap-2.5">
        {modes.length > 1 && <Seg label="Experiment" value={mode} onChange={setMode} options={[{ value: "spring", label: "Springs" }, { value: "wire", label: "Stretching a wire" }]} />}
        {mode === "spring" ? (
          <>
            <Seg label="Spring" value={kk} onChange={setKk} options={[{ value: "soft", label: `k = ${KS.soft} N m⁻¹` }, { value: "stiff", label: `k = ${KS.stiff} N m⁻¹` }]} />
            <Seg label="Arrangement" value={arr} onChange={setArr} options={[{ value: "one", label: "one spring" }, { value: "series", label: "two in series" }, { value: "parallel", label: "two in parallel" }]} />
            <LabeledSlider label="load F" ariaLabel="F" value={F} display={`${F.toFixed(1)} N`} min={0} max={10} step={0.5} onChange={(v) => { setF(v); setFmax((m) => Math.max(m, v)); }} />
            <Readout
              cols={2}
              cells={[
                { label: "effective k", value: `${kEff} N m⁻¹`, tone: "blue" },
                { label: "extension (Hooke)", value: `${(xLin * 100).toFixed(1)} cm`, tone: "red" },
                { label: "energy stored ½FΔx", value: `${(0.5 * F * xLin).toFixed(3)} J` },
                { label: "state", value: Fmax / (arr === "parallel" ? 2 : 1) > FLIM ? "past elastic limit" : "elastic" },
              ]}
            />
          </>
        ) : (
          <>
            <Seg label="Material" value={mat} onChange={(m) => { setMat(m); setU(0.1); setUmax(0.1); }} options={(Object.keys(MATS) as Mat[]).map((m) => ({ value: m, label: MATS[m].en }))} />
            <LabeledSlider label="stretch (strain)" ariaLabel="strain" value={u} display={`ε = ${sci(e, 2)}`} min={0} max={1} step={0.005} onChange={(v) => { if (!st.broken) { setU(v); setUmax((m) => Math.max(m, v)); } }} />
            <Readout
              cols={2}
              cells={[
                { label: "stress σ", value: `${st.s.toFixed(1)} MPa`, tone: "red" },
                { label: "strain ε", value: sci(e, 2), tone: "blue" },
                { label: "tension (0.5 mm wire)", value: `${(st.s * 1e6 * A).toFixed(1)} N` },
                { label: "Young modulus (linear part)", value: M.kind === "rubber" ? "not constant" : `${(M.E / 1000).toFixed(0)} GPa` },
              ]}
            />
            <p className="text-sm">{region}</p>
            <button className="justify-self-start text-sm text-prussian underline" onClick={() => { setU(0); setUmax(0); }}>
              Use a new wire
            </button>
          </>
        )}
      </div>
    </div>
  );
}
