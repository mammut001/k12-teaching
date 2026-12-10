"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg, Toggles } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, sig, tone } from "../_kit";

const NA = 6.02e23;
const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };
/** 3.01×10²³ */
export function sci(x: number) {
  const e = Math.floor(Math.log10(x));
  return `${sig(x / 10 ** e, 3)}×10${String(e).replace(/./g, (ch) => SUP[ch] ?? ch)}`;
}
type Sub = { id: string; f: string; M: number; state: "s" | "l" | "g"; ions?: [string, number][]; soluble?: boolean };
export const SUBS: Sub[] = [
  { id: "nacl", f: "NaCl", M: 58.5, state: "s", ions: [["Na⁺", 1], ["Cl⁻", 1]], soluble: true },
  { id: "naoh", f: "NaOH", M: 40, state: "s", ions: [["Na⁺", 1], ["OH⁻", 1]], soluble: true },
  { id: "na2co3", f: "Na₂CO₃", M: 106, state: "s", ions: [["Na⁺", 2], ["CO₃²⁻", 1]], soluble: true },
  { id: "h2o", f: "H₂O", M: 18, state: "l" },
  { id: "hcl", f: "HCl", M: 36.5, state: "g", ions: [["H⁺", 1], ["Cl⁻", 1]], soluble: true },
  { id: "co2", f: "CO₂", M: 44, state: "g" },
  { id: "cl2", f: "Cl₂", M: 71, state: "g" },
];

/** 配制 500 mL 0.1 mol/L NaOH：称 2.0 g。每个失误改变 n 或 V。 */
export type Slip = "wash" | "spill" | "water" | "warm" | "topup";
export type Sight = "level" | "down" | "up";
export function prep(slips: Record<Slip, boolean>, sight: Sight) {
  let n = 0.05,
    V = 500;
  if (slips.wash) n *= 0.97;
  if (slips.spill) n *= 0.98;
  if (slips.warm) V -= 5; // 热溶液定容，冷却后体积缩小
  if (sight === "down") V -= 3; // 俯视：液面实际低于刻度线
  if (sight === "up") V += 3;
  if (slips.topup) V += 5;
  return { n, V, c: n / (V / 1000) };
}

function drawHub(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, s: Sub, n: number, vs: number) {
  const { txt, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2,
    cy = H / 2,
    dx = Math.min(W * 0.33, 260),
    dy = Math.min(H * 0.34, 150);
  const node = (x: number, y: number, title: string, val: string, sub: string, col: string, off = false) => {
    const w = Math.min(232, W * 0.3),
      h = 74;
    ctx.fillStyle = off ? C.panel : alpha(col, 0.1);
    ctx.strokeStyle = off ? C.line : col;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2, w, h, 10);
    ctx.fill();
    ctx.stroke();
    txt(title, x, y - 20, off ? C.mute : col, "center", "600 13px " + FF);
    txt(val, x, y + 2, off ? C.mute : C.ink, "center", "700 " + (val.length > 14 ? 14 : 18) + "px " + FF);
    txt(sub, x, y + 24, C.mute, "center", (sub.length > 18 ? "11px " : "12px ") + FF);
  };
  const gas = s.state === "g";
  const sol = !!s.soluble;
  /** draws "× N_A" with a real subscript A */
  const lab = (s: string, x: number, y: number, col: string, al: CanvasTextAlign) => {
    if (!s.includes("_A")) return txt(s, x, y, col, al, "13px " + FF);
    const base = s.replace("_A", "");
    ctx.font = "13px " + FF;
    const w = ctx.measureText(base).width + 6;
    const x0 = al === "center" ? x - w / 2 : al === "right" ? x - w : x;
    txt(base, x0, y, col, "left", "13px " + FF);
    txt("A", x0 + w - 6, y + 5, col, "left", "10px " + FF);
  };
  const link = (x1: number, y1: number, x2: number, y2: number, up: string, down: string, off: boolean) => {
    const col = off ? C.line : C.blue;
    const mx = (x1 + x2) / 2,
      my = (y1 + y2) / 2;
    const ox = y1 === y2 ? 0 : 10,
      oy = y1 === y2 ? 10 : 0;
    arrow(x1 - ox, y1 - oy, x2 - ox, y2 - oy, col, 1.8);
    arrow(x2 + ox, y2 + oy, x1 + ox, y1 + oy, col, 1.8);
    lab(up, mx - ox * 2.6, my - oy * 2.2, off ? C.mute : C.ink, y1 === y2 ? "center" : "right");
    lab(down, mx + ox * 2.6, my + oy * 2.2, off ? C.mute : C.ink, y1 === y2 ? "center" : "left");
  };
  const gap = 46;
  link(cx - 62, cy, cx - dx + 95, cy, `÷ M`, `× M`, false);
  link(cx + 62, cy, cx + dx - 95, cy, `× N_A`, `÷ N_A`, false);
  link(cx, cy - gap, cx, cy - dy + 37, `× 22.4`, `÷ 22.4`, !gas);
  link(cx, cy + gap, cx, cy + dy - 37, `÷ V(溶液)`, `× V(溶液)`, !sol);

  ctx.fillStyle = alpha(C.red, 0.12);
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, 7);
  ctx.fill();
  ctx.stroke();
  txt("物质的量 n", cx, cy - 16, C.red, "center", "600 13px " + FF);
  txt(`${sig(n)} mol`, cx, cy + 8, C.ink, "center", "700 19px " + FF);

  node(cx - dx, cy, "质量 m", `${sig(n * s.M, 4)} g`, `M = ${s.M} g·mol⁻¹`, C.ink);
  node(cx + dx, cy, "粒子数 N", sci(n * NA), s.ions ? `含 ${s.ions.map(([k, c]) => `${k} ${sci(c * n * NA)}`).join("、")}` : "分子", C.ink);
  node(cx, cy - dy, "气体体积 V（标准状况）", gas ? `${sig(n * 22.4, 4)} L` : "不能用 22.4", gas ? "Vₘ = 22.4 L·mol⁻¹" : s.state === "l" ? "标准状况下 H₂O 不是气体" : "固体，没有气体摩尔体积", C.ink, !gas);
  node(cx, cy + dy, "物质的量浓度 c", sol ? `${sig(n / (vs / 1000))} mol·L⁻¹` : "—", sol ? `配成 ${vs} mL 溶液` : "这里不讨论它的溶液", C.ink, !sol);
}

function drawFlask(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, sight: Sight, slips: Record<Slip, boolean>) {
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const fx = Math.min(W * 0.32, 210),
    base = H - 30,
    br = Math.min(78, H * 0.2),
    neckW = 22,
    markY = H * 0.3;
  const r = prep(slips, sight);
  const lv = markY + (r.V - 500) * -5; // the liquid surface relative to the mark, exaggerated
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  // body + neck as one path
  const body = () => {
    ctx.beginPath();
    ctx.moveTo(fx - neckW / 2, 26);
    ctx.lineTo(fx - neckW / 2, base - br * 1.7);
    ctx.bezierCurveTo(fx - br * 1.25, base - br * 1.4, fx - br * 1.2, base, fx - br * 0.6, base);
    ctx.lineTo(fx + br * 0.6, base);
    ctx.bezierCurveTo(fx + br * 1.2, base, fx + br * 1.25, base - br * 1.4, fx + neckW / 2, base - br * 1.7);
    ctx.lineTo(fx + neckW / 2, 26);
  };
  ctx.save();
  body();
  ctx.clip();
  ctx.fillStyle = alpha(C.blue, 0.16);
  ctx.fillRect(0, lv, W, H);
  ctx.restore();
  body();
  ctx.stroke();
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 1.5;
  seg(fx - neckW / 2 - 6, markY, fx + neckW / 2 + 6, markY);
  txt("刻度线 500 mL", fx + neckW / 2 + 10, markY, C.red);
  // meniscus
  ctx.strokeStyle = C.blue;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(fx - neckW / 2, lv - 3);
  ctx.quadraticCurveTo(fx, lv + 4, fx + neckW / 2, lv - 3);
  ctx.stroke();
  // eye and line of sight
  const ex = fx + Math.min(W * 0.42, 300),
    ey = sight === "down" ? markY - 90 : sight === "up" ? markY + 90 : markY;
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.ellipse(ex, ey, 16, 9, 0, 0, 7);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ex - 5, ey, 4.5, 0, 7);
  ctx.fill();
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = C.mute;
  const mx = fx + neckW / 2;
  seg(ex - 18, ey, mx - (ex - 18 - mx) * 0.25, markY - (ey - markY) * 0.25);
  ctx.setLineDash([]);
  txt(sight === "down" ? "俯视" : sight === "up" ? "仰视" : "平视", ex, ey + 22, C.ink, "center", "600 13px " + FF);
  txt(
    sight === "level" ? "视线、刻度线、凹液面最低处在同一水平" : sight === "down" ? "视线从上往下，看到“到刻度”时液面其实还没到" : "视线从下往上，看到“到刻度”时液面已经超过",
    W - 10,
    H - 12,
    C.mute,
    "right",
  );
  const d = r.c - 0.1;
  txt(`实际浓度 ${sig(r.c, 4)} mol·L⁻¹`, ex, 34, C.ink, "center", "700 16px " + FF);
  txt(Math.abs(d) < 1e-6 ? "无影响" : d > 0 ? "偏高" : "偏低", ex, 58, Math.abs(d) < 1e-6 ? tone(C, "#18703f", "#52c98a") : C.red, "center", "700 15px " + FF);
}

export type WzlHandle = { showHub: (id: string, n: number) => void; showPrep: (slips: Partial<Record<Slip, boolean>>, sight: Sight) => void };

const NO_SLIPS: Record<Slip, boolean> = { wash: false, spill: false, water: false, warm: false, topup: false };

export function WzlSim({ ref }: { ref?: React.Ref<WzlHandle> }) {
  const [mode, setMode] = React.useState<"hub" | "prep">("hub");
  const [sid, setSid] = React.useState("na2co3");
  const [n, setN] = React.useState(0.5);
  const [vs, setVs] = React.useState(500);
  const [slips, setSlips] = React.useState<Record<Slip, boolean>>(NO_SLIPS);
  const [sight, setSight] = React.useState<Sight>("level");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const s = SUBS.find((x) => x.id === sid)!;

  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => (mode === "hub" ? drawHub(ctx, W, H, C, s, n, vs) : drawFlask(ctx, W, H, C, sight, slips)),
    [mode, sid, n, vs, slips, sight],
  );

  React.useImperativeHandle(ref, () => ({
    showHub(id, nn) {
      setMode("hub");
      setSid(id);
      setN(nn);
      bringIntoView(rootRef.current);
    },
    showPrep(sl, si) {
      setMode("prep");
      setSlips({ ...NO_SLIPS, ...sl });
      setSight(si);
      bringIntoView(rootRef.current);
    },
  }));

  const r = prep(slips, sight);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(380px,42vw,480px)] overflow-hidden rounded-lg border bg-background">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={mode === "hub" ? "以物质的量为中心的换算图：质量、粒子数、气体体积、浓度" : "容量瓶定容：视线与刻度线"}
            className="absolute inset-0 size-full"
          />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {mode === "hub"
            ? <>N<sub>A</sub> 取 6.02×10²³ mol⁻¹。灰色的箭头表示这一步对当前物质不适用。</>
            : "目标：用 2.0 g NaOH 配制 500 mL 0.1 mol·L⁻¹ 溶液。图中液面偏离刻度的程度被放大了，便于观察。"}
        </p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          value={mode}
          onChange={setMode}
          options={[
            { value: "hub", label: "物质的量换算" },
            { value: "prep", label: "配制溶液与误差" },
          ]}
        />
        {mode === "hub" ? (
          <>
            <Seg label="物质" value={sid} onChange={setSid} options={SUBS.map((x) => ({ value: x.id, label: x.f }))} />
            <LabeledSlider label="物质的量 n" ariaLabel="物质的量" value={n} display={`${sig(n)} mol`} min={0.05} max={2} step={0.05} onChange={setN} />
            <Seg
              label="配成溶液的体积"
              value={vs}
              onChange={setVs}
              options={[100, 250, 500, 1000].map((x) => ({ value: x, label: `${x} mL` }))}
            />
            <Readout
              cols={2}
              cells={[
                { label: "m = n·M", value: `${sig(n * s.M, 4)} g` },
                { label: <>N = n·N<sub>A</sub></>, value: sci(n * NA) },
                { label: "V = n·Vₘ（标况）", value: s.state === "g" ? `${sig(n * 22.4, 4)} L` : "不适用", tone: "blue" },
                { label: "c = n / V(溶液)", value: s.soluble ? `${sig(n / (vs / 1000))} mol·L⁻¹` : "—", tone: "red" },
              ]}
            />
          </>
        ) : (
          <>
            <Seg
              label="定容时的视线"
              value={sight}
              onChange={setSight}
              options={[
                { value: "level", label: "平视" },
                { value: "down", label: "俯视" },
                { value: "up", label: "仰视" },
              ]}
            />
            <div>
              <div className="mb-1 text-[15px]">操作失误（可多选）</div>
              <Toggles
                value={slips}
                onChange={(k, on) => setSlips({ ...slips, [k]: on })}
                items={[
                  { key: "water", label: "容量瓶里原有少量水" },
                  { key: "wash", label: "未洗涤烧杯和玻璃棒" },
                  { key: "spill", label: "转移时溶液洒出" },
                  { key: "warm", label: "未冷却就定容" },
                  { key: "topup", label: "摇匀后液面下降又加水" },
                ]}
              />
            </div>
            <Readout
              cols={2}
              cells={[
                { label: "n(NaOH)", value: `${sig(r.n, 4)} mol` },
                { label: "V(溶液)", value: `${sig(r.V, 4)} mL` },
                { label: "实际 c", value: `${sig(r.c, 4)} mol·L⁻¹`, tone: "red" },
                { label: "结论", value: Math.abs(r.c - 0.1) < 1e-9 ? "无影响" : r.c > 0.1 ? "偏高" : "偏低" },
              ]}
            />
            <p className="text-sm leading-relaxed">
              判断方法：c = n / V。看失误让溶质 n 变了还是溶液体积 V 变了。容量瓶里原有的水，最后都会被定容时加的水补齐，不影响 V。
            </p>
          </>
        )}
      </div>
    </div>
  );
}
