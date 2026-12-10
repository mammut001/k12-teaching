"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, tone, useTicker } from "../_kit";

export type Organ = "root" | "bud" | "stem";
export const ORGANS: Record<Organ, { name: string; opt: number; col: [string, string] }> = {
  root: { name: "根", opt: -10, col: ["#a0522d", "#d9956a"] },
  bud: { name: "芽", opt: -8, col: ["#2e7d32", "#7cc47a"] },
  stem: { name: "茎", opt: -4.5, col: ["#1f6fb8", "#6fb2f0"] },
};
/** Growth effect at log10 concentration x: >0 promotes, <0 inhibits. */
export function effect(o: Organ, x: number) {
  const d = x - ORGANS[o].opt;
  return Math.exp(-((d / 1.3) ** 2)) - 1 / (1 + Math.exp(-(d - 1.56) / 0.4));
}
export const verdict = (e: number) => (e > 0.04 ? "促进" : e < -0.04 ? "抑制" : "几乎不影响");

export type Scene = "light" | "flat" | "apex";
export const SCENES: Record<Scene, string> = { light: "单侧光照射", flat: "幼苗横放", apex: "顶端优势" };
type Pt = { organ: Organ; x: number; label: string };
export function scenePoints(s: Scene, cut: boolean): Pt[] {
  if (s === "light")
    return [
      { organ: "stem", x: -6.0, label: "向光侧" },
      { organ: "stem", x: -5.0, label: "背光侧" },
    ];
  if (s === "flat")
    return [
      { organ: "stem", x: -5.7, label: "茎上侧" },
      { organ: "stem", x: -4.6, label: "茎下侧" },
      { organ: "root", x: -9.7, label: "根上侧" },
      { organ: "root", x: -8.4, label: "根下侧" },
    ];
  return cut
    ? [{ organ: "bud", x: -8.4, label: "侧芽（去顶后）" }]
    : [
        { organ: "bud", x: -8.2, label: "顶芽" },
        { organ: "bud", x: -5.6, label: "侧芽" },
      ];
}

const X0 = -12,
  X1 = -2;

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, x: number, scene: Scene, cut: boolean, prog: number) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const wide = W >= 700;
  const box = wide ? { L: 52, T: 44, W: W * 0.56 - 60, H: H - 96 } : { L: 44, T: 40, W: W - 60, H: H * 0.46 - 70 };
  const X = (v: number) => box.L + ((v - X0) / (X1 - X0)) * box.W;
  const Y = (e: number) => box.T + box.H / 2 - e * (box.H / 2.3);
  txt("生长素对不同器官的作用", box.L, 16, C.ink, "left", "700 13px " + FF);
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 1;
  for (let v = X0; v <= X1; v += 2) {
    ctx.beginPath();
    ctx.moveTo(X(v), box.T);
    ctx.lineTo(X(v), box.T + box.H);
    ctx.stroke();
    txt(`10${["⁻¹²", "⁻¹⁰", "⁻⁸", "⁻⁶", "⁻⁴", "⁻²"][(v - X0) / 2]}`, X(v), box.T + box.H + 12, C.mute, "center", "11px " + FF);
  }
  txt("生长素浓度 / (mol·L⁻¹)", box.L + box.W, box.T + box.H + 28, C.mute, "right", "11px " + FF);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(box.L, Y(0));
  ctx.lineTo(box.L + box.W, Y(0));
  ctx.moveTo(box.L, box.T);
  ctx.lineTo(box.L, box.T + box.H);
  ctx.stroke();
  txt("促进", box.L - 6, box.T + 10, C.mute, "right", "11px " + FF);
  txt("0", box.L - 6, Y(0), C.mute, "right", "11px " + FF);
  txt("抑制", box.L - 6, box.T + box.H - 10, C.mute, "right", "11px " + FF);
  for (const o of Object.keys(ORGANS) as Organ[]) {
    const col = tone(C, ORGANS[o].col[0], ORGANS[o].col[1]);
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const v = X0 + (i / 200) * (X1 - X0);
      if (i) ctx.lineTo(X(v), Y(effect(o, v)));
      else ctx.moveTo(X(v), Y(effect(o, v)));
    }
    ctx.stroke();
    txt(ORGANS[o].name, X(ORGANS[o].opt) + 12, Y(effect(o, ORGANS[o].opt)) - 4, col, "left", "700 13px " + FF);
  }
  // slider line
  ctx.strokeStyle = alpha(C.ink, 0.6);
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(X(x), box.T);
  ctx.lineTo(X(x), box.T + box.H);
  ctx.stroke();
  ctx.setLineDash([]);
  // scenario points
  const pts = scenePoints(scene, cut);
  pts.forEach((p, i) => {
    const col = tone(C, ORGANS[p.organ].col[0], ORGANS[p.organ].col[1]);
    const px = X(p.x),
      py = Y(effect(p.organ, p.x));
    ctx.fillStyle = col;
    ctx.strokeStyle = C.bg;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, 7);
    ctx.fill();
    ctx.stroke();
    const up = i % 2 === 0;
    txt(p.label, px + (up ? -8 : 8), py + (up ? -12 : 14), col, up ? "right" : "left", "600 11px " + FF);
  });

  // ---- plant ----
  const pa = wide ? { x: W * 0.56 + 10, y: 10, w: W * 0.44 - 20, h: H - 20 } : { x: 10, y: H * 0.46 + 6, w: W - 20, h: H * 0.54 - 16 };
  ctx.fillStyle = alpha(tone(C, "#8d6e4f", "#5a4632"), 0.18);
  const stemC = tone(C, "#3f8f3a", "#7cc47a"),
    rootC = tone(C, "#a0522d", "#d9956a");
  if (scene === "light") {
    const bx = pa.x + pa.w * 0.55,
      by = pa.y + pa.h - 24;
    ctx.fillRect(pa.x, by, pa.w, 24);
    // light from the left
    ctx.strokeStyle = tone(C, "#e0a800", "#f0c050");
    ctx.lineWidth = 2;
    for (let k = 0; k < 4; k++) {
      const y = pa.y + 40 + k * 22;
      ctx.beginPath();
      ctx.moveTo(pa.x + 8, y);
      ctx.lineTo(pa.x + pa.w * 0.3, y);
      ctx.lineTo(pa.x + pa.w * 0.3 - 7, y - 4);
      ctx.moveTo(pa.x + pa.w * 0.3, y);
      ctx.lineTo(pa.x + pa.w * 0.3 - 7, y + 4);
      ctx.stroke();
    }
    txt("单侧光", pa.x + 8, pa.y + 24, tone(C, "#b08400", "#f0c050"), "left", "600 12px " + FF);
    const bend = (effect("stem", -5.0) - effect("stem", -6.0)) * 1.4 * prog; // toward the light
    const len = pa.h * 0.62;
    ctx.strokeStyle = stemC;
    ctx.lineWidth = 16;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bx, by);
    const n = 20;
    let px = bx,
      py = by,
      ang = -Math.PI / 2;
    for (let i = 1; i <= n; i++) {
      const frac = i / n;
      ang -= (bend / n) * (frac > 0.3 ? 1.4 : 0.3);
      px += Math.cos(ang) * (len / n);
      py += Math.sin(ang) * (len / n);
      ctx.lineTo(px, py);
    }
    ctx.stroke();
    txt("背光侧生长快", bx + 16, by - len * 0.45, C.ink, "left", "12px " + FF);
    txt("向光侧", bx - 16, by - len * 0.45, C.mute, "right", "12px " + FF);
  } else if (scene === "flat") {
    const cx = pa.x + pa.w * 0.5,
      cy = pa.y + pa.h * 0.5;
    const bs = (effect("stem", -4.6) - effect("stem", -5.7)) * 1.5 * prog;
    const br = (effect("root", -9.7) - effect("root", -8.4)) * 0.9 * prog;
    const grow = (dir: number, bendSign: number, amount: number, col: string, len: number, w: number) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      let px = cx,
        py = cy,
        ang = dir > 0 ? 0 : Math.PI;
      const n = 20;
      for (let i = 1; i <= n; i++) {
        if (i / n > 0.35) ang += (bendSign * amount) / n / 0.65;
        px += Math.cos(ang) * (len / n);
        py += Math.sin(ang) * (len / n);
        ctx.lineTo(px, py);
      }
      ctx.stroke();
      return [px, py];
    };
    grow(1, -1, bs, stemC, pa.w * 0.42, 12); // stem to the right, bends up
    grow(-1, -1, br, rootC, pa.w * 0.36, 8); // root to the left, bends down (angle from π increasing → down? handled by sign)
    ctx.fillStyle = tone(C, "#c9a26a", "#8a6a40");
    ctx.beginPath();
    ctx.ellipse(cx, cy, 14, 10, 0, 0, 7);
    ctx.fill();
    txt("茎：下侧浓度高，促进更多 → 向上弯（背地性）", pa.x + 6, pa.y + 16, stemC, "left", "600 11px " + FF);
    txt("根：下侧浓度高，反而抑制 → 向下弯（向地性）", pa.x + 6, pa.y + pa.h - 10, rootC, "left", "600 11px " + FF);
    txt("重力 ↓", pa.x + pa.w - 6, cy + 30, C.mute, "right", "12px " + FF);
  } else {
    const bx = pa.x + pa.w * 0.5,
      by = pa.y + pa.h - 20;
    ctx.fillRect(pa.x, by, pa.w, 20);
    const h = pa.h * 0.72;
    ctx.strokeStyle = stemC;
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx, by - h);
    ctx.stroke();
    if (!cut) {
      ctx.fillStyle = tone(C, "#2e7d32", "#7cc47a");
      ctx.beginPath();
      ctx.ellipse(bx, by - h - 8, 8, 13, 0, 0, 7);
      ctx.fill();
      txt("顶芽", bx + 12, by - h - 8, C.ink, "left", "600 12px " + FF);
    } else {
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx - 10, by - h - 4);
      ctx.lineTo(bx + 10, by - h + 4);
      ctx.stroke();
      txt("去掉顶芽", bx + 12, by - h - 4, C.red, "left", "600 12px " + FF);
    }
    // lateral buds: near the top they are inhibited unless the apex is removed
    for (let k = 0; k < 4; k++) {
      const y = by - h * (0.25 + k * 0.2);
      const sgn = k % 2 ? 1 : -1;
      const nearTop = k >= 2;
      const L = cut ? 12 + (pa.w * 0.18 + k * 6) * prog : nearTop ? 6 : 10 + k * 4;
      ctx.strokeStyle = stemC;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(bx, y);
      ctx.lineTo(bx + sgn * L, y - L * 0.5);
      ctx.stroke();
      ctx.fillStyle = tone(C, "#2e7d32", "#7cc47a");
      ctx.beginPath();
      ctx.ellipse(bx + sgn * L, y - L * 0.5, 5, 8, sgn * 0.8, 0, 7);
      ctx.fill();
    }
    txt(cut ? "侧芽生长素浓度降低，开始生长" : "侧芽处生长素积累，浓度过高，生长受抑制", pa.x + 6, pa.y + 16, C.ink, "left", "600 11px " + FF);
  }
}

export type SzHandle = { set: (s: { x?: number; scene?: Scene; cut?: boolean }) => void };

export function ShengzhangsuSim({ ref }: { ref?: React.Ref<SzHandle> }) {
  const [x, setX] = React.useState(-6);
  const [scene, setScene] = React.useState<Scene>("flat");
  const [cut, setCut] = React.useState(false);
  const [prog, setProg] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  useTicker(prog < 1, (dt) => setProg((p) => Math.min(1, p + dt / 2)));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, x, scene, cut, prog), [x, scene, cut, prog]);
  React.useImperativeHandle(ref, () => ({
    set(s) {
      if (s.x !== undefined) setX(s.x);
      if (s.scene) setScene(s.scene);
      if (s.cut !== undefined) setCut(s.cut);
      setProg(0);
      bringIntoView(rootRef.current);
    },
  }));
  const sup = (v: number) => `10^${v.toFixed(1)}`;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[640px] overflow-hidden rounded-lg border bg-background lg:h-[440px]">
          <canvas ref={canvasRef} role="img" aria-label={`生长素浓度 ${sup(x)} mol/L：根${verdict(effect("root", x))}，芽${verdict(effect("bud", x))}，茎${verdict(effect("stem", x))}`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">曲线按教材中的示意图绘制：同一浓度对不同器官作用不同，根最敏感，茎最不敏感。圆点是右边情景中各部位的生长素浓度（示意）。</p>
      </div>
      <div className="grid content-start gap-4">
        <LabeledSlider label="生长素浓度（虚线）" value={Math.round(x * 10)} display={`${sup(x)} mol/L`} min={-120} max={-20} step={1} onChange={(v) => setX(v / 10)} ariaLabel="生长素浓度的对数" />
        <Readout
          cells={(Object.keys(ORGANS) as Organ[]).map((o) => ({ label: ORGANS[o].name, value: verdict(effect(o, x)), tone: effect(o, x) < -0.04 ? ("red" as const) : undefined }))}
          cols={3}
        />
        <Seg label="情景" value={scene} options={(Object.keys(SCENES) as Scene[]).map((s) => ({ value: s, label: SCENES[s] }))} onChange={(s) => (setScene(s), setProg(0))} />
        {scene === "apex" ? (
          <Seg
            label="顶芽"
            value={cut ? "y" : "n"}
            options={[
              { value: "n", label: "保留" },
              { value: "y", label: "去掉" },
            ]}
            onChange={(v) => (setCut(v === "y"), setProg(0))}
          />
        ) : null}
      </div>
    </div>
  );
}
