"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { graph, type Box } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";
import { fm } from "@/lib/utils";

import { alpha, G, usePlayback } from "../_gk";

/** A vertical cylinder closed by a piston (mass m, area S) under the atmosphere; heat the gas, or load the piston with an extra mass M. */
export type QtCfg = { m: number; S: number; h1: number; T1: number; h2: number };
export const EXAM: QtCfg = { m: 10, S: 5e-3, h1: 0.3, T1: 300, h2: 0.4 };
export const P0 = 1e5;

export function states(c: QtCfg) {
  const p1 = P0 + (c.m * G) / c.S;
  const T2 = (c.T1 * c.h2) / c.h1;
  const p3 = (p1 * c.h2) / c.h1;
  const M = ((p3 - P0) * c.S) / G - c.m;
  return { p1, T2, p3, M, W: p1 * c.S * (c.h2 - c.h1) };
}

/** Height of the piston for temperature T and extra mass M (same amount of gas as in state A). */
function height(c: QtCfg, T: number, M: number) {
  const p = P0 + ((c.m + M) * G) / c.S;
  const p1 = P0 + (c.m * G) / c.S;
  return { p, h: (p1 * c.h1 * T) / (c.T1 * p) };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: QtCfg, T: number, M: number) {
  const { txt, arrow, seg, dot } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const s = states(c);
  const { p, h } = height(c, T, M);
  const wide = W > 600;
  // cylinder
  const cw = wide ? Math.min(170, W * 0.24) : Math.min(115, W * 0.32);
  const top = 46,
    bot = wide ? H - 34 : H * 0.5 - 16;
  const hmax = Math.max(c.h2, h) * 1.25;
  const k = (bot - top - 40) / hmax;
  const cx = wide ? 96 + cw / 2 : 62 + cw / 2;
  const L = cx - cw / 2,
    R = cx + cw / 2;
  const yP = bot - h * k; // bottom of the piston
  const warm = Math.max(0, Math.min(1, (T - 250) / 250));
  ctx.fillStyle = `rgba(${Math.round(60 + 170 * warm)},${Math.round(120 - 40 * warm)},${Math.round(200 - 150 * warm)},0.16)`;
  ctx.fillRect(L, yP, cw, bot - yP);
  // gas dots, fixed pattern scaled into the gas volume
  ctx.fillStyle = alpha(C.ink, 0.45);
  for (let i = 0; i < 46; i++) {
    const hx = Math.sin(i * 12.9898) * 43758.5453,
      hy = Math.sin(i * 78.233) * 24634.6345;
    const fx = (hx - Math.floor(hx)) * 0.92 + 0.04,
      fy = (hy - Math.floor(hy)) * 0.9 + 0.05;
    ctx.beginPath();
    ctx.arc(L + fx * cw, yP + fy * (bot - yP), 2, 0, 7);
    ctx.fill();
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  seg(L, top - 8, L, bot);
  seg(R, top - 8, R, bot);
  seg(L - 1, bot, R + 1, bot);
  // piston and load
  const pt = 12;
  ctx.fillStyle = C.mute;
  ctx.fillRect(L + 2, yP - pt, cw - 4, pt);
  if (M > 0) {
    const bw = Math.min(cw * 0.6, 30 + M * 1.6),
      bh = 12 + Math.min(26, M * 0.8);
    ctx.fillStyle = alpha(C.red, 0.2);
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 1.5;
    ctx.fillRect(cx - bw / 2, yP - pt - bh, bw, bh);
    ctx.strokeRect(cx - bw / 2, yP - pt - bh, bw, bh);
    txt(`M = ${fm(M)} kg`, cx, yP - pt - bh / 2, C.red, "center", "600 11px " + FF);
  }
  // height marker
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  seg(L - 16, yP, L - 16, bot);
  seg(L - 20, yP, L - 12, yP);
  seg(L - 20, bot, L - 12, bot);
  if (wide) txt(`h = ${fm(h * 100)} cm`, L - 22, (yP + bot) / 2, C.ink, "right", "600 12px " + FF);
  else txt(`h = ${fm(h * 100)} cm`, L + 8, (yP + bot) / 2, C.ink, "left", "600 12px " + FF);
  // forces on the piston: the force-balance picture from 必修一
  const fx = R + (wide ? 30 : 20),
    sp = wide ? 36 : 30;
  const yM = yP - pt / 2;
  arrow(fx, yM, fx, yM - 34, C.blue, 2.5, true);
  txt("pS", fx + 5, yM - 30, C.blue, "left", "italic 700 13px serif");
  arrow(fx + sp, yM - 40, fx + sp, yM - 6, C.ink, 2.5, true);
  txt("p₀S", fx + sp + 5, yM - 34, C.ink, "left", "italic 700 13px serif");
  arrow(fx + 2 * sp + 4, yM - 40, fx + 2 * sp + 4, yM - 6, C.red, 2.5, true);
  txt("(m+M)g", fx + 2 * sp + 9, yM - 34, C.red, "left", "italic 700 13px serif");
  txt("活塞平衡：pS = p₀S + (m+M)g", L, top - 24, C.ink, "left", "600 12px " + FF);
  txt(`T = ${fm(T)} K`, cx, bot - 14, C.ink, "center", "600 13px " + FF);

  // p–V diagram (V in L, p in 10⁵ Pa)
  const box: Box = wide ? { x: Math.max(R + 170, W * 0.5), y: 40, w: W - Math.max(R + 170, W * 0.5) - 20, h: H - 80 } : { x: 50, y: H * 0.5 + 34, w: W - 70, h: H * 0.5 - 66 };
  const V = (hh: number) => hh * c.S * 1000;
  const pts = [
    { n: "A", V: V(c.h1), p: s.p1 / 1e5 },
    { n: "B", V: V(c.h2), p: s.p1 / 1e5 },
    { n: "C", V: V(c.h1), p: s.p3 / 1e5 },
  ];
  const Vmax = Math.max(V(c.h2), V(h)) * 1.25,
    pmax = Math.max(s.p3, p) / 1e5 * 1.2;
  const step = (x: number) => (x > 8 ? 2 : x > 4 ? 1 : x > 2 ? 0.5 : x > 1 ? 0.25 : 0.1);
  const g = graph(ctx, C, box, [0, Vmax], [0, pmax], { xl: "V / L", yl: "p / 10⁵ Pa", xs: step(Vmax), ys: step(pmax), title: "p–V 图" });
  // work in A→B: area under the isobar
  ctx.fillStyle = alpha(C.blue, 0.12);
  ctx.fillRect(g.X(pts[0].V), g.Y(pts[0].p), g.X(pts[1].V) - g.X(pts[0].V), g.Y(0) - g.Y(pts[0].p));
  txt("面积 = W", (g.X(pts[0].V) + g.X(pts[1].V)) / 2, (g.Y(pts[0].p) + g.Y(0)) / 2, C.blue, "center", "11px " + FF);
  // the exam's path A→B (isobaric) and B→C (isothermal)
  ctx.strokeStyle = alpha(C.ink, 0.55);
  ctx.lineWidth = 1.5;
  seg(g.X(pts[0].V), g.Y(pts[0].p), g.X(pts[1].V), g.Y(pts[1].p));
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const vv = pts[1].V + ((pts[2].V - pts[1].V) * i) / 40;
    const pp = (pts[1].p * pts[1].V) / vv;
    if (i) ctx.lineTo(g.X(vv), g.Y(pp));
    else ctx.moveTo(g.X(vv), g.Y(pp));
  }
  ctx.stroke();
  pts.forEach((q) => {
    dot(g.X(q.V), g.Y(q.p), 3.5, C.ink);
    txt(q.n, g.X(q.V) + (q.n === "B" ? 8 : -8), g.Y(q.p) - 10, C.ink, "center", "700 12px " + FF);
  });
  // isotherm through the current state
  const pv = (p / 1e5) * V(h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = alpha(C.red, 0.6);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const vv = Vmax * (0.12 + (0.88 * i) / 60);
    if (i) ctx.lineTo(g.X(vv), g.Y(pv / vv));
    else ctx.moveTo(g.X(vv), g.Y(pv / vv));
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  dot(g.X(V(h)), g.Y(p / 1e5), 6, C.red);
  txt(`${fm(T)} K 的等温线`, box.x + box.w - 4, g.Y(pv / Vmax) - 12, C.red, "right", "11px " + FF);
}

export type QtHandle = { go: (c: Partial<QtCfg>) => void };

export function GkQitiSim({ ref }: { ref?: React.Ref<QtHandle> }) {
  const [c, setC] = React.useState<QtCfg>(EXAM);
  const [T, setT] = React.useState(EXAM.T1);
  const [M, setM] = React.useState(0);
  const [demo, setDemo] = React.useState(false);
  const pb = usePlayback(2, 0.5);
  const s = states(c);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { restart } = pb;
  const run = React.useCallback(() => {
    setDemo(true);
    restart(true);
  }, [restart]);
  React.useImperativeHandle(ref, () => ({
    go(p) {
      setC({ ...EXAM, ...p });
      run();
      bringIntoView(rootRef.current);
    },
  }));
  // during the walk-through: 0–1 heat at constant pressure, 1–2 add the load at constant temperature
  const curT = demo ? c.T1 + (s.T2 - c.T1) * Math.min(1, pb.t) : T;
  const curM = demo ? s.M * Math.max(0, pb.t - 1) : M;
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, c, curT, curM), [c, curT, curM]);
  const st = height(c, curT, curM);
  const leave = () => {
    if (demo) {
      setDemo(false);
      pb.pause();
      setT(curT);
      setM(curM);
    }
  };
  const Mmax = Math.max(30, Math.ceil(s.M * 1.5));
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(500px,46vw,540px)] overflow-hidden rounded-lg border bg-background lg:h-[clamp(400px,40vw,500px)]">
          <canvas ref={canvasRef} role="img" aria-label="竖直汽缸里的气体被加热推活塞，右边是 p–V 图" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          活塞质量 {c.m} kg，横截面积 {fm(c.S * 1e4)} cm²，大气压 p₀ = 1.0×10⁵ Pa，g 取 10 m/s²，不计摩擦。p–V 图上灰线是大题里的 A → B（等压加热）→ C（等温加压）。
        </p>
      </div>
      <div className="grid content-start gap-2.5">
        <Button variant="fire" size="lg" onClick={run}>
          按大题走一遍：A → B → C
        </Button>
        <LabeledSlider label="气体温度 T" ariaLabel="温度" value={curT} display={`${fm(curT)} K`} min={200} max={600} step={5} onChange={(x) => { leave(); setT(x); }} />
        <LabeledSlider label="活塞上加的质量 M" ariaLabel="加的质量" value={curM} display={`${fm(curM)} kg`} min={0} max={Mmax} step={1} onChange={(x) => { leave(); setM(x); }} />
        <Readout
          cols={3}
          cells={[
            { label: "压强 p", value: `${fm(st.p / 1e5)}×10⁵ Pa`, tone: "blue" },
            { label: "高度 h", value: `${fm(st.h * 100)} cm`, tone: "blue" },
            { label: "pV/T", value: `${fm((st.p * st.h * c.S) / curT)} J/K` },
          ]}
        />
        <p className="text-[13px] leading-relaxed">
          只改 T：活塞受力不变，压强不变，V 与 T 成正比（盖-吕萨克定律）。只改 M：温度不变，pV 不变（玻意耳定律）。无论怎么拖，pV/T 都不变。
        </p>
        <Button variant="outline" onClick={() => { setDemo(false); pb.pause(); setC(EXAM); setT(EXAM.T1); setM(0); }}>
          回到初态 A（大题数据）
        </Button>
      </div>
    </div>
  );
}
