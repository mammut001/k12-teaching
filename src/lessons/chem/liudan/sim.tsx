"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, sig, tone, useTicker } from "../_kit";

/* ---------------- 价类二维图 ---------------- */
const CLASSES = ["氢化物", "单质", "氧化物", "酸", "盐"];
type Node = { id: string; f: string; v: number; cls: number; dx?: number };
type Edge = { a: string; b: string; eq: string; note?: string };
const MAP: Record<"S" | "N", { nodes: Node[]; edges: Edge[]; vmin: number; vmax: number }> = {
  S: {
    vmin: -2,
    vmax: 6,
    nodes: [
      { id: "h2s", f: "H₂S", v: -2, cls: 0 },
      { id: "s", f: "S", v: 0, cls: 1 },
      { id: "so2", f: "SO₂", v: 4, cls: 2 },
      { id: "so3", f: "SO₃", v: 6, cls: 2 },
      { id: "h2so3", f: "H₂SO₃", v: 4, cls: 3 },
      { id: "h2so4", f: "H₂SO₄", v: 6, cls: 3 },
      { id: "na2so3", f: "Na₂SO₃", v: 4, cls: 4 },
      { id: "na2so4", f: "Na₂SO₄", v: 6, cls: 4 },
    ],
    edges: [
      { a: "h2s", b: "s", eq: "2H₂S + SO₂ = 3S↓ + 2H₂O" },
      { a: "s", b: "so2", eq: "S + O₂ =点燃= SO₂" },
      { a: "so2", b: "so3", eq: "2SO₂ + O₂ ⇌ 2SO₃（催化剂，加热）" },
      { a: "so3", b: "h2so4", eq: "SO₃ + H₂O = H₂SO₄" },
      { a: "so2", b: "h2so3", eq: "SO₂ + H₂O ⇌ H₂SO₃" },
      { a: "so2", b: "na2so3", eq: "SO₂ + 2NaOH = Na₂SO₃ + H₂O" },
      { a: "na2so3", b: "na2so4", eq: "2Na₂SO₃ + O₂ = 2Na₂SO₄" },
      { a: "h2so4", b: "so2", eq: "Cu + 2H₂SO₄(浓) =△= CuSO₄ + SO₂↑ + 2H₂O", note: "浓硫酸的强氧化性" },
      { a: "h2so4", b: "na2so4", eq: "H₂SO₄ + 2NaOH = Na₂SO₄ + 2H₂O" },
    ],
  },
  N: {
    vmin: -3,
    vmax: 5,
    nodes: [
      { id: "nh3", f: "NH₃", v: -3, cls: 0 },
      { id: "n2", f: "N₂", v: 0, cls: 1 },
      { id: "no", f: "NO", v: 2, cls: 2 },
      { id: "no2", f: "NO₂", v: 4, cls: 2 },
      { id: "hno3", f: "HNO₃", v: 5, cls: 3 },
      { id: "nh4cl", f: "NH₄Cl", v: -3, cls: 4 },
      { id: "nano3", f: "NaNO₃", v: 5, cls: 4 },
    ],
    edges: [
      { a: "n2", b: "nh3", eq: "N₂ + 3H₂ ⇌ 2NH₃（高温高压，催化剂）", note: "人工固氮" },
      { a: "n2", b: "no", eq: "N₂ + O₂ =放电= 2NO", note: "雷电固氮" },
      { a: "no", b: "no2", eq: "2NO + O₂ = 2NO₂" },
      { a: "no2", b: "hno3", eq: "3NO₂ + H₂O = 2HNO₃ + NO", note: "NO₂ 既是氧化剂又是还原剂" },
      { a: "nh3", b: "no", eq: "4NH₃ + 5O₂ = 4NO + 6H₂O（催化剂，加热）", note: "工业制硝酸第一步" },
      { a: "nh3", b: "nh4cl", eq: "NH₃ + HCl = NH₄Cl" },
      { a: "hno3", b: "no2", eq: "Cu + 4HNO₃(浓) = Cu(NO₃)₂ + 2NO₂↑ + 2H₂O" },
      { a: "hno3", b: "no", eq: "3Cu + 8HNO₃(稀) = 3Cu(NO₃)₂ + 2NO↑ + 4H₂O" },
      { a: "hno3", b: "nano3", eq: "HNO₃ + NaOH = NaNO₃ + H₂O" },
    ],
  },
};

function drawMap(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, el: "S" | "N", sel: number) {
  const { txt, seg, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const m = MAP[el];
  const L = 56,
    T = 26,
    R = 16,
    B = 40;
  const X = (c: number) => L + ((c + 0.5) / 5) * (W - L - R);
  const Y = (v: number) => T + ((m.vmax - v) / (m.vmax - m.vmin)) * (H - T - B);
  ctx.lineWidth = 1;
  for (let v = m.vmin; v <= m.vmax; v++) {
    ctx.strokeStyle = C.line;
    seg(L, Y(v), W - R, Y(v));
    txt((v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v), L - 10, Y(v), C.mute, "right", "12px " + FF);
  }
  CLASSES.forEach((c, i) => txt(c, X(i), H - B + 20, C.mute, "center", "13px " + FF));
  txt("化合价", 8, 12, C.mute, "left", "12px " + FF);
  const P = (id: string) => {
    const n = m.nodes.find((x) => x.id === id)!;
    return [X(n.cls), Y(n.v)] as const;
  };
  m.edges.forEach((e, i) => {
    const [x1, y1] = P(e.a),
      [x2, y2] = P(e.b);
    const d = Math.hypot(x2 - x1, y2 - y1);
    const ux = (x2 - x1) / d,
      uy = (y2 - y1) / d;
    const on = i === sel;
    const nx = -uy * 5,
      ny = ux * 5; // a reverse edge lands on the other side
    arrow(x1 + ux * 30 + nx, y1 + uy * 16 + ny, x2 - ux * 30 + nx, y2 - uy * 16 + ny, on ? C.red : alpha(C.blue, 0.45), on ? 3 : 1.6, true);
  });
  for (const n of m.nodes) {
    const [x, y] = P(n.id);
    const on = sel >= 0 && (m.edges[sel].a === n.id || m.edges[sel].b === n.id);
    ctx.fillStyle = on ? alpha(C.red, 0.12) : C.panel;
    ctx.strokeStyle = on ? C.red : C.line;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x - 34, y - 14, 68, 28, 8);
    ctx.fill();
    ctx.stroke();
    txt(n.f, x, y, C.ink, "center", "600 14px " + FF);
  }
}

/* ---------------- 倒扣在水中的试管 ---------------- */
export type Gas = "no2" | "no";
/** Volumes in mL. Returns what is left and how much water rises. */
export function tube(gas: Gas, vn: number, vo: number) {
  if (gas === "no2") {
    if (vn >= 4 * vo) return { left: (vn - 4 * vo) / 3, leftGas: vn - 4 * vo > 1e-9 ? "NO" : "无" };
    return { left: vo - vn / 4, leftGas: "O₂" };
  }
  if (vn >= (4 / 3) * vo) return { left: vn - (4 / 3) * vo, leftGas: vn - (4 / 3) * vo > 1e-9 ? "NO" : "无" };
  return { left: vo - 0.75 * vn, leftGas: "O₂" };
}

function drawTube(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, gas: Gas, vn: number, vo: number, k: number) {
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const total = vn + vo;
  const r = tube(gas, vn, vo);
  const water = (total - r.left) / Math.max(total, 1e-9);
  const tw = 54,
    tx = W * 0.34 - tw / 2,
    top = 30,
    trough = H - 90,
    bottom = H - 40,
    len = trough - top + 26;
  // trough water
  ctx.fillStyle = alpha(C.blue, 0.16);
  ctx.fillRect(W * 0.08, trough, W * 0.52, bottom - trough);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W * 0.08, trough - 30);
  ctx.lineTo(W * 0.08, bottom);
  ctx.lineTo(W * 0.6, bottom);
  ctx.lineTo(W * 0.6, trough - 30);
  ctx.stroke();
  // tube contents: water rises by k·water
  const wl = top + len * (1 - k * water);
  const gasFrac = 1 - k; // NO₂ colour fades as it is absorbed
  ctx.fillStyle = gas === "no2" ? alpha(tone(C, "#a5481a", "#d9773f"), 0.15 + 0.45 * gasFrac * (vn / Math.max(total, 1e-9))) : C.bg;
  ctx.fillRect(tx, top, tw, wl - top);
  ctx.fillStyle = alpha(C.blue, 0.22);
  ctx.fillRect(tx, wl, tw, top + len - wl);
  ctx.strokeStyle = C.ink;
  ctx.beginPath();
  ctx.moveTo(tx, top + len);
  ctx.lineTo(tx, top + 12);
  ctx.arc(tx + tw / 2, top + 12, tw / 2, Math.PI, 0);
  ctx.lineTo(tx + tw, top + len);
  ctx.stroke();
  for (let i = 1; i < 5; i++) {
    ctx.lineWidth = 1;
    seg(tx + tw - 10, top + (len * i) / 5, tx + tw, top + (len * i) / 5);
  }
  // readouts on the right
  const gx = W * 0.64;
  const lines: [string, string, string][] = [
    ["开始", `${gas === "no2" ? "NO₂" : "NO"} ${sig(vn)} mL + O₂ ${sig(vo)} mL`, C.ink],
    ["总反应", gas === "no2" ? "4NO₂ + O₂ + 2H₂O = 4HNO₃" : "4NO + 3O₂ + 2H₂O = 4HNO₃", C.blue],
    ["剩余气体", k < 1 ? "反应中……" : r.leftGas === "无" ? "无，水充满试管" : `${r.leftGas} ${sig(r.left)} mL`, C.red],
    ["水上升", k < 1 ? "" : `试管的 ${sig(water * 100)}%`, C.ink],
  ];
  lines.forEach(([a, b, col], i) => {
    txt(a, gx, 46 + i * 54, C.mute, "left", "12px " + FF);
    txt(b, gx, 66 + i * 54, col, "left", (gx > 360 ? "600 15px " : "600 12px ") + FF);
  });
}

export type LiudanHandle = { map: (el: "S" | "N", edge: number) => void; tube: (gas: Gas, vn: number, vo: number) => void };

export function LiudanSim({ ref }: { ref?: React.Ref<LiudanHandle> }) {
  const [mode, setMode] = React.useState<"map" | "tube">("map");
  const [el, setEl] = React.useState<"S" | "N">("N");
  const [sel, setSel] = React.useState(3);
  const [gas, setGas] = React.useState<Gas>("no2");
  const [vn, setVn] = React.useState(32);
  const [vo, setVo] = React.useState(8);
  const [k, setK] = React.useState(0);
  const [run, setRun] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  useTicker(run, (dt) => {
    const nk = Math.min(1, k + dt / 3);
    setK(nk);
    if (nk >= 1) setRun(false);
  });
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => (mode === "map" ? drawMap(ctx, W, H, C, el, sel) : drawTube(ctx, W, H, C, gas, vn, vo, k)),
    [mode, el, sel, gas, vn, vo, k],
  );
  React.useImperativeHandle(ref, () => ({
    map(e, i) {
      setMode("map");
      setEl(e);
      setSel(i);
      bringIntoView(rootRef.current);
    },
    tube(g, a, b) {
      setMode("tube");
      setGas(g);
      setVn(a);
      setVo(b);
      setK(0);
      setRun(true);
      bringIntoView(rootRef.current);
    },
  }));
  const m = MAP[el];
  const e = m.edges[sel];
  const va = m.nodes.find((x) => x.id === e?.a)?.v ?? 0,
    vb = m.nodes.find((x) => x.id === e?.b)?.v ?? 0;
  const fmt = (v: number) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v);
  const r = tube(gas, vn, vo);
  const change = (f: () => void) => {
    f();
    setK(0);
    setRun(false);
  };
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(360px,38vw,440px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={mode === "map" ? "硫、氮的价类二维图" : "盛有氮氧化物和氧气的试管倒扣在水槽中"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {mode === "map" ? "横轴是物质类别，纵轴是该元素的化合价。化合价升高需要氧化剂，降低需要还原剂；化合价不变的转化按酸碱盐的规律进行。" : "试管倒扣在水槽中，气体溶于水并反应，剩余气体的体积决定水能上升多高（同温同压，体积比等于物质的量之比）。"}
        </p>
      </div>
      <div className="grid content-start gap-3">
        <Seg value={mode} onChange={setMode} options={[{ value: "map", label: "价类二维图" }, { value: "tube", label: "倒扣试管实验" }]} />
        {mode === "map" ? (
          <>
            <Seg
              label="元素"
              value={el}
              onChange={(x) => {
                setEl(x);
                setSel(0);
              }}
              options={[
                { value: "S", label: "硫 S" },
                { value: "N", label: "氮 N" },
              ]}
            />
            <div>
              <div className="mb-1 text-[15px]">选一条转化</div>
              <div className="flex flex-wrap gap-1.5">
                {m.edges.map((x, i) => (
                  <Button key={i} variant="pill" size="sm" aria-pressed={sel === i} onClick={() => setSel(i)}>
                    {m.nodes.find((n) => n.id === x.a)!.f} → {m.nodes.find((n) => n.id === x.b)!.f}
                  </Button>
                ))}
              </div>
            </div>
            {e && (
              <div className="rounded-lg bg-panel p-3 text-[15px]">
                <p className="font-semibold">{e.eq}</p>
                <p className="mt-1.5 text-sm">
                  {el} 的化合价 {fmt(va)} → {fmt(vb)}：
                  {vb > va ? "升高，被氧化，需要氧化剂。" : vb < va ? "降低，被还原，需要还原剂。" : "不变，不是氧化还原反应。"}
                  {e.note && <span className="text-muted-foreground"> {e.note}。</span>}
                </p>
              </div>
            )}
          </>
        ) : (
          <>
            <Seg label="气体" value={gas} onChange={(g) => change(() => setGas(g))} options={[{ value: "no2", label: "NO₂ + O₂" }, { value: "no", label: "NO + O₂" }]} />
            <LabeledSlider label={gas === "no2" ? "V(NO₂)" : "V(NO)"} ariaLabel="氮氧化物体积" value={vn} display={`${vn} mL`} min={0} max={40} step={1} onChange={(x) => change(() => setVn(x))} />
            <LabeledSlider label="V(O₂)" ariaLabel="氧气体积" value={vo} display={`${vo} mL`} min={0} max={40} step={1} onChange={(x) => change(() => setVo(x))} />
            <Button variant="fire" size="lg" onClick={() => (setK(0), setRun(true))} disabled={vn + vo === 0}>
              倒扣到水中
            </Button>
            <Readout
              cols={2}
              cells={[
                { label: "恰好吸收的体积比", value: gas === "no2" ? "4 : 1" : "4 : 3" },
                { label: "实际体积比", value: vo > 0 ? `${sig(vn / vo, 3)} : 1` : "只有氮氧化物" },
                { label: "剩余气体", value: k < 1 ? "—" : r.leftGas === "无" ? "无" : `${r.leftGas} ${sig(r.left)} mL`, tone: "red" },
                { label: "水上升", value: k < 1 ? "—" : `${sig(((vn + vo - r.left) / Math.max(vn + vo, 1e-9)) * 100)}%`, tone: "blue" },
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}
