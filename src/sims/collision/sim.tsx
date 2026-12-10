"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { curve, graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { collide, explode, K, TRACK, twoCarts, W, wall, type Cfg, type CMode } from "./model";

type L = "zh" | "ial";
const SLOW = 0.4;
const unitV = (zh: boolean) => (zh ? "m/s" : "m s⁻¹");
const unitP = (zh: boolean) => (zh ? "kg·m/s" : "kg m s⁻¹");

function cart(ctx: CanvasRenderingContext2D, C: Palette, x: number, y: number, w: number, h: number, col: string, label: string) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = col;
  ctx.globalAlpha = 0.16;
  ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = col;
  ctx.lineWidth = 2;
  ctx.strokeRect(x - w / 2, y - h, w, h);
  txt(label, x, y - h / 2, col, "center", "700 13px " + FF);
}

function bars(ctx: CanvasRenderingContext2D, C: Palette, box: { x: number; y: number; w: number; h: number }, title: string, groups: { label: string; items: { v: number; c: string; name: string }[] }[], max: number, signed: boolean) {
  const { txt, seg } = makePen(ctx, C);
  txt(title, box.x, box.y - 10, C.ink, "left", "600 12px " + FF);
  const base = signed ? box.y + box.h / 2 : box.y + box.h;
  const scale = (signed ? box.h / 2 - 12 : box.h - 16) / Math.max(max, 1e-6);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  seg(box.x, base, box.x + box.w, base);
  const gw = box.w / groups.length;
  groups.forEach((g, gi) => {
    const n = g.items.length,
      bw = Math.min(28, (gw - 20) / n);
    const x0 = box.x + gi * gw + (gw - n * bw - (n - 1) * 4) / 2;
    g.items.forEach((it, i) => {
      const x = x0 + i * (bw + 4),
        hgt = it.v * scale;
      ctx.fillStyle = it.c;
      ctx.fillRect(x, hgt >= 0 ? base - hgt : base, bw, Math.abs(hgt));
      txt(it.name, x + bw / 2, hgt >= 0 ? base + 10 : base - 10, C.mute, "center", "11px " + FF);
    });
    txt(g.label, box.x + gi * gw + gw / 2, box.y + box.h + (signed ? 14 : 26), C.ink, "center", "600 12px " + FF);
  });
}

function draw(ctx: CanvasRenderingContext2D, Wd: number, H: number, C: Palette, mode: CMode, c: Cfg, t: number, lang: L) {
  const zh = lang === "zh";
  const { txt, arrow, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, Wd, H);
  const x0 = 20,
    sx = (Wd - 40) / TRACK,
    X = (x: number) => x0 + x * sx,
    ty = Math.min(H * 0.36, 150),
    ch = 30;
  // air track
  ctx.fillStyle = C.panel;
  ctx.fillRect(X(0), ty, TRACK * sx, 10);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.strokeRect(X(0), ty, TRACK * sx, 10);
  ctx.fillStyle = C.mute;
  for (let x = 0.05; x < TRACK; x += 0.1) {
    ctx.beginPath();
    ctx.arc(X(x), ty + 5, 1.3, 0, 7);
    ctx.fill();
  }
  /** Velocity arrow: A's above the track, B's below it, so they never overlap. */
  const vArrow = (x: number, v: number, col: string, above = true) => {
    const ay = above ? ty - ch - 16 : ty + 30,
      ly = above ? ty - ch - 32 : ty + 46;
    if (Math.abs(v) < 0.005) return txt("v = 0", X(x), ay, C.mute, "center", "12px " + FF);
    const L = Math.max(-140, Math.min(140, v * 50));
    arrow(X(x), ay, X(x) + L, ay, col, 2.5);
    txt(`${v.toFixed(2)} ${unitV(zh)}`, Math.max(44, Math.min(Wd - 44, X(x) + L / 2)), ly, col, "center", "600 12px " + FF);
  };
  if (mode === "wall") {
    const s = wall(c, t);
    // bumper
    const wallX = TRACK - 0.03,
      front = Math.max(s.x + W / 2, TRACK - 0.25);
    ctx.fillStyle = C.ink;
    ctx.fillRect(X(wallX), ty - ch - 14, 6, ch + 14);
    ctx.strokeStyle = c.hard ? C.ink : C.blue;
    ctx.lineWidth = c.hard ? 3 : 1.8;
    const coils = c.hard ? 14 : 7,
      a = X(front),
      b = X(wallX),
      yy = ty - ch / 2;
    ctx.beginPath();
    ctx.moveTo(a, yy);
    for (let i = 1; i < coils * 2; i++) ctx.lineTo(a + ((b - a) * i) / (coils * 2), yy + (i % 2 ? -8 : 8));
    ctx.lineTo(b, yy);
    ctx.stroke();
    cart(ctx, C, X(s.x), ty, W * sx, ch, C.red, `${c.m} kg`);
    vArrow(s.x, s.v, C.red);
    if (s.F > 0.01) arrow(X(s.x + W / 2), ty - ch / 2, X(s.x + W / 2) - Math.min(120, s.F * 3), ty - ch / 2, C.blue, 3, true);
    // F–t graph
    const box = { x: 56, y: ty + 52, w: Wd - 80, h: H - ty - 90 };
    const Fh = c.u * Math.sqrt(K.hard * c.m) * 1.1;
    const T = 0.4;
    const g = graph(ctx, C, box, [0, T], [0, Fh], { xl: "t / s", yl: "F / N", xs: 0.1, ys: Fh > 40 ? 20 : 10, title: zh ? "缓冲器对小车的作用力 F–t（面积 = 冲量）" : "Force from the bumper F–t (area = impulse)" });
    const curveFor = (k: number) => {
      const w = Math.sqrt(k / c.m),
        tau = Math.PI / w,
        F0 = c.u * Math.sqrt(k * c.m);
      return (tt: number) => (tt > 0.02 && tt < 0.02 + tau ? F0 * Math.sin(w * (tt - 0.02)) : 0);
    };
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1.5;
    curve(ctx, box, g.X, g.Y, curveFor(c.hard ? K.soft : K.hard), 0, T, 300);
    ctx.setLineDash([]);
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 2.5;
    const f = curveFor(c.hard ? K.hard : K.soft);
    curve(ctx, box, g.X, g.Y, f, 0, T, 300);
    const tt = t - s.t0 + 0.02;
    if (tt > 0 && tt < T) {
      ctx.fillStyle = C.red;
      ctx.beginPath();
      ctx.arc(g.X(tt), g.Y(f(tt)), 5, 0, 7);
      ctx.fill();
    }
    txt(zh ? "虚线：另一种缓冲器" : "dashed: the other bumper", box.x + box.w - 6, box.y + 14, C.mute, "right", "12px " + FF);
    return;
  }
  const s = twoCarts(mode, c, t);
  const wide = W * sx > 64;
  cart(ctx, C, X(s.xA), ty, W * sx, ch, C.red, wide ? `A ${c.mA} kg` : "A");
  cart(ctx, C, X(s.xB), ty, W * sx, ch, C.blue, wide ? `B ${c.mB} kg` : "B");
  if (mode === "explode" && !s.hit) {
    txt(zh ? "压缩的弹簧把两车弹开" : "a compressed spring pushes them apart", X(TRACK / 2), ty - ch - 16, C.mute, "center", "12px " + FF);
  } else {
    vArrow(s.xA, s.vA, C.red);
    vArrow(s.xB, s.vB, C.blue, false);
  }
  if (c.e === 0 && s.hit && mode === "collide") txt(zh ? "粘在一起" : "stuck together", X((s.xA + s.xB) / 2), ty - ch - 50, C.mute, "center", "12px " + FF);
  // momentum & energy bars
  const by = ty + 84,
    bh = H - by - 40;
  const half = (Wd - 60) / 2;
  const pmax = Math.max(...[s.before.pA, s.before.pB, s.before.pA + s.before.pB, s.after.pA, s.after.pB].map(Math.abs), 1);
  const show = s.hit;
  const pg = (lab: string, p: { pA: number; pB: number }, on: boolean) => ({
    label: lab,
    items: on
      ? [
          { v: p.pA, c: C.red, name: "A" },
          { v: p.pB, c: C.blue, name: "B" },
          { v: p.pA + p.pB, c: C.ink, name: zh ? "总" : "total" },
        ]
      : [],
  });
  bars(ctx, C, { x: 30, y: by, w: half, h: bh }, zh ? `动量 p / ${unitP(zh)}` : `momentum p / ${unitP(zh)}`, [pg(zh ? "碰前" : "before", s.before, true), pg(zh ? "碰后" : "after", s.after, show)], pmax, true);
  const kmax = Math.max(s.before.kA + s.before.kB, s.after.kA + s.after.kB, 0.5);
  const kg = (lab: string, k: { kA: number; kB: number }, on: boolean) => ({ label: lab, items: on ? [{ v: k.kA + k.kB, c: C.ink, name: zh ? "总动能" : "total" }] : [] });
  bars(ctx, C, { x: 50 + half, y: by, w: half - 20, h: bh }, zh ? "动能 Ek / J" : "kinetic energy / J", [kg(zh ? "碰前" : "before", s.before, true), kg(zh ? "碰后" : "after", s.after, show)], kmax, false);
  ctx.strokeStyle = C.line;
  seg(40 + half, by - 20, 40 + half, by + bh + 20);
}

export type CollisionHandle = { go: (o: { mode?: CMode; c?: Partial<Cfg> }) => void };

export function CollisionSim({ ref, lang = "zh", modes = ["collide", "explode", "wall"] }: { ref?: React.Ref<CollisionHandle>; lang?: L; modes?: CMode[] }) {
  const zh = lang === "zh";
  const [mode, setMode] = React.useState<CMode>(modes[0]);
  const [c, setC] = React.useState<Cfg>({ mA: 1, mB: 1, uA: 1.5, uB: 0, e: 1, E: 2, m: 1, u: 1, hard: false });
  const [t, setT] = React.useState(0);
  const [run, setRun] = React.useState(true);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const tRef = React.useRef(0);
  React.useEffect(() => {
    tRef.current = t;
  }, [t]);
  const doneAt = React.useCallback((tt: number) => (mode === "wall" ? wall(c, tt).done : twoCarts(mode, c, tt).done), [mode, c]);
  React.useEffect(() => {
    if (!run) return;
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000) * SLOW;
      last = now;
      const nt = tRef.current + d;
      tRef.current = nt;
      setT(nt);
      if (doneAt(nt) || nt > 30) {
        setRun(false);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, doneAt]);
  const { wrapRef, canvasRef } = useCanvas((ctx, Wd, H, C) => draw(ctx, Wd, H, C, mode, c, t, lang), [mode, c, t, lang]);
  const restart = () => {
    tRef.current = 0;
    setT(0);
    setRun(true);
  };
  const set = (patch: Partial<Cfg>) => {
    setC({ ...c, ...patch });
    restart();
  };
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.mode) setMode(o.mode);
      if (o.c) setC((p) => ({ ...p, ...o.c }));
      restart();
      bringIntoView(rootRef.current);
    },
  }));

  let cells: { label: React.ReactNode; value: string; tone?: "red" | "blue" }[] = [];
  if (mode === "wall") {
    const s = wall(c, 0);
    cells = [
      { label: zh ? "动量变化 Δp" : "change in momentum Δp", value: `${(-2 * c.m * c.u).toFixed(2)} ${unitP(zh)}`, tone: "blue" },
      { label: zh ? "作用时间" : "contact time", value: `${s.tau.toFixed(3)} s` },
      { label: zh ? "最大作用力" : "peak force", value: `${s.Fmax.toFixed(1)} N`, tone: "red" },
      { label: zh ? "平均作用力 Δp/Δt" : "average force Δp/Δt", value: `${((2 * c.m * c.u) / s.tau).toFixed(1)} N` },
    ];
  } else {
    const v = mode === "collide" ? collide(c) : explode(c);
    const uA = mode === "collide" ? c.uA : 0,
      uB = mode === "collide" ? c.uB : 0;
    const k0 = 0.5 * c.mA * uA * uA + 0.5 * c.mB * uB * uB,
      k1 = 0.5 * c.mA * v.vA * v.vA + 0.5 * c.mB * v.vB * v.vB;
    const willHit = mode === "explode" || uA > uB;
    cells = [
      { label: zh ? "碰前总动量" : "total p before", value: `${(c.mA * uA + c.mB * uB).toFixed(2)}`, tone: "red" },
      { label: zh ? "碰后总动量" : "total p after", value: willHit ? `${(c.mA * v.vA + c.mB * v.vB).toFixed(2)}` : "—", tone: "red" },
      { label: zh ? "碰前总动能" : "total KE before", value: `${k0.toFixed(2)} J`, tone: "blue" },
      { label: zh ? "碰后总动能" : "total KE after", value: willHit ? `${k1.toFixed(2)} J` : "—", tone: "blue" },
      { label: zh ? "A 碰后速度" : "A after", value: willHit ? `${v.vA.toFixed(2)} ${unitV(zh)}` : "—" },
      { label: zh ? "B 碰后速度" : "B after", value: willHit ? `${v.vB.toFixed(2)} ${unitV(zh)}` : "—" },
    ];
  }
  const labels: Record<CMode, string> = zh ? { collide: "碰撞", explode: "反冲（弹开）", wall: "撞缓冲器" } : { collide: "Collision", explode: "Explosion", wall: "Bumper (impulse)" };

  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(340px,38vw,440px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={zh ? "气垫导轨上的小车碰撞，以及动量和动能柱状图" : "Carts colliding on an air track with momentum and energy bar charts"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {zh ? "气垫导轨上没有摩擦。动画慢放 2.5 倍。向右为正方向。" : "The air track is frictionless. Slowed down ×2.5. Right is positive."}
        </p>
      </div>
      <div className="grid content-start gap-2.5">
        <Button variant="fire" size="lg" onClick={restart}>
          {zh ? "再来一次" : "Run again"}
        </Button>
        {modes.length > 1 && <Seg label={zh ? "实验" : "Experiment"} value={mode} onChange={(m) => { setMode(m); restart(); }} options={modes.map((m) => ({ value: m, label: labels[m] }))} />}
        {mode === "wall" ? (
          <>
            <LabeledSlider label={zh ? "小车质量 m" : "mass m"} ariaLabel="m" value={c.m} display={`${c.m} kg`} min={0.5} max={2} step={0.5} onChange={(m) => set({ m })} />
            <LabeledSlider label={zh ? "速度 v" : "speed u"} ariaLabel="u" value={c.u} display={`${c.u.toFixed(1)} ${unitV(zh)}`} min={0.5} max={2} step={0.1} onChange={(u) => set({ u })} />
            <Seg label={zh ? "缓冲器" : "Bumper"} value={c.hard ? "hard" : "soft"} onChange={(v) => set({ hard: v === "hard" })} options={[{ value: "soft", label: zh ? "软弹簧" : "soft spring" }, { value: "hard", label: zh ? "硬弹簧" : "stiff spring" }]} />
          </>
        ) : (
          <>
            <LabeledSlider label={zh ? "A 的质量" : "mass of A"} ariaLabel="mA" value={c.mA} display={`${c.mA} kg`} min={0.5} max={4} step={0.5} onChange={(mA) => set({ mA })} />
            <LabeledSlider label={zh ? "B 的质量" : "mass of B"} ariaLabel="mB" value={c.mB} display={`${c.mB} kg`} min={0.5} max={4} step={0.5} onChange={(mB) => set({ mB })} />
            {mode === "collide" ? (
              <>
                <LabeledSlider label={zh ? "A 的初速度" : "initial velocity of A"} ariaLabel="uA" value={c.uA} display={`${c.uA.toFixed(1)} ${unitV(zh)}`} min={0} max={3} step={0.1} onChange={(uA) => set({ uA })} />
                <LabeledSlider label={zh ? "B 的初速度" : "initial velocity of B"} ariaLabel="uB" value={c.uB} display={`${c.uB.toFixed(1)} ${unitV(zh)}`} min={-2} max={2} step={0.1} onChange={(uB) => set({ uB })} />
                <Seg
                  label={zh ? "碰撞类型" : "Type"}
                  value={c.e}
                  onChange={(e) => set({ e })}
                  options={[
                    { value: 1, label: zh ? "弹性碰撞" : "elastic" },
                    { value: 0.5, label: zh ? "非弹性" : "inelastic" },
                    { value: 0, label: zh ? "完全非弹性" : "stick together" },
                  ]}
                />
              </>
            ) : (
              <LabeledSlider label={zh ? "弹簧释放的能量" : "energy in the spring"} ariaLabel="E" value={c.E} display={`${c.E} J`} min={0.5} max={6} step={0.5} onChange={(E) => set({ E })} />
            )}
          </>
        )}
        <Readout cols={2} cells={cells} />
      </div>
    </div>
  );
}
