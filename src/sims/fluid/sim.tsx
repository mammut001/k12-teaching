"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

const G = 9.81;
export const SOLIDS = {
  wood: { en: "wood", rho: 600, col: "#b98a4e" },
  ice: { en: "ice", rho: 920, col: "#bfe3f2" },
  plastic: { en: "nylon", rho: 1150, col: "#c9c9d6" },
  al: { en: "aluminium", rho: 2700, col: "#a8adb5" },
  steel: { en: "steel", rho: 7800, col: "#6d737d" },
} as const;
export const LIQUIDS = {
  oil: { en: "oil", rho: 800 },
  water: { en: "water", rho: 1000 },
  salt: { en: "salt water", rho: 1200 },
} as const;
type Solid = keyof typeof SOLIDS;
type Liquid = keyof typeof LIQUIDS;
type FMode = "float" | "flow";
const V = 1e-3; // 10 cm cube

export function floatState(s: Solid, l: Liquid, held: boolean, depth: number) {
  const ro = SOLIDS[s].rho,
    rl = LIQUIDS[l].rho;
  const W = ro * V * G;
  // fraction submerged
  let f = held ? depth : Math.min(1, ro / rl);
  if (held && !(depth > 0)) f = 0;
  const U = rl * V * f * G;
  const sinks = !held && ro > rl;
  const T = held ? Math.max(0, W - U) : 0;
  const N = sinks ? W - U : 0;
  const floatsHeld = held && W - U < 0; // would rise: balance reads 0, it pushes up
  return { W, U, T, N, f, sinks, floatsHeld };
}

type Pt = { x: number; y: number; tr: [number, number][] };
type Vx = { x: number; y: number; s: number };

function drawFloat(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, s: Solid, l: Liquid, held: boolean, depth: number) {
  const { txt, arrow, seg } = makePen(ctx, C);
  const st = floatState(s, l, held, depth);
  const tx = W * 0.32,
    tw = Math.min(260, W * 0.42),
    top = 70,
    bot = H - 30,
    surf = top + (bot - top) * 0.32;
  // tank
  ctx.fillStyle = l === "oil" ? "rgba(230,190,60,0.30)" : l === "salt" ? "rgba(60,130,200,0.30)" : "rgba(60,140,220,0.22)";
  ctx.fillRect(tx - tw / 2, surf, tw, bot - surf);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tx - tw / 2, top);
  ctx.lineTo(tx - tw / 2, bot);
  ctx.lineTo(tx + tw / 2, bot);
  ctx.lineTo(tx + tw / 2, top);
  ctx.stroke();
  const side = Math.min(90, (bot - surf) * 0.45);
  let yTop: number;
  if (held) yTop = surf - side + side * st.f;
  else if (st.sinks) yTop = bot - side;
  else yTop = surf - side + side * st.f;
  ctx.fillStyle = SOLIDS[s].col;
  ctx.fillRect(tx - side / 2, yTop, side, side);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(tx - side / 2, yTop, side, side);
  if (held) {
    // spring balance above
    ctx.fillStyle = C.panel;
    ctx.fillRect(tx - 16, 6, 32, 44);
    ctx.strokeRect(tx - 16, 6, 32, 44);
    txt(`${st.T.toFixed(2)} N`, tx + 24, 28, C.ink, "left", "700 13px " + FF);
    seg(tx, 50, tx, yTop);
  }
  const cx = tx + side / 2 + 26,
    cy = yTop + side / 2;
  const sc = Math.min(7, (bot - top) * 0.45 / st.W); // the weight arrow is never longer than ~half the tank
  arrow(cx, cy, cx, cy + st.W * sc, C.red, 3, true);
  txt(`W = ${st.W.toFixed(2)} N`, cx + 8, cy + st.W * sc - 6, C.red, "left", "600 12px " + FF);
  if (st.U > 0.01) {
    arrow(cx + 26, cy, cx + 26, cy - st.U * sc, C.blue, 3, true);
    txt(`upthrust ${st.U.toFixed(2)} N`, cx + 34, cy - st.U * sc + 8, C.blue, "left", "600 12px " + FF);
  }
  if (st.N > 0.01) txt(`reaction from the floor ${st.N.toFixed(2)} N`, tx - tw / 2 + 6, bot + 16, C.mute, "left", "12px " + FF);
  txt(`${SOLIDS[s].en} ${SOLIDS[s].rho} kg m⁻³`, W - 12, 16, C.ink, "right", "600 12px " + FF);
  txt(`${LIQUIDS[l].en} ${LIQUIDS[l].rho} kg m⁻³`, W - 12, 36, C.ink, "right", "600 12px " + FF);
  txt("cube: 10 cm side", W - 12, 56, C.mute, "right", "12px " + FF);
  const msg = held ? (st.floatsHeld ? "Upthrust > weight: the balance goes slack — it would float up." : "Balance reading = weight − upthrust") : st.sinks ? "Denser than the liquid: it sinks." : `Floats with ${(st.f * 100).toFixed(0)}% under the surface: upthrust = weight.`;
  txt(msg, W - 12, H - 12, C.ink, "right", "600 13px " + FF);
}

function drawFlow(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, pts: Pt[], shape: "ball" | "foil", turb: boolean) {
  const { txt } = makePen(ctx, C);
  const cx = W * 0.35,
    cy = H / 2,
    a = Math.min(46, H * 0.12);
  ctx.strokeStyle = C.blue;
  ctx.lineWidth = 1.2;
  for (const p of pts) {
    if (p.tr.length < 2) continue;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.moveTo(p.tr[0][0], p.tr[0][1]);
    for (const [x, y] of p.tr) ctx.lineTo(x, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = C.panel;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (shape === "ball") ctx.arc(cx, cy, a, 0, 7);
  else {
    // teardrop: round front, long tapering tail
    ctx.moveTo(cx - a, cy);
    ctx.bezierCurveTo(cx - a, cy - a * 0.9, cx + a * 0.2, cy - a * 0.75, cx + a * 2.6, cy);
    ctx.bezierCurveTo(cx + a * 0.2, cy + a * 0.75, cx - a, cy + a * 0.9, cx - a, cy);
  }
  ctx.fill();
  ctx.stroke();
  txt(turb ? "Turbulent: eddies form behind the object, more drag" : "Laminar (streamline) flow: layers slide smoothly past each other", 12, 16, turb ? C.red : C.ink, "left", "600 13px " + FF);
}

export type FluidHandle = { go: (o: { mode?: FMode; solid?: Solid; liquid?: Liquid; held?: boolean; depth?: number; speed?: number; shape?: "ball" | "foil" }) => void };

export function FluidSim({ ref, modes = ["float", "flow"] }: { ref?: React.Ref<FluidHandle>; modes?: FMode[] }) {
  const [mode, setMode] = React.useState<FMode>(modes[0]);
  const [solid, setSolid] = React.useState<Solid>("wood");
  const [liquid, setLiquid] = React.useState<Liquid>("water");
  const [held, setHeld] = React.useState(false);
  const [depth, setDepth] = React.useState(1);
  const [speed, setSpeed] = React.useState(1);
  const [shape, setShape] = React.useState<"ball" | "foil">("ball");
  const [frame, setFrame] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const pts = React.useRef<Pt[]>([]);
  const vort = React.useRef<Vx[]>([]);
  const cfg = React.useRef({ speed, shape, W: 600, H: 360 });
  React.useEffect(() => {
    cfg.current.speed = speed;
    cfg.current.shape = shape;
  }, [speed, shape]);
  const turbAt = (sp: number, sh: "ball" | "foil") => sp > (sh === "ball" ? 2.2 : 4);

  React.useEffect(() => {
    if (mode !== "flow") return;
    let raf = 0,
      last = performance.now(),
      spawn = 0,
      sign = 1;
    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const { speed: U0, shape: sh, W, H } = cfg.current;
      const U = U0 * 60;
      const cx = W * 0.35,
        cy = H / 2,
        a = Math.min(46, H * 0.12);
      const turb = turbAt(U0, sh);
      if (pts.current.length < 90) for (let i = 0; i < 6; i++) pts.current.push({ x: Math.random() * W, y: 10 + Math.random() * (H - 20), tr: [] });
      if (turb) {
        spawn += dt;
        if (spawn > 0.45 / U0) {
          spawn = 0;
          sign = -sign;
          const xr = sh === "ball" ? cx + a : cx + a * 2.6;
          vort.current.push({ x: xr, y: cy + sign * a * 0.5, s: sign * U * a * 1.6 });
        }
      } else vort.current = [];
      for (const v of vort.current) v.x += 0.75 * U * dt;
      vort.current = vort.current.filter((v) => v.x < W + 40);
      const vel = (x: number, y: number): [number, number] => {
        // potential flow round a circle (the teardrop uses a squashed version)
        const sx = sh === "foil" ? 0.6 : 1;
        const dx = (x - cx) * sx,
          dy = y - cy;
        const r2 = dx * dx + dy * dy;
        let u = U,
          v = 0;
        if (r2 > a * a * 0.5) {
          const k = (a * a) / (r2 * r2);
          u = U * (1 - k * (dx * dx - dy * dy));
          v = -U * k * 2 * dx * dy;
        }
        for (const w of vort.current) {
          const ex = x - w.x,
            ey = y - w.y,
            d2 = ex * ex + ey * ey + 300;
          u += (-w.s * ey) / d2;
          v += (w.s * ex) / d2;
        }
        return [u, v];
      };
      for (const p of pts.current) {
        const [u, v] = vel(p.x, p.y);
        p.x += u * dt;
        p.y += v * dt;
        p.tr.push([p.x, p.y]);
        if (p.tr.length > 14) p.tr.shift();
        const inside = sh === "ball" ? Math.hypot(p.x - cx, p.y - cy) < a : Math.hypot((p.x - cx) * 0.6, p.y - cy) < a * 0.8 && p.x < cx + a * 2.4;
        if (p.x > W + 5 || p.y < 0 || p.y > H || inside) {
          p.x = -5 - Math.random() * 30;
          p.y = 10 + Math.random() * (H - 20);
          p.tr = [];
        }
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
      if (mode === "float") drawFloat(ctx, W, H, C, solid, liquid, held, depth);
      else drawFlow(ctx, W, H, C, pts.current, shape, turbAt(speed, shape));
    },
    [mode, solid, liquid, held, depth, frame, shape, speed],
  );
  React.useEffect(() => {
    cfg.current.W = size.w || 600;
    cfg.current.H = size.h || 360;
  }, [size]);
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.mode) setMode(o.mode);
      if (o.solid) setSolid(o.solid);
      if (o.liquid) setLiquid(o.liquid);
      if (o.held !== undefined) setHeld(o.held);
      if (o.depth !== undefined) setDepth(o.depth);
      if (o.speed !== undefined) setSpeed(o.speed);
      if (o.shape) setShape(o.shape);
      bringIntoView(rootRef.current);
    },
  }));
  const st = floatState(solid, liquid, held, depth);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div ref={wrapRef} className="relative h-[clamp(330px,38vw,440px)] overflow-hidden rounded-lg border bg-background">
        <canvas ref={canvasRef} role="img" aria-label={mode === "float" ? "A cube in a tank of liquid with its weight and upthrust" : "Flow lines past an object"} className="absolute inset-0 size-full" />
      </div>
      <div className="grid content-start gap-2.5">
        {modes.length > 1 && <Seg label="Experiment" value={mode} onChange={setMode} options={[{ value: "float", label: "Upthrust" }, { value: "flow", label: "Laminar / turbulent" }]} />}
        {mode === "float" ? (
          <>
            <Seg label="Cube" value={solid} onChange={setSolid} options={(Object.keys(SOLIDS) as Solid[]).map((k) => ({ value: k, label: `${SOLIDS[k].en} ${SOLIDS[k].rho}` }))} />
            <Seg label="Liquid" value={liquid} onChange={setLiquid} options={(Object.keys(LIQUIDS) as Liquid[]).map((k) => ({ value: k, label: `${LIQUIDS[k].en} ${LIQUIDS[k].rho}` }))} />
            <Seg label="Spring balance" value={held ? "y" : "n"} onChange={(v) => setHeld(v === "y")} options={[{ value: "n", label: "let go" }, { value: "y", label: "hang it on a balance" }]} />
            {held && <LabeledSlider label="fraction lowered into the liquid" ariaLabel="depth" value={depth} display={`${Math.round(depth * 100)}%`} min={0} max={1} step={0.05} onChange={setDepth} />}
            <Readout
              cols={2}
              cells={[
                { label: "weight W = ρVg", value: `${st.W.toFixed(2)} N`, tone: "red" },
                { label: "upthrust = weight of liquid displaced", value: `${st.U.toFixed(2)} N`, tone: "blue" },
                { label: "volume displaced", value: `${(st.f * 1000).toFixed(0)} cm³` },
                { label: held ? "balance reading" : "result", value: held ? `${st.T.toFixed(2)} N` : st.sinks ? "sinks" : "floats" },
              ]}
            />
          </>
        ) : (
          <>
            <LabeledSlider label="flow speed" ariaLabel="speed" value={speed} display={`×${speed.toFixed(1)}`} min={0.4} max={5} step={0.1} onChange={setSpeed} />
            <Seg label="Object" value={shape} onChange={setShape} options={[{ value: "ball", label: "sphere" }, { value: "foil", label: "streamlined" }]} />
            <Readout cols={2} cells={[{ label: "flow", value: turbAt(speed, shape) ? "turbulent" : "laminar", tone: turbAt(speed, shape) ? "red" : "blue" }]} />
          </>
        )}
      </div>
    </div>
  );
}
