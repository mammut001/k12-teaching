"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { localPoint } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

export type RMode = "two" | "slit" | "double" | "grating";
export const NSLIT = 5;
type L = "zh" | "ial";
export type RCfg = { lam: number; d: number; a: number; g: number; view: "wave" | "int"; px: number; py: number };
const NX = 200;
const BAR = 0.3; // x of the barrier
const SCREEN = 0.97;

type Field = { re: Float32Array; im: Float32Array; ny: number; aspect: number; scale: number; srcs: { x: number; y: number }[]; walls: [number, number][] };

function rgb(c: string): [number, number, number] {
  const m = c.match(/\d+(\.\d+)?/g);
  return m ? [+m[0], +m[1], +m[2]] : [0, 0, 0];
}
/** Wavelength (in our units 0.04–0.15) to a rough spectral colour, for the double-slit "light" view. */
function lamColor(lam: number): [number, number, number] {
  const u = (lam - 0.04) / 0.11; // 0 → violet, 1 → red
  const stops: [number, [number, number, number]][] = [
    [0, [120, 60, 220]],
    [0.3, [40, 110, 230]],
    [0.5, [30, 170, 80]],
    [0.7, [220, 190, 30]],
    [1, [220, 40, 40]],
  ];
  for (let i = 1; i < stops.length; i++)
    if (u <= stops[i][0]) {
      const [a, ca] = stops[i - 1],
        [b, cb] = stops[i];
      const f = (u - a) / (b - a);
      return [0, 1, 2].map((j) => ca[j] + (cb[j] - ca[j]) * f) as [number, number, number];
    }
  return stops[stops.length - 1][1];
}

function compute(mode: RMode, c: RCfg, aspect: number): Field {
  const ny = Math.max(40, Math.round(NX * aspect));
  const re = new Float32Array(NX * ny),
    im = new Float32Array(NX * ny);
  const k = (2 * Math.PI) / c.lam;
  const cy = aspect / 2;
  let srcs: { x: number; y: number; ph: number; w: number }[] = [];
  const walls: [number, number][] = [];
  if (mode === "two") srcs = [{ x: 0.12, y: cy - c.d / 2, ph: 0, w: 1 }, { x: 0.12, y: cy + c.d / 2, ph: 0, w: 1 }];
  else {
    const narrow = (y: number): [number, number] => [y - 0.006, y + 0.006];
    const gaps: [number, number][] =
      mode === "slit"
        ? [[cy - c.a / 2, cy + c.a / 2]]
        : mode === "double"
          ? [narrow(cy - c.d / 2), narrow(cy + c.d / 2)]
          : Array.from({ length: NSLIT }, (_, i) => narrow(cy + (i - (NSLIT - 1) / 2) * c.g));
    const ph0 = -k * BAR;
    for (const [y0, y1] of gaps) {
      const n = Math.max(3, Math.ceil(((y1 - y0) / c.lam) * 6));
      for (let i = 0; i < n; i++) srcs.push({ x: BAR, y: y0 + ((i + 0.5) * (y1 - y0)) / n, ph: ph0, w: 1 / n });
    }
    let y = 0;
    for (const [y0, y1] of gaps) {
      walls.push([y, y0]);
      y = y1;
    }
    walls.push([y, aspect]);
  }
  let M = 0;
  for (let j = 0; j < ny; j++) {
    const y = ((j + 0.5) / ny) * aspect;
    for (let i = 0; i < NX; i++) {
      const x = (i + 0.5) / NX;
      let a = 0,
        b = 0;
      if (mode !== "two" && x < BAR) {
        a = Math.cos(-k * x);
        b = Math.sin(-k * x);
      } else {
        for (const s of srcs) {
          const r = Math.hypot(x - s.x, y - s.y) + 1e-3;
          const amp = s.w / Math.pow(r, 0.35);
          a += amp * Math.cos(s.ph - k * r);
          b += amp * Math.sin(s.ph - k * r);
        }
      }
      const id = j * NX + i;
      re[id] = a;
      im[id] = b;
      if (x > (mode === "two" ? 0.2 : BAR + 0.08)) M = Math.max(M, Math.hypot(a, b));
    }
  }
  // the plane wave on the left already has amplitude 1; scale the right-hand side to match
  if (mode !== "two")
    for (let id = 0; id < re.length; id++) {
      const x = ((id % NX) + 0.5) / NX;
      if (x >= BAR) {
        re[id] /= M;
        im[id] /= M;
      }
    }
  return { re, im, ny, aspect, scale: mode === "two" ? 1 / M : 1, srcs: mode === "two" ? srcs : [], walls };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, mode: RMode, c: RCfg, F: Field | null, off: HTMLCanvasElement | null, t: number, lang: L) {
  const zh = lang === "zh";
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  if (!F || !off) return;
  const s = W; // px per world unit
  const bg = rgb(C.bg),
    hi = mode === "double" || mode === "grating" ? lamColor(c.lam) : rgb(C.blue),
    lo = rgb(C.ink);
  off.width = NX;
  off.height = F.ny;
  const octx = off.getContext("2d")!;
  const img = octx.createImageData(NX, F.ny);
  const w = 2 * Math.PI * 0.8 * t;
  const cw = Math.cos(w),
    sw = Math.sin(w);
  for (let id = 0; id < F.re.length; id++) {
    let v: number;
    if (c.view === "int") v = Math.min(1, Math.hypot(F.re[id], F.im[id]) * F.scale * 0.85);
    else v = Math.max(-1, Math.min(1, (F.re[id] * cw + F.im[id] * sw) * F.scale));
    const o = id * 4;
    const tgt = v >= 0 ? hi : lo,
      f = c.view === "int" ? v : Math.abs(v) * (v >= 0 ? 0.85 : 0.35);
    img.data[o] = bg[0] + (tgt[0] - bg[0]) * f;
    img.data[o + 1] = bg[1] + (tgt[1] - bg[1]) * f;
    img.data[o + 2] = bg[2] + (tgt[2] - bg[2]) * f;
    img.data[o + 3] = 255;
  }
  octx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(off, 0, 0, W, H);
  // barrier
  ctx.fillStyle = C.ink;
  for (const [y0, y1] of F.walls) ctx.fillRect(BAR * s - 3, y0 * s, 6, (y1 - y0) * s);
  for (const p of F.srcs) {
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(p.x * s, p.y * s, 5, 0, 7);
    ctx.fill();
  }
  if (mode === "two") {
    const P = { x: c.px, y: c.py * F.aspect };
    const r1 = Math.hypot(P.x - F.srcs[0].x, P.y - F.srcs[0].y),
      r2 = Math.hypot(P.x - F.srcs[1].x, P.y - F.srcs[1].y);
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    seg(F.srcs[0].x * s, F.srcs[0].y * s, P.x * s, P.y * s);
    seg(F.srcs[1].x * s, F.srcs[1].y * s, P.x * s, P.y * s);
    ctx.setLineDash([]);
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(P.x * s, P.y * s, 7, 0, 7);
    ctx.fill();
    const n = Math.abs(r1 - r2) / c.lam;
    const frac = n - Math.floor(n);
    const word = frac < 0.12 || frac > 0.88 ? (zh ? "加强" : "constructive") : Math.abs(frac - 0.5) < 0.12 ? (zh ? "减弱" : "destructive") : "";
    txt(`P: ${zh ? "路程差" : "path difference"} = ${n.toFixed(2)}λ ${word}`, P.x * s + 12, P.y * s - 14, C.red, "left", "600 13px " + FF);
    txt(zh ? "拖动红点 P" : "drag P", 10, 16, C.mute, "left", "12px " + FF);
  }
  if (mode === "double") {
    // intensity on the screen
    const xs = SCREEN * s;
    ctx.fillStyle = C.bg;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(xs - 70, 0, 70, H);
    ctx.globalAlpha = 1;
    const i0 = Math.min(NX - 1, Math.floor(SCREEN * NX));
    let mx = 0;
    const I: number[] = [];
    for (let j = 0; j < F.ny; j++) {
      const id = j * NX + i0;
      const v = F.re[id] ** 2 + F.im[id] ** 2;
      I.push(v);
      mx = Math.max(mx, v);
    }
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    I.forEach((v, j) => {
      const y = ((j + 0.5) / F.ny) * F.aspect * s;
      const x = xs - 4 - (v / mx) * 60;
      if (j) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.fillRect(xs, 0, 4, H);
    txt(zh ? "光屏上的亮度" : "intensity on the screen", xs - 8, 14, C.ink, "right", "600 12px " + FF);
  }
  if (mode === "grating") {
    // far-field intensity against angle: (sin Nβ / N sin β)², β = π d sinθ / λ
    const x1 = W - 8,
      wbox = 96,
      x0 = x1 - wbox,
      T = 70;
    ctx.fillStyle = C.bg;
    ctx.globalAlpha = 0.9;
    ctx.fillRect(x0 - 34, 0, wbox + 42, H);
    ctx.globalAlpha = 1;
    const Y = (deg: number) => H / 2 + (deg / T) * (H / 2 - 22);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    for (const dg of [-60, -30, 0, 30, 60]) {
      seg(x0, Y(dg), x1, Y(dg));
      txt(`${dg}°`, x0 - 4, Y(dg), C.mute, "right", "11px " + FF);
    }
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let k = 0; k <= 600; k++) {
      const deg = -T + (2 * T * k) / 600;
      const b = (Math.PI * c.g * Math.sin((deg * Math.PI) / 180)) / c.lam;
      const sb = Math.sin(b);
      const I = Math.abs(sb) < 1e-6 ? 1 : (Math.sin(NSLIT * b) / (NSLIT * sb)) ** 2;
      const x = x0 + I * wbox;
      if (k) ctx.lineTo(x, Y(deg));
      else ctx.moveTo(x, Y(deg));
    }
    ctx.stroke();
    txt(zh ? "远处的亮度–角度" : "intensity vs angle", x1, 12, C.ink, "right", "600 12px " + FF);
  }
}

export type RippleHandle = { go: (o: { mode?: RMode; c?: Partial<RCfg> }) => void };

export function RippleSim({ ref, lang = "zh", modes = ["two", "slit", "double"] }: { ref?: React.Ref<RippleHandle>; lang?: L; modes?: RMode[] }) {
  const zh = lang === "zh";
  const [mode, setMode] = React.useState<RMode>(modes[0]);
  const [c, setC] = React.useState<RCfg>({ lam: 0.07, d: 0.2, a: 0.1, g: 0.09, view: "wave", px: 0.75, py: 0.62 });
  const [t, setT] = React.useState(0);
  const [aspect, setAspect] = React.useState(0.55);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const offRef = React.useRef<HTMLCanvasElement | null>(null);
  const dragging = React.useRef(false);
  const F = React.useMemo(() => compute(mode, c, aspect), [mode, c.lam, c.d, c.a, c.g, aspect]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    offRef.current = document.createElement("canvas");
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      setT((x) => x + d);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const { wrapRef, canvasRef, size } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, mode, c, F, offRef.current, t, lang), [mode, c, F, t, lang]);
  const a2 = size.w ? size.h / size.w : aspect;
  if (Math.abs(a2 - aspect) > 0.01) setAspect(a2);
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.mode) setMode(o.mode);
      if (o.c) setC((p) => ({ ...p, ...o.c }));
      bringIntoView(rootRef.current);
    },
  }));
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragging.current || mode !== "two") return;
    const p = localPoint(e, e.currentTarget);
    setC((x) => ({ ...x, px: Math.max(0.15, Math.min(0.98, p.x / size.w)), py: Math.max(0.02, Math.min(0.98, p.y / size.h)) }));
  };
  const labels: Record<RMode, string> = zh ? { two: "两个波源（干涉）", slit: "单缝（衍射）", double: "双缝干涉", grating: "光栅（多缝）" } : { two: "Two sources", slit: "Single gap (diffraction)", double: "Double slit", grating: `Grating (${NSLIT} slits)` };
  const unit = zh ? "格" : "units";
  const cells: { label: React.ReactNode; value: string; tone?: "red" | "blue" }[] =
    mode === "slit"
      ? [
          { label: zh ? "缝宽 / 波长" : "gap ÷ wavelength", value: (c.a / c.lam).toFixed(1), tone: "red" },
          { label: zh ? "衍射" : "diffraction", value: c.a / c.lam < 1.6 ? (zh ? "很明显" : "strong") : c.a / c.lam < 4 ? (zh ? "较明显" : "noticeable") : zh ? "不明显" : "slight" },
        ]
      : mode === "grating"
        ? [
            { label: zh ? "缝间距 d" : "slit spacing d", value: `${c.g.toFixed(2)} ${unit}`, tone: "blue" },
            { label: zh ? "一级亮纹 sinθ = λ/d" : "first order: sin θ = λ/d", value: `θ = ${((Math.asin(Math.min(1, c.lam / c.g)) * 180) / Math.PI).toFixed(1)}°`, tone: "red" },
          ]
        : mode === "double"
        ? [
            { label: zh ? "条纹间距 Δx ≈ lλ/d" : "fringe spacing ≈ λD/s", value: `${(((SCREEN - BAR) * c.lam) / c.d).toFixed(3)} ${unit}`, tone: "red" },
            { label: zh ? "双缝间距 d" : "slit separation s", value: `${c.d.toFixed(2)} ${unit}`, tone: "blue" },
          ]
        : [
            { label: zh ? "波源间距 / 波长" : "separation ÷ wavelength", value: (c.d / c.lam).toFixed(1), tone: "blue" },
            { label: zh ? "λ" : "λ", value: `${c.lam.toFixed(3)} ${unit}`, tone: "red" },
          ];
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(300px,36vw,440px)] overflow-hidden rounded-lg border bg-background">
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              dragging.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              move(e);
            }}
            onPointerMove={move}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
            role="img"
            aria-label={zh ? "水波槽俯视图" : "Ripple tank seen from above"}
            className={mode === "two" ? "absolute inset-0 size-full touch-none" : "absolute inset-0 size-full"}
          />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {zh ? "水波槽俯视图：彩色是波峰，灰色是波谷。「强度」视图显示振动的强弱（时间平均），颜色越深振动越强。" : "Ripple tank from above: coloured = crest, grey = trough. The intensity view shows how strongly each point oscillates; deeper colour means larger amplitude."}
        </p>
      </div>
      <div className="grid content-start gap-2.5">
        {modes.length > 1 && <Seg label={zh ? "实验" : "Set-up"} value={mode} onChange={setMode} options={modes.map((m) => ({ value: m, label: labels[m] }))} />}
        <Seg label={zh ? "显示" : "View"} value={c.view} onChange={(view) => setC({ ...c, view })} options={[{ value: "wave", label: zh ? "瞬时波形" : "waves" }, { value: "int", label: zh ? "强度" : "intensity" }]} />
        <LabeledSlider label={zh ? "波长 λ" : "wavelength λ"} ariaLabel="lambda" value={c.lam} display={`${c.lam.toFixed(3)}`} min={0.04} max={0.15} step={0.005} onChange={(lam) => setC({ ...c, lam })} />
        {mode === "grating" ? (
          <LabeledSlider label={zh ? "缝间距 d" : "slit spacing d"} ariaLabel="g" value={c.g} display={`${c.g.toFixed(2)}`} min={0.05} max={0.1} step={0.005} onChange={(g) => setC({ ...c, g })} />
        ) : mode === "slit" ? (
          <LabeledSlider label={zh ? "缝宽 a" : "gap width"} ariaLabel="a" value={c.a} display={`${c.a.toFixed(2)}`} min={0.04} max={0.4} step={0.01} onChange={(a) => setC({ ...c, a })} />
        ) : (
          <LabeledSlider label={mode === "two" ? (zh ? "两波源间距" : "source separation") : zh ? "双缝间距 d" : "slit separation"} ariaLabel="d" value={c.d} display={`${c.d.toFixed(2)}`} min={0.06} max={0.4} step={0.01} onChange={(d) => setC({ ...c, d })} />
        )}
        <Readout cols={2} cells={cells} />
      </div>
    </div>
  );
}
