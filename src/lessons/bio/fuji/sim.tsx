"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, sig, tone } from "../_kit";

export type Mode = "bio" | "foot";
export const CHAIN = ["水", "浮游植物", "浮游动物", "小鱼", "大鱼", "鱼鹰"];
export const conc = (c0: number, f: number) => CHAIN.map((_, i) => c0 * f ** i);
const sci = (v: number) => {
  if (v >= 0.01 && v < 1000) return sig(v, 3);
  const e = Math.floor(Math.log10(v));
  const m = v / 10 ** e;
  const sup = String(e)
    .split("")
    .map((d) => ({ "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" })[d] ?? d)
    .join("");
  return `${sig(m, 3)}×10${sup}`;
};
export { sci };

/** Rough, illustrative footprint coefficients (global hectares per person). */
export const FOOT = {
  diet: { name: "饮食", opts: [["素食为主", 0.6], ["荤素搭配", 1.0], ["肉食为主", 1.6]] as [string, number][] },
  move: { name: "出行", opts: [["步行、公交", 0.2], ["偶尔开车", 0.6], ["天天开车", 1.2]] as [string, number][] },
  home: { name: "用电用能", opts: [["很节约", 0.3], ["一般", 0.6], ["较多", 1.0]] as [string, number][] },
  goods: { name: "购物消费", opts: [["很少", 0.3], ["一般", 0.6], ["较多", 1.0]] as [string, number][] },
};
export type FootKey = keyof typeof FOOT;
export type FootSel = Record<FootKey, number>;
export const BIOCAP = 1.6;
export const footTotal = (s: FootSel) => (Object.keys(FOOT) as FootKey[]).reduce((a, k) => a + FOOT[k].opts[s[k]][1], 0);

function drawBio(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c0: number, f: number, limit: number) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const v = conc(c0, f);
  const L = 60,
    R = W - 14,
    T = 40,
    B = H - 64;
  const lo = Math.floor(Math.log10(c0)) - 0.2,
    hi = Math.max(Math.log10(v[v.length - 1]), Math.log10(limit)) + 0.6;
  const Y = (x: number) => B - ((Math.log10(x) - lo) / (hi - lo)) * (B - T);
  txt("有害物质浓度（ppm，对数刻度）", L, 16, C.ink, "left", "700 13px " + FF);
  for (let e = Math.ceil(lo); e <= Math.floor(hi); e++) {
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(L, Y(10 ** e));
    ctx.lineTo(R, Y(10 ** e));
    ctx.stroke();
    txt(sci(10 ** e), L - 6, Y(10 ** e), C.mute, "right", "10px " + FF);
  }
  const n = CHAIN.length;
  const bw = (R - L) / n;
  v.forEach((x, i) => {
    const xx = L + i * bw + bw * 0.18;
    const danger = x > limit;
    ctx.fillStyle = danger ? alpha(C.red, 0.75) : alpha(tone(C, "#2c7a6e", "#5cc0b0"), 0.55 + 0.07 * i);
    ctx.fillRect(xx, Y(x), bw * 0.64, B - Y(x));
    txt(sci(x), xx + bw * 0.32, Y(x) - 9, danger ? C.red : C.ink, "center", "600 11px " + FF);
    txt(CHAIN[i], xx + bw * 0.32, B + 14, C.ink, "center", "600 12px " + FF);
    if (i > 0) txt(`×${f}`, L + i * bw, B + 32, C.mute, "center", "11px " + FF);
  });
  ctx.strokeStyle = C.red;
  ctx.setLineDash([6, 4]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(L, Y(limit));
  ctx.lineTo(R, Y(limit));
  ctx.stroke();
  ctx.setLineDash([]);
  txt(`可能危害健康的浓度 ${sci(limit)}`, R, Y(limit) - 8, C.red, "right", "600 11px " + FF);
  txt("营养级越高，体内浓度越高 →", R, B + 50, C.mute, "right", "11px " + FF);
}

function drawFoot(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, s: FootSel) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const keys = Object.keys(FOOT) as FootKey[];
  const tot = footTotal(s);
  const L = 20,
    R = W - 20;
  const maxT = 4.8;
  const X = (v: number) => L + (v / maxT) * (R - L);
  const y = 70,
    h = 46;
  txt("我的生态足迹（全球公顷 / 人，示意）", L, 16, C.ink, "left", "700 13px " + FF);
  const cols = [tone(C, "#e07a3a", "#f0a060"), tone(C, "#3b7fd4", "#6fb2f0"), tone(C, "#9b59b6", "#c39be0"), tone(C, "#2e7d32", "#7cc47a")];
  let x0 = 0;
  keys.forEach((k, i) => {
    const v = FOOT[k].opts[s[k]][1];
    ctx.fillStyle = cols[i];
    ctx.fillRect(X(x0), y, X(x0 + v) - X(x0), h);
    x0 += v;
  });
  // legend
  let lx = L;
  keys.forEach((k, i) => {
    ctx.fillStyle = cols[i];
    ctx.fillRect(lx, y + h + 12, 12, 12);
    txt(FOOT[k].name, lx + 16, y + h + 18, C.ink, "left", "11px " + FF);
    ctx.font = "11px " + FF;
    lx += 16 + ctx.measureText(FOOT[k].name).width + 14;
  });
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(X(BIOCAP), y - 18);
  ctx.lineTo(X(BIOCAP), y + h + 18);
  ctx.stroke();
  ctx.setLineDash([]);
  txt(`人均生态承载力约 ${BIOCAP}`, X(BIOCAP) + 4, y - 12, C.ink, "left", "600 11px " + FF);
  txt(`合计 ${tot.toFixed(1)}`, X(tot) + 6, y + h / 2, tot > BIOCAP ? C.red : C.ink, "left", "700 13px " + FF);
  // earths
  const earths = tot / BIOCAP;
  const r = Math.min(40, (W - 60) / 12);
  const ey = y + h + 72 + r;
  txt(`如果人人都这样生活，需要 ${earths.toFixed(1)} 个地球`, L, ey - r - 18, earths > 1 ? C.red : C.ink, "left", "700 14px " + FF);
  for (let k = 0; k < Math.ceil(earths); k++) {
    const cx = L + r + k * (2 * r + 10),
      cy = ey;
    const part = Math.min(1, earths - k);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 7);
    ctx.clip();
    ctx.fillStyle = alpha(tone(C, "#3b7fd4", "#2c5f99"), 0.25);
    ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    ctx.fillStyle = tone(C, "#3b7fd4", "#4f8fe0");
    ctx.fillRect(cx - r, cy - r, 2 * r * part, 2 * r);
    ctx.fillStyle = alpha(tone(C, "#2e7d32", "#7cc47a"), 0.9);
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.25, cy - r * 0.2, r * 0.35, r * 0.25, 0.5, 0, 7);
    ctx.ellipse(cx + r * 0.3, cy + r * 0.3, r * 0.25, r * 0.18, -0.4, 0, 7);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 7);
    ctx.stroke();
  }
  txt(earths > 1 ? "生态足迹超过生态承载力：生态赤字" : "生态足迹没有超过生态承载力", L, ey + r + 22, earths > 1 ? C.red : tone(C, "#2e7d32", "#7cc47a"), "left", "600 12px " + FF);
}

export type FjHandle = { set: (s: { mode?: Mode; f?: number; foot?: Partial<FootSel> }) => void };

export function FujiSim({ ref }: { ref?: React.Ref<FjHandle> }) {
  const [mode, setMode] = React.useState<Mode>("bio");
  const [e0, setE0] = React.useState(-5); // log10 of water concentration
  const [f, setF] = React.useState(10);
  const [foot, setFoot] = React.useState<FootSel>({ diet: 1, move: 1, home: 1, goods: 1 });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const c0 = 2 * 10 ** e0;
  const limit = 5;
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => (mode === "bio" ? drawBio(ctx, W, H, C, c0, f, limit) : drawFoot(ctx, W, H, C, foot)), [mode, c0, f, foot]);
  React.useImperativeHandle(ref, () => ({
    set(s) {
      if (s.mode) setMode(s.mode);
      if (s.f) setF(s.f);
      if (s.foot) setFoot({ diet: 1, move: 1, home: 1, goods: 1, ...s.foot });
      bringIntoView(rootRef.current);
    },
  }));
  const v = conc(c0, f);
  const tot = footTotal(foot);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[420px] overflow-hidden rounded-lg border bg-background">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={mode === "bio" ? `水中浓度 ${sci(c0)} ppm，鱼鹰体内 ${sci(v[v.length - 1])} ppm，是水中的 ${sci(f ** 5)} 倍` : `生态足迹 ${tot.toFixed(1)} 全球公顷，相当于 ${(tot / BIOCAP).toFixed(1)} 个地球`}
            className="absolute inset-0 size-full"
          />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {mode === "bio"
            ? "DDT、汞等难以降解的物质被生物吸收后，积蓄在体内，不易排出，随食物链逐级积累（数值为示意）。"
            : "系数是为了说明问题而设的粗略值，不是精确测算；真实的生态足迹要按耕地、草地、林地、渔业用地、建设用地和碳足迹分别计算。"}
        </p>
      </div>
      <div className="grid content-start gap-4">
        <Seg
          label="看什么"
          value={mode}
          options={[
            { value: "bio" as Mode, label: "生物富集" },
            { value: "foot" as Mode, label: "生态足迹" },
          ]}
          onChange={setMode}
        />
        {mode === "bio" ? (
          <>
            <LabeledSlider label="湖水中的浓度" value={e0 * 10} display={`${sci(c0)} ppm`} min={-60} max={-40} step={5} onChange={(x) => setE0(x / 10)} ariaLabel="湖水中有害物质浓度" />
            <LabeledSlider label="每升高一个营养级，浓度变为几倍" value={f} display={`${f} 倍`} min={2} max={20} step={1} onChange={setF} ariaLabel="富集倍数" />
            <Readout
              cells={[
                { label: "小鱼体内", value: `${sci(v[3])} ppm` },
                { label: "鱼鹰体内", value: `${sci(v[5])} ppm`, tone: v[5] > limit ? "red" : undefined },
                { label: "鱼鹰 / 水", value: `${sci(f ** 5)} 倍` },
              ]}
              cols={3}
            />
          </>
        ) : (
          <>
            {(Object.keys(FOOT) as FootKey[]).map((k) => (
              <Seg key={k} label={FOOT[k].name} value={foot[k]} options={FOOT[k].opts.map(([nm], i) => ({ value: i, label: nm }))} onChange={(i) => setFoot({ ...foot, [k]: i })} />
            ))}
            <Readout
              cells={[
                { label: "生态足迹", value: `${tot.toFixed(1)} 全球公顷`, tone: tot > BIOCAP ? "red" : undefined },
                { label: "相当于", value: `${(tot / BIOCAP).toFixed(1)} 个地球` },
              ]}
              cols={2}
            />
          </>
        )}
      </div>
    </div>
  );
}
