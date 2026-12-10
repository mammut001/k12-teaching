"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

type L = "zh" | "ial";
type QMode = "photo" | "levels";
export const METALS = {
  cs: { zh: "铯", en: "caesium", phi: 1.9 },
  na: { zh: "钠", en: "sodium", phi: 2.29 },
  ca: { zh: "钙", en: "calcium", phi: 3.2 },
  zn: { zh: "锌", en: "zinc", phi: 4.3 },
} as const;
export type Metal = keyof typeof METALS;
export const HC = 1240; // eV nm (h c / e)
export const En = (n: number) => -13.6 / (n * n);

/** Rough visible colour for a wavelength in nm (grey outside 380–750). */
export function specColor(nm: number) {
  if (nm < 380 || nm > 750) return "#8a8f98";
  const stops: [number, [number, number, number]][] = [
    [380, [120, 0, 200]],
    [440, [40, 60, 255]],
    [490, [0, 190, 220]],
    [520, [40, 200, 60]],
    [580, [240, 220, 0]],
    [620, [255, 120, 0]],
    [750, [210, 0, 0]],
  ];
  for (let i = 1; i < stops.length; i++)
    if (nm <= stops[i][0]) {
      const [a, ca] = stops[i - 1],
        [b, cb] = stops[i];
      const f = (nm - a) / (b - a);
      const c = [0, 1, 2].map((j) => Math.round(ca[j] + (cb[j] - ca[j]) * f));
      return `rgb(${c[0]},${c[1]},${c[2]})`;
    }
  return "rgb(210,0,0)";
}

type Dot = { x: number; y: number; vx: number; vy: number; kind: "ph" | "e" };

function drawPhoto(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, lam: number, I: number, metal: Metal, Vs: number, dots: Dot[], lang: L) {
  const zh = lang === "zh";
  const { txt, seg } = makePen(ctx, C);
  const E = HC / lam,
    phi = METALS[metal].phi,
    KE = E - phi;
  const tubeW = Math.min(W * 0.55, 380);
  const x0 = 20,
    y0 = 20,
    th = H * 0.64;
  // vacuum tube
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x0 + 40, y0, tubeW, th, 30);
  ctx.stroke();
  const plateX = x0 + 80,
    collX = x0 + tubeW;
  ctx.fillStyle = C.mute;
  ctx.fillRect(plateX - 8, y0 + 30, 8, th - 60);
  ctx.fillStyle = C.ink;
  ctx.fillRect(collX - 4, y0 + 40, 4, th - 80);
  txt(zh ? METALS[metal].zh : METALS[metal].en, plateX - 4, y0 + th - 14, C.ink, "center", "600 12px " + FF);
  // light beam
  const col = specColor(lam);
  ctx.fillStyle = col;
  ctx.globalAlpha = 0.12 + 0.25 * I;
  ctx.beginPath();
  ctx.moveTo(x0, y0 - 6);
  ctx.lineTo(plateX - 8, y0 + 40);
  ctx.lineTo(plateX - 8, y0 + th - 40);
  ctx.lineTo(x0, y0 + 30);
  ctx.fill();
  ctx.globalAlpha = 1;
  for (const d of dots) {
    ctx.fillStyle = d.kind === "ph" ? col : C.blue;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.kind === "ph" ? 3 : 2.6, 0, 7);
    ctx.fill();
  }
  // circuit: reverse voltage
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.2;
  seg(plateX - 4, y0 + th, plateX - 4, y0 + th + 34);
  seg(collX - 2, y0 + th, collX - 2, y0 + th + 34);
  seg(plateX - 4, y0 + th + 34, collX - 2, y0 + th + 34);
  txt(`${zh ? "反向电压" : "stopping p.d."} ${Vs.toFixed(2)} V`, (plateX + collX) / 2, y0 + th + 22, C.ink, "center", "600 12px " + FF);
  // KEmax vs f graph
  const box = { x: x0 + tubeW + 90, y: y0 + 14, w: W - (x0 + tubeW + 90) - 16, h: th - 10 };
  if (box.w > 120) {
    const fmax = 1.6; // ×10¹⁵ Hz
    const g = graph(ctx, C, box, [0, fmax], [0, 4], { xl: zh ? "ν / 10¹⁵ Hz" : "f / 10¹⁵ Hz", yl: "E_k max / eV", xs: 0.4, ys: 1, title: zh ? "最大初动能–频率" : "max KE against frequency" });
    const f0 = phi / 4.136;
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 2;
    seg(g.X(f0), g.Y(0), g.X(fmax), g.Y((fmax - f0) * 4.136));
    const f = E / 4.136;
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(g.X(Math.min(fmax, f)), g.Y(Math.max(0, KE)), 5, 0, 7);
    ctx.fill();
    txt(zh ? "斜率 = h" : "gradient = h", g.X(fmax) - 4, g.Y((fmax - f0) * 4.136) + 14, C.red, "right", "11px " + FF);
  }
  const msg = KE <= 0 ? (zh ? "光子能量小于逸出功：没有光电子，光再强也没有" : "Photon energy below the work function: no electrons, however bright") : Vs >= KE ? (zh ? "反向电压足够大：光电子都被拉回，电流为零" : "The stopping p.d. turns every electron back: current is zero") : zh ? "有光电子到达阳极，形成光电流" : "Photoelectrons reach the collector: there is a current";
  txt(msg, 12, H - 14, KE <= 0 || Vs >= KE ? C.red : C.ink, "left", "600 13px " + FF);
}

function drawLevels(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, up: number, low: number, lang: L) {
  const zh = lang === "zh";
  const { txt, seg, arrow } = makePen(ctx, C);
  const x0 = 70,
    x1 = Math.min(W * 0.55, 420),
    top = 30,
    bot = H - 110;
  // stretch the upper levels: a square-root mapping keeps n = 4, 5, 6 apart
  const Ym = (E: number) => top + Math.sqrt(-E / 13.6) * (bot - top);
  for (let n = 1; n <= 6; n++) {
    const y = Ym(En(n));
    ctx.strokeStyle = n === up || n === low ? C.ink : C.mute;
    ctx.lineWidth = n === up || n === low ? 2 : 1;
    seg(x0, y, x1, y);
    txt(`n = ${n}`, x0 - 8, y, C.ink, "right", "12px " + FF);
    txt(`${En(n).toFixed(2)} eV`, x1 + 6, y, C.mute, "left", "11px " + FF);
  }
  seg(x0, Ym(0), x1, Ym(0));
  txt("n = ∞", x0 - 8, Ym(0), C.mute, "right", "11px " + FF);
  const dE = En(up) - En(low),
    lam = HC / dE;
  const col = specColor(lam);
  arrow((x0 + x1) / 2, Ym(En(up)), (x0 + x1) / 2, Ym(En(low)), col === "#8a8f98" ? C.ink : col, 3);
  txt(`${zh ? "放出光子" : "photon"} ${dE.toFixed(2)} eV, λ = ${lam.toFixed(0)} nm`, (x0 + x1) / 2 + 10, (Ym(En(up)) + Ym(En(low))) / 2, C.ink, "left", "600 12px " + FF);
  // spectrum strip 380–750 nm with all lines ending on `low`
  const sx0 = 40,
    sx1 = W - 30,
    sy = H - 70;
  const SX = (nm: number) => sx0 + ((nm - 350) / (800 - 350)) * (sx1 - sx0);
  ctx.fillStyle = "#111";
  ctx.fillRect(sx0, sy, sx1 - sx0, 34);
  for (let n = low + 1; n <= 8; n++) {
    const l = HC / (En(n) - En(low));
    if (l < 350 || l > 800) continue;
    ctx.strokeStyle = specColor(l);
    ctx.lineWidth = n === up ? 4 : 2;
    seg(SX(l), sy, SX(l), sy + 34);
  }
  for (const nm of [400, 500, 600, 700]) txt(`${nm}`, SX(nm), sy + 46, C.mute, "center", "11px " + FF);
  txt(zh ? `落到 n = ${low} 的谱线（只画可见光附近）` : `lines ending on n = ${low} (near the visible range)`, sx0, sy - 10, C.ink, "left", "600 12px " + FF);
  if (lam < 350 || lam > 800) txt(zh ? (lam < 380 ? "这条线在紫外区，看不见" : "这条线在红外区，看不见") : lam < 380 ? "this line is ultraviolet" : "this line is infrared", sx1, sy - 10, C.red, "right", "600 12px " + FF);
}

export type QuantumHandle = { go: (o: { mode?: QMode; lam?: number; I?: number; metal?: Metal; Vs?: number; up?: number; low?: number }) => void };

export function QuantumSim({ ref, lang = "zh" }: { ref?: React.Ref<QuantumHandle>; lang?: L }) {
  const zh = lang === "zh";
  const [mode, setMode] = React.useState<QMode>("photo");
  const [lam, setLam] = React.useState(450);
  const [I, setI] = React.useState(0.6);
  const [metal, setMetal] = React.useState<Metal>("na");
  const [Vs, setVs] = React.useState(0);
  const [up, setUp] = React.useState(3);
  const [low, setLow] = React.useState(2);
  const [frame, setFrame] = React.useState(0);
  const [count, setCount] = React.useState(0);
  const dots = React.useRef<Dot[]>([]);
  const cfg = React.useRef({ lam, I, metal, Vs, W: 600, H: 400, arrived: 0, t: 0 });
  const rootRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    Object.assign(cfg.current, { lam, I, metal, Vs });
  }, [lam, I, metal, Vs]);
  React.useEffect(() => {
    if (mode !== "photo") return;
    let raf = 0,
      last = performance.now(),
      acc = 0,
      win = 0,
      n = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const c = cfg.current;
      const tubeW = Math.min(c.W * 0.55, 380),
        x0 = 20,
        y0 = 20,
        th = c.H * 0.64;
      const plateX = x0 + 80,
        collX = x0 + tubeW;
      acc += dt * c.I * 30;
      while (acc > 1) {
        acc -= 1;
        dots.current.push({ x: x0, y: y0 + Math.random() * 24, vx: 260, vy: 0, kind: "ph" });
      }
      const KE = HC / c.lam - METALS[c.metal].phi;
      const next: Dot[] = [];
      for (const d of dots.current) {
        if (d.kind === "ph") {
          d.x += d.vx * dt;
          d.y += ((y0 + 40 + Math.random() * (th - 80) - d.y) * dt) / 0.3;
          if (d.x >= plateX - 8) {
            if (KE > 0) {
              // each electron gets some KE between 0 and the maximum (speed scale: 90 px/s per √eV)
              const v0 = 90 * Math.sqrt(KE * Math.random());
              next.push({ x: plateX, y: d.y, vx: v0, vy: (Math.random() - 0.5) * 20, kind: "e" });
            }
            continue;
          }
          next.push(d);
        } else {
          // the reverse p.d. decelerates uniformly; an electron with KE = eV just reaches the collector
          const span = collX - plateX;
          const dec = (c.Vs * 8100) / (2 * span);
          d.vx -= dec * dt;
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          if (d.x >= collX - 4) {
            n++;
            continue;
          }
          if (d.x < plateX - 2) continue;
          next.push(d);
        }
      }
      dots.current = next.slice(-400);
      win += dt;
      if (win > 1) {
        setCount(n);
        n = 0;
        win = 0;
      }
      setFrame((f) => f + 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode]);
  const { wrapRef, canvasRef, size } = useCanvas(
    (ctx, W, H, C) => {
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);
      if (mode === "photo") drawPhoto(ctx, W, H, C, lam, I, metal, Vs, dots.current, lang);
      else drawLevels(ctx, W, H, C, up, low, lang);
    },
    [mode, lam, I, metal, Vs, frame, up, low, lang],
  );
  React.useEffect(() => {
    cfg.current.W = size.w || 600;
    cfg.current.H = size.h || 400;
  }, [size]);
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.mode) setMode(o.mode);
      if (o.lam !== undefined) setLam(o.lam);
      if (o.I !== undefined) setI(o.I);
      if (o.metal) setMetal(o.metal);
      if (o.Vs !== undefined) setVs(o.Vs);
      if (o.up !== undefined) setUp(o.up);
      if (o.low !== undefined) setLow(o.low);
      bringIntoView(rootRef.current);
    },
  }));
  const E = HC / lam,
    KE = E - METALS[metal].phi;
  const nm = (m: Metal) => (zh ? METALS[m].zh : METALS[m].en);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div ref={wrapRef} className="relative h-[clamp(360px,40vw,460px)] overflow-hidden rounded-lg border bg-background">
        <canvas ref={canvasRef} role="img" aria-label={mode === "photo" ? (zh ? "光电管：光照射金属板放出电子" : "Photocell: light releases electrons from a metal plate") : zh ? "氢原子能级图与光谱" : "Hydrogen energy levels and spectrum"} className="absolute inset-0 size-full" />
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label={zh ? "实验" : "Experiment"} value={mode} onChange={setMode} options={[{ value: "photo", label: zh ? "光电效应" : "Photoelectric effect" }, { value: "levels", label: zh ? "氢原子能级" : "Hydrogen energy levels" }]} />
        {mode === "photo" ? (
          <>
            <LabeledSlider label={zh ? "入射光波长" : "wavelength"} ariaLabel="lambda" value={lam} display={`${lam} nm`} min={200} max={700} step={5} onChange={setLam} />
            <LabeledSlider label={zh ? "光强" : "intensity"} ariaLabel="I" value={I} display={`${Math.round(I * 100)}%`} min={0} max={1} step={0.05} onChange={setI} />
            <Seg label={zh ? "金属" : "Metal"} value={metal} onChange={setMetal} options={(Object.keys(METALS) as Metal[]).map((m) => ({ value: m, label: `${nm(m)} ${METALS[m].phi} eV` }))} />
            <LabeledSlider label={zh ? "反向电压" : "stopping p.d."} ariaLabel="Vs" value={Vs} display={`${Vs.toFixed(2)} V`} min={0} max={4} step={0.05} onChange={setVs} />
            <Readout
              cols={2}
              cells={[
                { label: zh ? "光子能量 hν" : "photon energy hf", value: `${E.toFixed(2)} eV`, tone: "red" },
                { label: zh ? "最大初动能" : "max KE", value: KE > 0 ? `${KE.toFixed(2)} eV` : zh ? "无光电子" : "none", tone: "blue" },
                { label: zh ? "遏止电压" : "stopping voltage", value: KE > 0 ? `${KE.toFixed(2)} V` : "—" },
                { label: zh ? "到达阳极的电子（每秒）" : "electrons reaching collector /s", value: `${count}` },
              ]}
            />
          </>
        ) : (
          <>
            <LabeledSlider label={zh ? "起始能级" : "from level"} ariaLabel="up" value={up} display={`n = ${up}`} min={2} max={6} step={1} onChange={(v) => { setUp(v); if (low >= v) setLow(v - 1); }} />
            <LabeledSlider label={zh ? "跃迁到" : "down to level"} ariaLabel="low" value={low} display={`n = ${low}`} min={1} max={up - 1} step={1} onChange={setLow} />
            <Readout
              cols={2}
              cells={[
                { label: zh ? "光子能量 E = Eₘ − Eₙ" : "photon energy ΔE", value: `${(En(up) - En(low)).toFixed(2)} eV`, tone: "red" },
                { label: zh ? "波长 λ = hc/E" : "wavelength λ = hc/ΔE", value: `${(HC / (En(up) - En(low))).toFixed(0)} nm`, tone: "blue" },
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}
