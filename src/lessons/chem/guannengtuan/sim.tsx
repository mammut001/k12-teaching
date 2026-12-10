"use client";

import * as React from "react";

import { bringIntoView, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, tone, useTicker } from "../_kit";

/* ───────────── conversion map ───────────── */

export type Node = "ene" | "rx" | "oh" | "cho" | "cooh" | "ester";
const NODES: Record<Node, { f: string; name: string; at: [number, number] }> = {
  ene: { f: "CH₂=CH₂", name: "烯烃", at: [0, 0.12] },
  rx: { f: "CH₃CH₂Br", name: "卤代烃", at: [0, 0.88] },
  oh: { f: "CH₃CH₂OH", name: "醇", at: [0.36, 0.5] },
  cho: { f: "CH₃CHO", name: "醛", at: [0.68, 0.12] },
  cooh: { f: "CH₃COOH", name: "羧酸", at: [1, 0.5] },
  ester: { f: "CH₃COOC₂H₅", name: "酯", at: [0.68, 0.88] },
};
export type Edge = { from: Node; to: Node; cond: string; kind: string; eq: string };
export const EDGES: Edge[] = [
  { from: "ene", to: "rx", cond: "HBr，催化剂", kind: "加成反应", eq: "CH₂=CH₂ + HBr → CH₃CH₂Br" },
  { from: "rx", to: "ene", cond: "NaOH 的乙醇溶液，△", kind: "消去反应", eq: "CH₃CH₂Br + NaOH →(乙醇,△) CH₂=CH₂↑ + NaBr + H₂O" },
  { from: "ene", to: "oh", cond: "H₂O，催化剂，加热加压", kind: "加成反应", eq: "CH₂=CH₂ + H₂O → CH₃CH₂OH" },
  { from: "oh", to: "ene", cond: "浓 H₂SO₄，170 ℃", kind: "消去反应", eq: "CH₃CH₂OH →(浓H₂SO₄,170℃) CH₂=CH₂↑ + H₂O" },
  { from: "rx", to: "oh", cond: "NaOH 水溶液，△", kind: "取代反应（水解）", eq: "CH₃CH₂Br + NaOH →(水,△) CH₃CH₂OH + NaBr" },
  { from: "oh", to: "rx", cond: "浓 HBr，△", kind: "取代反应", eq: "CH₃CH₂OH + HBr →(△) CH₃CH₂Br + H₂O" },
  { from: "oh", to: "cho", cond: "O₂，Cu 或 Ag，△", kind: "氧化反应", eq: "2CH₃CH₂OH + O₂ →(Cu,△) 2CH₃CHO + 2H₂O" },
  { from: "cho", to: "oh", cond: "H₂，Ni，△", kind: "加成（还原）反应", eq: "CH₃CHO + H₂ →(Ni,△) CH₃CH₂OH" },
  { from: "cho", to: "cooh", cond: "O₂，催化剂，△", kind: "氧化反应", eq: "2CH₃CHO + O₂ →(催化剂,△) 2CH₃COOH" },
  { from: "cooh", to: "ester", cond: "乙醇，浓 H₂SO₄，△", kind: "酯化（取代）反应", eq: "CH₃COOH + C₂H₅OH ⇌(浓H₂SO₄,△) CH₃COOC₂H₅ + H₂O" },
  { from: "ester", to: "cooh", cond: "稀 H₂SO₄，△", kind: "水解反应", eq: "CH₃COOC₂H₅ + H₂O ⇌(稀H₂SO₄,△) CH₃COOH + C₂H₅OH" },
  { from: "ester", to: "oh", cond: "NaOH 溶液，△", kind: "水解反应（进行到底）", eq: "CH₃COOC₂H₅ + NaOH →(△) CH₃COONa + C₂H₅OH" },
];

function drawMap(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, sel: Node, edge: number) {
  const { txt, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const bw = Math.min(118, W * 0.27),
    bh = 46,
    px = bw / 2 + 6,
    py = bh / 2 + 8;
  const pos = (n: Node): [number, number] => [px + NODES[n].at[0] * (W - 2 * px), py + NODES[n].at[1] * (H - 2 * py)];
  // clip the arrow to the edge of a box
  const clip = ([x, y]: [number, number], dx: number, dy: number): [number, number] => {
    const t = Math.min(dx ? (bw / 2 + 4) / Math.abs(dx) : 1e9, dy ? (bh / 2 + 4) / Math.abs(dy) : 1e9);
    return [x + dx * t, y + dy * t];
  };
  const draw1 = (e: Edge, on: boolean) => {
    const [x1, y1] = pos(e.from),
      [x2, y2] = pos(e.to);
    const L = Math.hypot(x2 - x1, y2 - y1),
      ux = (x2 - x1) / L,
      uy = (y2 - y1) / L;
    const twin = EDGES.some((f) => f.from === e.to && f.to === e.from);
    const o = twin ? 5 : 0,
      nx = -uy * o,
      ny = ux * o;
    const [ax, ay] = clip([x1, y1], ux, uy),
      [bx, by] = clip([x2, y2], -ux, -uy);
    arrow(ax + nx, ay + ny, bx + nx, by + ny, on ? C.red : alpha(C.mute, 0.75), on ? 3 : 1.6, true);
    if (on) {
      const mx = (ax + bx) / 2 + nx * 3,
        my = (ay + by) / 2 + ny * 3;
      txt(e.cond, Math.min(W - 6, Math.max(6, mx)), my, C.red, mx < 90 ? "left" : mx > W - 90 ? "right" : "center", "600 12px " + FF);
    }
  };
  EDGES.forEach((e, i) => {
    if (i !== edge) draw1(e, false);
  });
  if (edge >= 0) draw1(EDGES[edge], true);
  (Object.keys(NODES) as Node[]).forEach((n) => {
    const [x, y] = pos(n);
    const on = n === sel;
    const hit = edge >= 0 && (EDGES[edge].from === n || EDGES[edge].to === n);
    ctx.beginPath();
    ctx.roundRect(x - bw / 2, y - bh / 2, bw, bh, 8);
    ctx.fillStyle = on ? alpha(C.red, 0.12) : C.panel;
    ctx.fill();
    ctx.strokeStyle = on || hit ? C.red : C.line;
    ctx.lineWidth = on ? 2.4 : 1.4;
    ctx.stroke();
    txt(NODES[n].name, x, y - 10, C.mute, "center", "12px " + FF);
    txt(NODES[n].f, x, y + 9, C.ink, "center", `600 ${bw < 100 ? 12 : 14}px ` + FF);
  });
}

/* ───────────── test-tube identification ───────────── */

export type Sub = "etoh" | "phoh" | "cho" | "cooh" | "hcooh" | "ester";
export type Tr = "na" | "naoh" | "nahco3" | "ag" | "cuoh" | "fecl3" | "br2";
const SUB: Record<Sub, string> = { etoh: "乙醇", phoh: "苯酚溶液", cho: "乙醛", cooh: "乙酸", hcooh: "甲酸", ester: "乙酸乙酯" };
const TR: Record<Tr, string> = { na: "金属钠", naoh: "NaOH 溶液", nahco3: "NaHCO₃ 溶液", ag: "银氨溶液（水浴）", cuoh: "新制 Cu(OH)₂（加热）", fecl3: "FeCl₃ 溶液", br2: "浓溴水" };
type Look = { liq: string; ppt?: string; mirror?: boolean; gas?: boolean; top?: string };
type Res = { see: string; eq?: string; yes: boolean; from: Look; to: Look };
const CLEAR = "rgba(200,220,235,0.25)";
const BLUE = "rgba(70,130,220,0.55)";
const BRICK = "rgb(178,60,30)";
const BROM = "rgba(225,140,40,0.6)";
const FE3 = "rgba(220,170,60,0.45)";
const PURPLE = "rgba(110,40,150,0.75)";
const SUS: Look = { liq: "rgba(90,150,225,0.35)", ppt: "rgba(70,130,220,0.85)" };

export function test(s: Sub, r: Tr): Res {
  const same = (l: Look): Pick<Res, "from" | "to"> => ({ from: l, to: l });
  const no = (see: string, l: Look = { liq: CLEAR }): Res => ({ see, yes: false, ...same(l) });
  const acid = s === "cooh" || s === "hcooh";
  const ald = s === "cho" || s === "hcooh";
  switch (r) {
    case "na":
      if (s === "cho" || s === "ester") return no("无气体放出：分子中没有 −OH。");
      return { see: s === "etoh" ? "缓慢放出气泡（H₂），比钠与水慢。" : "放出气泡（H₂）。", eq: s === "etoh" ? "2C₂H₅OH + 2Na → 2C₂H₅ONa + H₂↑" : s === "phoh" ? "2C₆H₅OH + 2Na → 2C₆H₅ONa + H₂↑" : "2RCOOH + 2Na → 2RCOONa + H₂↑", yes: true, from: { liq: CLEAR }, to: { liq: CLEAR, gas: true } };
    case "naoh":
      if (s === "phoh") return { see: "浑浊的苯酚溶液变澄清：苯酚有弱酸性。", eq: "C₆H₅OH + NaOH → C₆H₅ONa + H₂O", yes: true, from: { liq: "rgba(235,235,225,0.75)" }, to: { liq: CLEAR } };
      if (acid) return { see: "发生中和反应，无明显现象。", eq: s === "cooh" ? "CH₃COOH + NaOH → CH₃COONa + H₂O" : "HCOOH + NaOH → HCOONa + H₂O", yes: true, ...same({ liq: CLEAR }) };
      if (s === "ester") return { see: "加热后油层逐渐消失：酯在碱中完全水解。", eq: "CH₃COOC₂H₅ + NaOH →(△) CH₃COONa + C₂H₅OH", yes: true, from: { liq: CLEAR, top: "rgba(240,225,170,0.6)" }, to: { liq: CLEAR } };
      return no(s === "etoh" ? "互溶，无明显现象。" : "无明显现象。");
    case "nahco3":
      if (acid) return { see: "产生大量气泡（CO₂）：羧酸的酸性比碳酸强。", eq: s === "cooh" ? "CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑" : "HCOOH + NaHCO₃ → HCOONa + H₂O + CO₂↑", yes: true, from: { liq: CLEAR }, to: { liq: CLEAR, gas: true } };
      if (s === "phoh") return no("不反应：苯酚的酸性比碳酸弱，不能放出 CO₂。", { liq: "rgba(235,235,225,0.75)" });
      return no(s === "ester" ? "液体分层，无气体。" : "无明显现象。", s === "ester" ? { liq: CLEAR, top: "rgba(240,225,170,0.6)" } : undefined);
    case "ag":
      if (ald) return { see: "试管内壁出现光亮的银镜。", eq: s === "cho" ? "CH₃CHO + 2Ag(NH₃)₂OH →(水浴) CH₃COONH₄ + 2Ag↓ + 3NH₃ + H₂O" : "甲酸分子中含醛基（H−CO−），也能发生银镜反应", yes: true, from: { liq: CLEAR }, to: { liq: "rgba(180,180,180,0.25)", mirror: true } };
      return no("没有银镜：分子中没有醛基。");
    case "cuoh":
      if (ald) return { see: s === "hcooh" ? "先溶解成蓝色溶液，加热（碱过量）后生成砖红色沉淀。" : "加热后生成砖红色沉淀（Cu₂O）。", eq: "RCHO + 2Cu(OH)₂ + NaOH →(△) RCOONa + Cu₂O↓ + 3H₂O", yes: true, from: SUS, to: { liq: "rgba(90,150,225,0.2)", ppt: BRICK } };
      if (s === "cooh") return { see: "蓝色沉淀溶解，得到蓝色溶液（发生中和）。", eq: "2CH₃COOH + Cu(OH)₂ → (CH₃COO)₂Cu + 2H₂O", yes: true, from: SUS, to: { liq: BLUE } };
      return no("蓝色悬浊液无变化（加热后变黑，是 Cu(OH)₂ 分解成 CuO）。", SUS);
    case "fecl3":
      if (s === "phoh") return { see: "溶液显紫色：这是酚羟基的特征反应。", yes: true, from: { liq: FE3 }, to: { liq: PURPLE } };
      return no("溶液仍是 FeCl₃ 的黄色。", { liq: FE3 });
    case "br2":
      if (s === "phoh") return { see: "立即生成白色沉淀（2,4,6-三溴苯酚）。", eq: "C₆H₅OH + 3Br₂ → C₆H₂Br₃OH↓ + 3HBr", yes: true, from: { liq: BROM }, to: { liq: "rgba(240,215,160,0.35)", ppt: "rgba(245,245,240,0.95)" } };
      if (ald) return { see: "溴水褪色：醛基被溴氧化。", eq: "CH₃CHO + Br₂ + H₂O → CH₃COOH + 2HBr", yes: true, from: { liq: BROM }, to: { liq: CLEAR } };
      if (s === "ester") return no("分层：溴被萃取到上层的酯中，上层橙红色。不是反应。", { liq: "rgba(225,140,40,0.12)", top: "rgba(225,120,30,0.7)" });
      return no("溴水颜色不变。", { liq: BROM });
  }
}

const rnd = (i: number) => {
  const v = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return v - Math.floor(v);
};

function mix(a: string, b: string, k: number) {
  const p = (s: string) => (s.match(/[\d.]+/g) ?? ["0", "0", "0", "1"]).map(Number);
  const [r1, g1, b1, a1 = 1] = p(a),
    [r2, g2, b2, a2 = 1] = p(b);
  const f = (x: number, y: number) => x + (y - x) * k;
  return `rgba(${f(r1, r2) | 0},${f(g1, g2) | 0},${f(b1, b2) | 0},${f(a1, a2).toFixed(3)})`;
}

function drawTube(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, s: Sub, r: Tr, k: number, t: number) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const res = test(s, r);
  const tw = 72,
    tx = W / 2 - tw / 2,
    top = 34,
    bot = H - 56,
    ly = top + (bot - top) * 0.32;
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(tx, top);
    ctx.lineTo(tx, bot - tw / 2);
    ctx.arc(tx + tw / 2, bot - tw / 2, tw / 2, Math.PI, 0, true);
    ctx.lineTo(tx + tw, top);
  };
  ctx.save();
  path();
  ctx.clip();
  const A = res.from,
    B = res.to;
  ctx.fillStyle = mix(A.liq, B.liq, k);
  ctx.fillRect(tx, ly, tw, bot - ly);
  const topA = A.top ? 1 : 0,
    topB = B.top ? 1 : 0,
    tk = topA + (topB - topA) * k;
  if (tk > 0.01) {
    ctx.fillStyle = mix(A.top ?? B.top!, B.top ?? A.top!, k);
    ctx.globalAlpha = tk;
    ctx.fillRect(tx, ly, tw, (bot - ly) * 0.3);
    ctx.globalAlpha = 1;
  }
  const pk = (A.ppt ? 1 - k : 0) + (B.ppt ? k : 0);
  const pc = A.ppt && B.ppt ? (k < 0.5 ? A.ppt : B.ppt) : (B.ppt ?? A.ppt);
  if (pc && pk > 0.01) {
    ctx.fillStyle = pc;
    ctx.strokeStyle = alpha(C.ink, 0.35);
    ctx.lineWidth = 0.8;
    ctx.globalAlpha = Math.min(1, pk);
    const cx = tx + tw / 2,
      cy = bot - tw / 2;
    for (let i = 0; i < 90; i++) {
      const x = tx + 6 + rnd(i) * (tw - 12),
        y = bot - 6 - rnd(i + 97) * tw * 0.6 * (0.45 + 0.55 * pk);
      if (y > cy && Math.hypot(x - cx, y - cy) > tw / 2 - 5) continue;
      ctx.beginPath();
      ctx.arc(x, y, 2.8, 0, 7);
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  if (B.mirror && k > 0) {
    const g = ctx.createLinearGradient(tx, 0, tx + tw, 0);
    g.addColorStop(0, `rgba(200,205,212,${0.95 * k})`);
    g.addColorStop(0.25, `rgba(250,250,252,${0.9 * k})`);
    g.addColorStop(0.6, `rgba(150,155,165,${0.85 * k})`);
    g.addColorStop(1, `rgba(215,218,225,${0.95 * k})`);
    ctx.strokeStyle = g;
    ctx.lineWidth = 9;
    path();
    ctx.stroke();
  }
  if (B.gas && k > 0)
    for (let i = 0; i < 14; i++) {
      const ph = (t * 0.6 + i / 14) % 1;
      const x = tx + 12 + ((i * 29) % (tw - 24)) + Math.sin(t * 3 + i) * 3;
      const y = bot - 14 - ph * (bot - ly - 20);
      ctx.strokeStyle = alpha(C.ink, 0.55 * k);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(x, y, 2.5 + (i % 3), 0, 7);
      ctx.stroke();
    }
  ctx.restore();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  path();
  ctx.stroke();
  if (r === "ag") {
    // hot-water bath around the bottom of the tube
    const bw = tw + 56,
      bt = bot - 70;
    ctx.fillStyle = alpha(C.blue, 0.12);
    ctx.fillRect(W / 2 - bw / 2, bt, bw, bot + 12 - bt);
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(W / 2 - bw / 2, bt - 14);
    ctx.lineTo(W / 2 - bw / 2, bot + 12);
    ctx.lineTo(W / 2 + bw / 2, bot + 12);
    ctx.lineTo(W / 2 + bw / 2, bt - 14);
    ctx.stroke();
    txt("热水浴", W / 2 + bw / 2 + 6, bt + 10, C.mute, "left", "12px " + FF);
  } else if (r === "cuoh") {
    ctx.fillStyle = tone(C, "rgba(240,120,40,0.85)", "rgba(250,150,60,0.85)");
    ctx.beginPath();
    ctx.ellipse(W / 2, bot + 14, 6, 10, 0, 0, 7);
    ctx.fill();
    txt("加热", W / 2 + 14, bot + 14, C.mute, "left", "12px " + FF);
  }
  txt(`${SUB[s]} + ${TR[r]}`, W / 2, H - 14, C.ink, "center", "600 14px " + FF);
  if (k >= 1) txt(res.yes ? "有明显现象" : "无明显变化", W / 2, 16, res.yes ? C.red : C.mute, "center", "700 14px " + FF);
}

/* ───────────── component ───────────── */

export type GntHandle = { edge: (i: number) => void; test: (s: Sub, r: Tr) => void };

export function GntSim({ ref }: { ref?: React.Ref<GntHandle> }) {
  const [mode, setMode] = React.useState<"map" | "test">("map");
  const [sel, setSel] = React.useState<Node>("oh");
  const [edge, setEdge] = React.useState(-1);
  const [s, setS] = React.useState<Sub>("cho");
  const [r, setR] = React.useState<Tr>("ag");
  const [k, setK] = React.useState(0);
  const [t, setT] = React.useState(0);
  const [run, setRun] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const res = test(s, r);
  const bubbling = mode === "test" && k >= 1 && !!res.to.gas;
  useTicker(run || bubbling, (dt) => {
    setT((x) => x + dt);
    if (run) {
      const n = Math.min(1, k + dt / 1.6);
      setK(n);
      if (n >= 1) setRun(false);
    }
  });
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => (mode === "map" ? drawMap(ctx, W, H, C, sel, edge) : drawTube(ctx, W, H, C, s, r, k, t)),
    [mode, sel, edge, s, r, k, t],
  );
  React.useImperativeHandle(ref, () => ({
    edge(i) {
      setMode("map");
      setSel(EDGES[i].from);
      setEdge(i);
      bringIntoView(rootRef.current);
    },
    test(a, b) {
      setMode("test");
      setS(a);
      setR(b);
      setK(0);
      setRun(true);
      bringIntoView(rootRef.current);
    },
  }));
  const out = EDGES.map((e, i) => [e, i] as const).filter(([e]) => e.from === sel);
  const E = edge >= 0 ? EDGES[edge] : null;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(330px,34vw,400px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={mode === "map" ? "以乙醇为中心的官能团转化关系图" : "试管中的鉴别实验"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">{mode === "map" ? "以 C₂ 系列为例：箭头表示可以一步转化，红色箭头旁是反应条件。" : "颜色和沉淀是示意。"}</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          value={mode}
          onChange={setMode}
          options={[
            { value: "map", label: "转化关系图" },
            { value: "test", label: "试管鉴别" },
          ]}
        />
        {mode === "map" ? (
          <>
            <Seg label="从哪类物质出发" value={sel} onChange={(n) => (setSel(n), setEdge(-1))} options={(Object.keys(NODES) as Node[]).map((n) => ({ value: n, label: NODES[n].name }))} />
            <div>
              <div className="mb-1 text-[15px]">能一步转化成</div>
              <div className="flex flex-wrap gap-1.5">
                {out.map(([e, i]) => (
                  <Button key={i} variant="pill" size="sm" aria-pressed={edge === i} onClick={() => setEdge(i)}>
                    {NODES[e.to].name}
                  </Button>
                ))}
              </div>
            </div>
            <div className="rounded-lg bg-panel p-3 text-[15px]">
              {E ? (
                <>
                  <p className="font-semibold text-carmine">{E.kind}</p>
                  <p className="mt-1">条件：{E.cond}</p>
                  <p className="mt-1 text-sm">{E.eq}</p>
                </>
              ) : (
                <p className="text-muted-foreground">选一个目标，看条件和方程式。</p>
              )}
            </div>
          </>
        ) : (
          <>
            <Seg label="待测物质" value={s} onChange={(x) => (setS(x), setK(0), setRun(false))} options={(Object.keys(SUB) as Sub[]).map((x) => ({ value: x, label: SUB[x] }))} />
            <Seg label="加入试剂" value={r} onChange={(x) => (setR(x), setK(0), setRun(false))} options={(Object.keys(TR) as Tr[]).map((x) => ({ value: x, label: TR[x] }))} />
            <Button variant="fire" size="lg" onClick={() => (setK(0), setRun(true))}>
              做实验
            </Button>
            <div className="rounded-lg bg-panel p-3 text-[15px]">
              {k >= 1 ? (
                <>
                  <p className={res.yes ? "font-semibold text-carmine" : "font-semibold"}>{res.see}</p>
                  {res.eq && <p className="mt-1 text-sm">{res.eq}</p>}
                </>
              ) : (
                <p className="text-muted-foreground">选好物质和试剂，按“做实验”。</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
