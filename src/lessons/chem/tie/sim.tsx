"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, sig, tone, useTicker } from "../_kit";

export type St = {
  fe2: number;
  fe3: number;
  cu2: number;
  fe: number; // mol of iron powder left
  cu: number; // mol of copper powder left
  scn: boolean;
  /** precipitates after NaOH */
  oh2: number; // Fe(OH)2
  oh3: number; // Fe(OH)3
  cuoh: number;
  base: boolean;
  log: string[];
};
export type Reagent = "fe" | "cu" | "cl2" | "scn" | "naoh";

export const start = (kind: "fe3" | "fe2"): St => ({
  fe2: kind === "fe2" ? 0.01 : 0,
  fe3: kind === "fe3" ? 0.01 : 0,
  cu2: 0,
  fe: 0,
  cu: 0,
  scn: false,
  oh2: 0,
  oh3: 0,
  cuoh: 0,
  base: false,
  log: [kind === "fe3" ? "FeCl₃ 溶液：Fe³⁺ 0.01 mol" : "FeCl₂ 溶液：Fe²⁺ 0.01 mol"],
});

/** Add a reagent and let everything that can react, react (Fe³⁺ is the stronger oxidant, so it goes first). */
export function add(s0: St, r: Reagent): St {
  const s = { ...s0, log: [...s0.log] };
  const say = (t: string) => s.log.push(t);
  if (r === "fe") s.fe += 0.005;
  if (r === "cu") s.cu += 0.005;
  if (r === "cl2" && !s.base) {
    const x = Math.min(0.0025, s.fe2 / 2);
    s.fe2 -= 2 * x;
    s.fe3 += 2 * x;
    say(x > 0 ? "2Fe²⁺ + Cl₂ = 2Fe³⁺ + 2Cl⁻" : "加入氯水：没有 Fe²⁺ 可以被氧化");
  }
  if (r === "scn") {
    s.scn = true;
    say(s.fe3 > 1e-6 ? "Fe³⁺ + 3SCN⁻ = Fe(SCN)₃（血红色）" : "加入 KSCN：没有 Fe³⁺，溶液不变红");
  }
  if (r === "naoh" && !s.base) {
    s.base = true;
    if (s.fe2 > 1e-9) say("Fe²⁺ + 2OH⁻ = Fe(OH)₂↓（白色）");
    if (s.fe3 > 1e-9) say("Fe³⁺ + 3OH⁻ = Fe(OH)₃↓（红褐色）");
    if (s.cu2 > 1e-9) say("Cu²⁺ + 2OH⁻ = Cu(OH)₂↓（蓝色）");
    s.oh2 = s.fe2;
    s.oh3 = s.fe3;
    s.cuoh = s.cu2;
    s.fe2 = s.fe3 = s.cu2 = 0;
  }
  if (!s.base) {
    // metals reduce Fe³⁺ first, then Fe displaces Cu²⁺
    if (s.fe > 1e-12 && s.fe3 > 1e-12) {
      const x = Math.min(s.fe, s.fe3 / 2);
      s.fe -= x;
      s.fe3 -= 2 * x;
      s.fe2 += 3 * x;
      say("2Fe³⁺ + Fe = 3Fe²⁺");
    }
    if (s.cu > 1e-12 && s.fe3 > 1e-12) {
      const x = Math.min(s.cu, s.fe3 / 2);
      s.cu -= x;
      s.fe3 -= 2 * x;
      s.fe2 += 2 * x;
      s.cu2 += x;
      say("2Fe³⁺ + Cu = 2Fe²⁺ + Cu²⁺");
    }
    if (s.fe > 1e-12 && s.cu2 > 1e-12) {
      const x = Math.min(s.fe, s.cu2);
      s.fe -= x;
      s.cu2 -= x;
      s.fe2 += x;
      s.cu += x;
      say("Fe + Cu²⁺ = Fe²⁺ + Cu");
    }
  }
  return s;
}

const mix = (C: Palette, s: St) => {
  const parts: [number[], number][] = [
    [[150, 200, 120], s.fe2 * 60],
    [[214, 160, 40], s.fe3 * 90],
    [[60, 140, 220], s.cu2 * 90],
  ];
  if (s.scn) parts.push([[170, 20, 25], s.fe3 * 400]);
  const w = parts.reduce((a, p) => a + p[1], 0);
  if (w < 1e-6) return alpha(C.blue, 0.06);
  const rgb = [0, 1, 2].map((i) => Math.round(parts.reduce((a, p) => a + p[0][i] * p[1], 0) / w));
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${Math.min(0.8, 0.15 + w * 0.6)})`;
};

function pptColor(x: number) {
  // Fe(OH)2 white → grey-green → Fe(OH)3 red-brown as x goes 0 → 1
  const a = [238, 238, 232],
    b = [120, 145, 105],
    c = [150, 72, 32];
  const [p, q, t] = x < 0.5 ? [a, b, x / 0.5] : [b, c, (x - 0.5) / 0.5];
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(",")})`;
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, s: St, ox: number) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const bw = Math.min(260, W * 0.46),
    bh = Math.min(230, H * 0.62),
    bx = Math.max(24, W * 0.3 - bw / 2),
    by = H * 0.14;
  const ly = by + bh * 0.25;
  ctx.fillStyle = mix(C, s);
  ctx.fillRect(bx, ly, bw, by + bh - ly);
  // precipitate floc / settled solids
  const fl = s.oh2 + s.oh3 + s.cuoh;
  if (fl > 0) {
    const tot = s.oh2 + s.oh3;
    const x = tot > 0 ? (s.oh3 + s.oh2 * ox) / tot : 0;
    const col = s.cuoh > tot ? "rgb(70,140,215)" : pptColor(x);
    for (let i = 0; i < 140; i++) {
      const u = (Math.sin(i * 12.9898) * 43758.5453) % 1,
        v = (Math.sin(i * 78.233) * 12345.678) % 1;
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.arc(bx + 10 + Math.abs(u) * (bw - 20), by + bh - 8 - Math.abs(v) * (bh * 0.5), 4 + (i % 3), 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  const pile = (mol: number, col: string, x0: number) => {
    const k = Math.min(60, Math.round(mol / 0.00015));
    for (let i = 0; i < k; i++) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x0 + (i % 12) * 7, by + bh - 5 - Math.floor(i / 12) * 5, 3, 0, 7);
      ctx.fill();
    }
  };
  pile(s.fe, tone(C, "#4b4f57", "#a4abb6"), bx + 12);
  pile(s.cu, "#c0632b", bx + bw - 96);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx - 6, by - 6);
  ctx.lineTo(bx, by);
  ctx.lineTo(bx, by + bh);
  ctx.lineTo(bx + bw, by + bh);
  ctx.lineTo(bx + bw, by);
  ctx.stroke();
  if (s.fe > 1e-9) txt("铁粉", bx + 12, by + bh + 14, C.mute);
  if (s.cu > 1e-9) txt("铜粉 / 析出的铜", bx + bw - 4, by + bh + 14, C.mute, "right");

  // ion bars on the right
  const gx = Math.min(W - 190, bx + bw + 48),
    gw = W - gx - 24;
  txt("溶液中的离子 / mol", gx, by, C.ink, "left", "600 13px " + FF);
  const rows: [string, number, string][] = [
    ["Fe²⁺", s.fe2, "rgb(120,175,95)"],
    ["Fe³⁺", s.fe3, s.scn ? "rgb(170,20,25)" : "rgb(205,150,35)"],
    ["Cu²⁺", s.cu2, "rgb(60,140,220)"],
  ];
  rows.forEach(([k, v, col], i) => {
    const y = by + 26 + i * 40;
    txt(k, gx, y + 8, C.ink, "left", "600 14px " + FF);
    ctx.fillStyle = C.panel;
    ctx.fillRect(gx + 44, y, gw - 44, 16);
    ctx.fillStyle = col;
    ctx.fillRect(gx + 44, y, ((gw - 44) * v) / 0.015, 16);
    txt(sig(v, 3), gx + 48 + ((gw - 44) * v) / 0.015, y + 8, C.ink);
  });
  const ly2 = by + 26 + 3 * 40 + 10;
  txt("反应记录", gx, ly2, C.ink, "left", "600 13px " + FF);
  s.log.slice(-5).forEach((l, i) => txt(l, gx, ly2 + 22 + i * 20, i === Math.min(4, s.log.length - 1) ? C.red : C.mute, "left", "13px " + FF));
}

export type TieHandle = { demo: (kind: "fe3" | "fe2", steps: Reagent[]) => void };

export function TieSim({ ref }: { ref?: React.Ref<TieHandle> }) {
  const [kind, setKind] = React.useState<"fe3" | "fe2">("fe3");
  const [s, setS] = React.useState<St>(() => start("fe3"));
  const [ox, setOx] = React.useState(0); // Fe(OH)2 oxidised fraction
  const rootRef = React.useRef<HTMLDivElement>(null);
  useTicker(s.base && s.oh2 > 0 && ox < 1, (dt) => setOx((x) => Math.min(1, x + dt / 8)));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, s, ox), [s, ox]);

  const reset = (k = kind) => {
    setKind(k);
    setS(start(k));
    setOx(0);
  };
  React.useImperativeHandle(ref, () => ({
    demo(k, steps) {
      let st = start(k);
      for (const r of steps) st = add(st, r);
      setKind(k);
      setS(st);
      setOx(0);
      bringIntoView(rootRef.current);
    },
  }));

  const note = s.base
    ? s.oh2 > 0
      ? ox < 0.15
        ? "Fe(OH)₂ 是白色沉淀，但很快被空气中的 O₂ 氧化……"
        : ox < 0.7
          ? "白色迅速变成灰绿色：4Fe(OH)₂ + O₂ + 2H₂O = 4Fe(OH)₃"
          : "最后变成红褐色的 Fe(OH)₃。"
      : "沉淀已生成。重置后可以换别的顺序再试。"
    : s.scn && s.fe3 > 1e-6
      ? "溶液变成血红色：说明含有 Fe³⁺。"
      : "检验 Fe³⁺：滴 KSCN 变血红色。检验 Fe²⁺：先滴 KSCN 不变红，再加氯水变红。";
  const pill = (r: Reagent, label: string) => (
    <Button variant="pill" size="sm" onClick={() => setS(add(s, r))} disabled={s.base && r !== "scn"}>
      {label}
    </Button>
  );
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(360px,36vw,420px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="烧杯中的含铁溶液，颜色随 Fe²⁺、Fe³⁺、Cu²⁺ 的多少变化；右侧是离子柱状图和反应记录" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">每次加入：铁粉、铜粉各 0.005 mol，氯水含 Cl₂ 0.0025 mol，NaOH 过量。溶液颜色是浅绿（Fe²⁺）、棕黄（Fe³⁺）、蓝（Cu²⁺）按含量混合的示意。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="起始溶液"
          value={kind}
          onChange={(k) => reset(k)}
          options={[
            { value: "fe3", label: "FeCl₃（Fe³⁺）" },
            { value: "fe2", label: "FeCl₂（Fe²⁺）" },
          ]}
        />
        <div>
          <div className="mb-1 text-[15px]">加入试剂</div>
          <div className="flex flex-wrap gap-1.5">
            {pill("fe", "+ 铁粉")}
            {pill("cu", "+ 铜粉")}
            {pill("cl2", "+ 氯水")}
            {pill("scn", "+ KSCN")}
            {pill("naoh", "+ NaOH 溶液")}
          </div>
        </div>
        <Button variant="outline" size="lg" onClick={() => reset()}>
          重置
        </Button>
        <Readout
          cells={[
            { label: "n(Fe²⁺)", value: sig(s.fe2) },
            { label: "n(Fe³⁺)", value: sig(s.fe3), tone: "red" },
            { label: "n(Cu²⁺)", value: sig(s.cu2), tone: "blue" },
            { label: "剩余铁粉", value: `${sig(s.fe * 56, 3)} g` },
            { label: "铜粉/铜", value: `${sig(s.cu * 64, 3)} g` },
            { label: "沉淀", value: s.base ? (s.oh2 > 0 && ox < 0.7 ? (ox < 0.15 ? "白色" : "灰绿") : s.cuoh > s.oh2 + s.oh3 ? "蓝色" : "红褐") : "无" },
          ]}
        />
        <p className="text-sm leading-relaxed">{note}</p>
      </div>
    </div>
  );
}
