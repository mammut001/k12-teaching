"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import type { Palette } from "@/components/lesson/palette";
import { Button } from "@/components/ui/button";

import { alpha, drawPlot, sig, tone, useTicker } from "../_kit";

/* Conductivity titration: 20 mL of 0.1 mol/L solution in the beaker, 0.1 mol/L titrant from the burette.
   κ (mS/cm) = Σ λ·c with limiting molar ionic conductivities (S·cm²/mol); an ideal estimate. */
const LAM: Record<string, number> = { "H⁺": 349.8, "OH⁻": 198.6, "Na⁺": 50.1, "Cl⁻": 76.3, "Ba²⁺": 127.2, "SO₄²⁻": 160, "CH₃COO⁻": 40.9, "NH₄⁺": 73.5 };
const CHARGE: Record<string, number> = { "H⁺": 1, "OH⁻": -1, "Na⁺": 1, "Cl⁻": -1, "Ba²⁺": 2, "SO₄²⁻": -2, "CH₃COO⁻": -1, "NH₄⁺": 1 };
const KA = 1.8e-5;

export type SysId = "ba" | "na" | "hac";
export const SYSTEMS: Record<SysId, { beaker: string; titrant: string; eq: string; pptName?: string }> = {
  ba: { beaker: "Ba(OH)₂", titrant: "H₂SO₄", eq: "Ba²⁺ + 2OH⁻ + 2H⁺ + SO₄²⁻ = BaSO₄↓ + 2H₂O", pptName: "BaSO₄" },
  na: { beaker: "NaOH", titrant: "HCl", eq: "H⁺ + OH⁻ = H₂O（Na⁺、Cl⁻ 不参加反应）" },
  hac: { beaker: "CH₃COOH", titrant: "NH₃·H₂O", eq: "CH₃COOH + NH₃·H₂O = CH₃COO⁻ + NH₄⁺ + H₂O" },
};

const N0 = 0.002; // mol of solute in the beaker (20 mL × 0.1 mol/L)
/** Moles of each ion and of precipitate after adding v mL of titrant. */
export function ions(sys: SysId, v: number) {
  const add = (0.1 * v) / 1000;
  const L = (20 + v) / 1000;
  const n: Record<string, number> = {};
  let ppt = 0;
  if (sys === "ba") {
    const r = Math.min(add, N0);
    ppt = r;
    n["Ba²⁺"] = N0 - r;
    n["OH⁻"] = 2 * N0 - 2 * r;
    n["H⁺"] = 2 * (add - r);
    n["SO₄²⁻"] = add - r;
  } else if (sys === "na") {
    n["Na⁺"] = N0;
    n["Cl⁻"] = add;
    n["OH⁻"] = Math.max(0, N0 - add);
    n["H⁺"] = Math.max(0, add - N0);
  } else {
    const salt = Math.min(add, N0);
    const acid = N0 - salt;
    // weak acid alone: [H+] = √(Ka·c); with its salt present the buffer keeps [H+] = Ka·c(acid)/c(salt)
    const h = salt > 0 ? (KA * acid) / salt : Math.sqrt(KA * (acid / L));
    n["NH₄⁺"] = salt;
    n["CH₃COO⁻"] = salt + h * L;
    n["H⁺"] = h * L;
  }
  const kappa = Object.entries(n).reduce((s, [k, m]) => s + (LAM[k] * m) / L, 0);
  return { n, L, ppt, kappa };
}

const curve = (sys: SysId) => Array.from({ length: 161 }, (_, i) => [i * 0.25, ions(sys, i * 0.25).kappa] as [number, number]);
const CURVES = { ba: curve("ba"), na: curve("na"), hac: curve("hac") };
const YMAX: Record<SysId, number> = { ba: 55, na: 30, hac: 8 };

type Dot = { sp: string; x: number; y: number; vx: number; vy: number };
const ionCol = (C: Palette, sp: string) => (CHARGE[sp] > 0 ? C.red : C.blue);

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, sys: SysId, v: number, dots: Dot[]) {
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const stack = W < 640;
  const aw = stack ? W : W * 0.52;
  const ah = stack ? H * 0.58 : H;
  const st = ions(sys, v);
  const glow = Math.min(1, st.kappa / 25);

  // beaker
  const bw = Math.min(190, aw * 0.5),
    bh = Math.min(170, ah * 0.48);
  const bx = aw * 0.5 - bw / 2,
    by = ah - 46 - bh;
  const fill = 0.45 + 0.35 * (v / 40);
  const ly = by + bh * (1 - fill);
  ctx.fillStyle = alpha(C.blue, 0.08);
  ctx.fillRect(bx, ly, bw, by + bh - ly);
  // precipitate pile
  if (st.ppt > 0) {
    const ph = (st.ppt / N0) * 22;
    ctx.fillStyle = tone(C, "#e9edf2", "#cfd6df");
    ctx.beginPath();
    ctx.moveTo(bx + 2, by + bh);
    ctx.quadraticCurveTo(bx + bw / 2, by + bh - ph * 2, bx + bw - 2, by + bh);
    ctx.fill();
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  // ions
  for (const d of dots) {
    const px = bx + 8 + d.x * (bw - 16),
      py = ly + 6 + d.y * (by + bh - ly - 14);
    ctx.beginPath();
    ctx.arc(px, py, 3.4, 0, 7);
    ctx.fillStyle = ionCol(C, d.sp);
    ctx.fill();
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx - 6, by - 6);
  ctx.lineTo(bx, by);
  ctx.lineTo(bx, by + bh);
  ctx.lineTo(bx + bw, by + bh);
  ctx.lineTo(bx + bw, by);
  ctx.stroke();
  txt(`${SYSTEMS[sys].beaker} 溶液 20 mL`, bx + bw / 2, by + bh + 13, C.mute, "center");

  // burette
  const ux = bx + bw * 0.5;
  ctx.fillStyle = alpha(C.blue, 0.12);
  ctx.fillRect(ux - 7, 8, 14, by - 46);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.3;
  ctx.strokeRect(ux - 7, 8, 14, by - 46);
  ctx.beginPath();
  ctx.moveTo(ux - 3, by - 38);
  ctx.lineTo(ux - 1, by - 22);
  ctx.lineTo(ux + 1, by - 22);
  ctx.lineTo(ux + 3, by - 38);
  ctx.stroke();
  txt(SYSTEMS[sys].titrant, ux + 12, 20, C.ink, "left", "600 12px " + FF);

  // circuit around the beaker: electrode → bulb (left) → bottom wire → battery (right) → electrode
  const ex1 = bx + bw * 0.18,
    ex2 = bx + bw * 0.82,
    topY = Math.max(16, by - 56),
    botY = by + bh + 32,
    bulbX = bx - 36,
    batX = bx + bw + 36;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.fillStyle = C.mute;
  ctx.fillRect(ex1 - 3, ly - 20, 6, by + bh - ly - 6);
  ctx.fillRect(ex2 - 3, ly - 20, 6, by + bh - ly - 6);
  seg(ex1, ly - 20, ex1, topY);
  seg(ex2, ly - 20, ex2, topY);
  seg(ex1, topY, bulbX, topY);
  seg(ex2, topY, batX, topY);
  const bulbY = (topY + botY) / 2;
  seg(bulbX, topY, bulbX, bulbY - 13);
  seg(bulbX, bulbY + 13, bulbX, botY);
  seg(bulbX, botY, batX, botY);
  const batY = (topY + botY) / 2;
  seg(batX, topY, batX, batY - 4);
  seg(batX, batY + 4, batX, botY);
  ctx.lineWidth = 3;
  seg(batX - 11, batY - 4, batX + 11, batY - 4);
  ctx.lineWidth = 1.5;
  seg(batX - 6, batY + 4, batX + 6, batY + 4);
  if (glow > 0.02) {
    const g = ctx.createRadialGradient(bulbX, bulbY, 2, bulbX, bulbY, 40 * glow + 8);
    g.addColorStop(0, `rgba(255,214,80,${0.85 * glow})`);
    g.addColorStop(1, "rgba(255,214,80,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bulbX, bulbY, 40 * glow + 8, 0, 7);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(bulbX, bulbY, 13, 0, 7);
  ctx.fillStyle = glow > 0.02 ? `rgba(255,220,90,${0.25 + 0.75 * glow})` : C.bg;
  ctx.fill();
  ctx.stroke();
  txt(`亮度 ${Math.round(glow * 100)}%`, bulbX - 18, bulbY + 30, C.ink, "right", "600 12px " + FF);

  // legend for ion dots
  const species = Object.keys(st.n).filter((k) => st.n[k] > 1e-7);
  let lx = 10;
  const lyy = stack ? ah - 6 : H - 8;
  for (const sp of species) {
    ctx.beginPath();
    ctx.arc(lx + 4, lyy, 3.4, 0, 7);
    ctx.fillStyle = ionCol(C, sp);
    ctx.fill();
    txt(sp, lx + 11, lyy, C.ink);
    ctx.font = "12px " + FF;
    lx += ctx.measureText(sp).width + 24;
  }
  if (st.ppt > 0) txt(`白色沉淀 ${SYSTEMS[sys].pptName}`, lx + 4, lyy, C.mute);

  // κ–V plot
  const box = stack
    ? { L: 46, T: ah + 34, W: W - 64, H: H - ah - 64 }
    : { L: aw + 40, T: 34, W: W - aw - 56, H: H - 74 };
  const { X, Y } = drawPlot(
    ctx,
    C,
    box,
    { x0: 0, x1: 40, y0: 0, y1: YMAX[sys], xlab: "V(滴入) / mL", ylab: "电导率 κ / mS·cm⁻¹", xstep: 10 },
    [{ pts: CURVES[sys], col: alpha(C.ink, 0.25), w: 2 }, { pts: CURVES[sys].filter((p) => p[0] <= v + 1e-9), col: C.red, w: 2.6 }],
  );
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  seg(X(20), box.T, X(20), box.T + box.H);
  ctx.setLineDash([]);
  txt("恰好完全反应", X(20) + 4, box.T + 10, C.mute);
  ctx.beginPath();
  ctx.arc(X(v), Y(st.kappa), 5, 0, 7);
  ctx.fillStyle = C.red;
  ctx.fill();
}

/** One dot per 0.0001 mol of each ion; keep existing dots so they don't jump around. */
function syncDots(prev: Dot[], sys: SysId, v: number) {
  const st = ions(sys, v);
  const out: Dot[] = [];
  for (const [sp, m] of Object.entries(st.n)) {
    const want = Math.round(m / 0.0001);
    const have = prev.filter((d) => d.sp === sp).slice(0, want);
    out.push(...have);
    for (let i = have.length; i < want; i++) out.push({ sp, x: Math.random(), y: Math.random(), vx: Math.random() - 0.5, vy: Math.random() - 0.5 });
  }
  return out;
}

export type LiziHandle = { demo: (sys: SysId, to: number) => void };

export function LiziSim({ ref }: { ref?: React.Ref<LiziHandle> }) {
  const [sys, setSys] = React.useState<SysId>("ba");
  const [v, setV] = React.useState(0);
  const [run, setRun] = React.useState(false);
  const [target, setTarget] = React.useState(40);
  const [spd, setSpd] = React.useState(1);
  const [dots, setDots] = React.useState<Dot[]>([]);
  const rootRef = React.useRef<HTMLDivElement>(null);

  useTicker(true, (dt) => {
    setDots((prev) =>
      syncDots(prev, sys, v).map((d) => {
        let { x, y, vx, vy } = d;
        x += vx * dt * 0.3;
        y += vy * dt * 0.3;
        if (x < 0 || x > 1) vx = -vx;
        if (y < 0 || y > 1) vy = -vy;
        return { ...d, x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)), vx, vy };
      }),
    );
    if (run) {
      const nx = Math.min(target, v + dt * 2 * spd);
      setV(nx);
      if (nx >= target) setRun(false);
    }
  });

  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, sys, v, dots), [sys, v, dots]);

  React.useImperativeHandle(ref, () => ({
    demo(s, to) {
      setSys(s);
      setV(0);
      setTarget(to);
      setSpd(2);
      setRun(true);
      bringIntoView(rootRef.current);
    },
  }));

  const st = ions(sys, v);
  const cells = Object.entries(st.n)
    .filter(([k]) => k !== "H⁺" || sys !== "hac")
    .slice(0, 4)
    .map(([k, m]) => ({ label: `c(${k})`, value: sig(m / st.L, 2) }));
  const note =
    sys === "ba"
      ? v < 19.9
        ? "H⁺ 和 OH⁻ 结合成水，Ba²⁺ 和 SO₄²⁻ 结合成沉淀，溶液里的离子越来越少，灯越来越暗。"
        : v < 20.1
          ? "恰好完全反应：溶液里几乎没有自由移动的离子，灯几乎熄灭。"
          : "H₂SO₄ 过量，H⁺ 和 SO₄²⁻ 越来越多，灯又亮起来。"
      : sys === "na"
        ? v < 19.9
          ? "OH⁻ 被换成了 Cl⁻，离子总数不变但被稀释，而且 Cl⁻ 导电能力不如 OH⁻，灯慢慢变暗。"
          : v < 20.1
            ? "恰好中和：溶液里还有 Na⁺ 和 Cl⁻，灯仍然亮着。"
            : "HCl 过量，导电能力很强的 H⁺ 越来越多，灯变亮。"
        : v < 19.9
          ? "醋酸和氨水都是弱电解质，离子很少；反应生成的 CH₃COONH₄ 是强电解质，完全电离，灯越来越亮。"
          : "醋酸反应完后，再加氨水只是稀释，灯略微变暗。";

  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[600px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(380px,40vw,470px)]">
          <canvas ref={canvasRef} role="img" aria-label="导电性实验：烧杯中的溶液接入灯泡电路，从滴定管滴入另一种溶液，右侧画出电导率随滴入体积的变化" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          两种溶液浓度都是 0.1 mol·L⁻¹。小点代表离子（红色阳离子，蓝色阴离子，每个约 0.0001 mol）。电导率按各离子的极限摩尔电导率估算，只看趋势。
        </p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="烧杯里 ← 滴入"
          value={sys}
          onChange={(s) => {
            setSys(s);
            setV(0);
            setRun(false);
          }}
          options={[
            { value: "ba", label: "Ba(OH)₂ ← H₂SO₄" },
            { value: "na", label: "NaOH ← HCl" },
            { value: "hac", label: "醋酸 ← 氨水" },
          ]}
        />
        <div className="flex gap-2">
          <Button
            variant="fire"
            size="lg"
            className="flex-[2]"
            onClick={() => {
              if (run) return setRun(false);
              if (v >= 39.9) setV(0);
              setTarget(40);
              setRun(true);
            }}
          >
            {run ? "暂停" : v >= 39.9 ? "重新滴定" : "逐滴加入"}
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="flex-1"
            onClick={() => {
              setRun(false);
              setV(0);
            }}
          >
            重置
          </Button>
        </div>
        <LabeledSlider
          label="滴入体积"
          ariaLabel="滴入体积"
          value={v}
          display={`${v.toFixed(1)} mL`}
          min={0}
          max={40}
          step={0.5}
          onChange={(x) => {
            setRun(false);
            setV(x);
          }}
        />
        <Seg
          label="滴加速度"
          value={spd}
          onChange={setSpd}
          options={[
            { value: 1, label: "慢" },
            { value: 2, label: "中" },
            { value: 5, label: "快" },
          ]}
        />
        <Readout
          cols={2}
          cells={[
            { label: "电导率 κ（mS·cm⁻¹）", value: sig(st.kappa, 3), tone: "red" },
            { label: "溶液体积", value: `${(20 + v).toFixed(1)} mL` },
            { label: "沉淀", value: st.ppt > 0 ? `${sig(st.ppt * 233 * 1000, 3)} mg` : "无" },
            ...cells,
          ]}
        />
        <p className="text-[15px]">
          <b>离子方程式：</b>
          {SYSTEMS[sys].eq}
        </p>
        <p className="text-sm leading-relaxed">{note}</p>
      </div>
    </div>
  );
}
