"use client";

import * as React from "react";

import { bringIntoView, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { localPoint } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, tone } from "../_kit";

export type OrgId = "wall" | "membrane" | "cyto" | "nucleus" | "mito" | "chloro" | "er" | "golgi" | "lyso" | "vac" | "ribo" | "centro";
export type Kind = "plant" | "animal";
export type Filter = "all" | "m2" | "m1" | "m0" | "dna" | "atp" | "pair";

type Org = { name: string; membrane: 0 | 1 | 2 | null; where: string; dna?: boolean; atp?: boolean; pair?: boolean; func: string };
export const ORG: Record<OrgId, Org> = {
  wall: { name: "细胞壁", membrane: null, where: "植物细胞（细菌、真菌也有）", func: "主要由纤维素和果胶构成，对细胞起支持和保护作用；是全透性的，不是系统的边界。" },
  membrane: { name: "细胞膜", membrane: 1, where: "所有细胞", func: "以磷脂双分子层为基本支架，是系统的边界：把细胞与外界隔开、控制物质进出、进行细胞间的信息交流。" },
  cyto: { name: "细胞质基质", membrane: null, where: "所有细胞", atp: true, func: "呈胶质状态，是多种化学反应的场所，如有氧呼吸第一阶段和无氧呼吸。" },
  nucleus: { name: "细胞核", membrane: 2, where: "真核细胞（哺乳动物成熟红细胞没有）", dna: true, pair: true, func: "核膜是双层膜，核孔实现核质之间的物质交换和信息交流；染色质由 DNA 和蛋白质组成。细胞核是遗传信息库，是细胞代谢和遗传的控制中心。" },
  mito: { name: "线粒体", membrane: 2, where: "绝大多数真核细胞", dna: true, atp: true, pair: true, func: "有氧呼吸的主要场所（第二、三阶段），细胞的“动力车间”。内膜向内折叠成嵴，增大膜面积。含少量 DNA 和 RNA。" },
  chloro: { name: "叶绿体", membrane: 2, where: "植物的叶肉细胞等（根尖细胞没有）", dna: true, atp: true, pair: true, func: "光合作用的场所。类囊体堆叠成基粒，光合色素分布在类囊体薄膜上。含少量 DNA 和 RNA。" },
  er: { name: "内质网", membrane: 1, where: "真核细胞", func: "蛋白质等大分子物质合成、加工的场所和运输通道，也是脂质合成的“车间”。附着核糖体的是粗面内质网。" },
  golgi: { name: "高尔基体", membrane: 1, where: "真核细胞", func: "对来自内质网的蛋白质进行加工、分类和包装，再用囊泡运出；在植物细胞中与细胞壁的形成有关。" },
  lyso: { name: "溶酶体", membrane: 1, where: "主要分布在动物细胞中", func: "“消化车间”：含多种水解酶，能分解衰老、损伤的细胞器，吞噬并杀死侵入细胞的病毒或细菌。" },
  vac: { name: "液泡", membrane: 1, where: "主要存在于植物细胞中", func: "内有细胞液，含糖类、无机盐、色素和蛋白质等，可以调节植物细胞内的环境，使植物细胞保持坚挺。" },
  ribo: { name: "核糖体", membrane: 0, where: "所有细胞（原核细胞唯一的细胞器）", pair: true, func: "“生产蛋白质的机器”，由 rRNA 和蛋白质组成。有的附着在内质网上，有的游离在细胞质基质中。" },
  centro: { name: "中心体", membrane: 0, where: "动物和某些低等植物细胞", func: "由两个互相垂直排列的中心粒及周围物质组成，与细胞的有丝分裂有关。" },
};
export const FILTERS: { value: Filter; label: string; test: (o: Org) => boolean }[] = [
  { value: "all", label: "全部", test: () => true },
  { value: "m2", label: "双层膜", test: (o) => o.membrane === 2 },
  { value: "m1", label: "单层膜", test: (o) => o.membrane === 1 },
  { value: "m0", label: "无膜", test: (o) => o.membrane === 0 },
  { value: "dna", label: "含 DNA", test: (o) => !!o.dna },
  { value: "atp", label: "能产生 ATP", test: (o) => !!o.atp },
  { value: "pair", label: "能发生碱基互补配对", test: (o) => !!o.pair },
];

type El = { id: OrgId; u: number; v: number; ru: number; rv: number; rot?: number };
const PLANT: El[] = [
  { id: "vac", u: 0.6, v: 0.5, ru: 0.27, rv: 0.31 },
  { id: "er", u: 0.2, v: 0.64, ru: 0.1, rv: 0.08 },
  { id: "nucleus", u: 0.2, v: 0.33, ru: 0.1, rv: 0.15 },
  { id: "golgi", u: 0.38, v: 0.17, ru: 0.06, rv: 0.05 },
  { id: "mito", u: 0.12, v: 0.84, ru: 0.05, rv: 0.03, rot: 0.3 },
  { id: "mito", u: 0.42, v: 0.86, ru: 0.045, rv: 0.028, rot: -0.2 },
  { id: "chloro", u: 0.55, v: 0.1, ru: 0.07, rv: 0.04 },
  { id: "chloro", u: 0.8, v: 0.11, ru: 0.065, rv: 0.04, rot: 0.15 },
  { id: "chloro", u: 0.66, v: 0.9, ru: 0.07, rv: 0.04, rot: -0.1 },
  { id: "chloro", u: 0.9, v: 0.82, ru: 0.045, rv: 0.06, rot: 0.2 },
  { id: "chloro", u: 0.32, v: 0.5, ru: 0.04, rv: 0.065 },
];
const ANIMAL: El[] = [
  { id: "er", u: 0.67, v: 0.52, ru: 0.08, rv: 0.16 },
  { id: "nucleus", u: 0.45, v: 0.5, ru: 0.13, rv: 0.17 },
  { id: "golgi", u: 0.5, v: 0.19, ru: 0.08, rv: 0.055 },
  { id: "centro", u: 0.3, v: 0.24, ru: 0.04, rv: 0.04 },
  { id: "lyso", u: 0.72, v: 0.24, ru: 0.03, rv: 0.03 },
  { id: "lyso", u: 0.27, v: 0.76, ru: 0.028, rv: 0.028 },
  { id: "mito", u: 0.2, v: 0.5, ru: 0.055, rv: 0.032, rot: 1.2 },
  { id: "mito", u: 0.6, v: 0.82, ru: 0.06, rv: 0.032, rot: 0.2 },
  { id: "mito", u: 0.84, v: 0.52, ru: 0.05, rv: 0.03, rot: 1.4 },
];
/** free ribosomes (u, v) */
const RIBO: Record<Kind, [number, number][]> = {
  plant: [[0.08, 0.55], [0.13, 0.58], [0.3, 0.72], [0.26, 0.28], [0.33, 0.8], [0.12, 0.16], [0.3, 0.12], [0.95, 0.4], [0.94, 0.6], [0.3, 0.92]],
  animal: [[0.3, 0.38], [0.33, 0.62], [0.58, 0.3], [0.4, 0.82], [0.78, 0.74], [0.82, 0.3], [0.22, 0.62], [0.18, 0.36], [0.68, 0.7], [0.54, 0.7]],
};
export const HAS: Record<Kind, OrgId[]> = {
  plant: ["wall", "membrane", "cyto", "nucleus", "mito", "chloro", "er", "golgi", "vac", "ribo"],
  animal: ["membrane", "cyto", "nucleus", "mito", "er", "golgi", "lyso", "ribo", "centro"],
};

type Geo = { L: number; T: number; Wb: number; Hb: number };
function geo(W: number, H: number): Geo {
  const pad = 18;
  const Wb = Math.min(W - 2 * pad, (H - 2 * pad) * 1.55);
  const Hb = Math.min(H - 2 * pad, Wb / 1.3);
  return { L: (W - Wb) / 2, T: (H - Hb) / 2, Wb, Hb };
}
const P = (g: Geo, u: number, v: number): [number, number] => [g.L + u * g.Wb, g.T + v * g.Hb];

function inEl(g: Geo, e: El, x: number, y: number, grow = 1) {
  const [cx, cy] = P(g, e.u, e.v);
  const a = e.rot ?? 0;
  const dx = x - cx,
    dy = y - cy;
  const xr = dx * Math.cos(-a) - dy * Math.sin(-a),
    yr = dx * Math.sin(-a) + dy * Math.cos(-a);
  return (xr / (e.ru * g.Wb * grow)) ** 2 + (yr / (e.rv * g.Hb * grow)) ** 2 <= 1;
}

/** What was clicked. */
export function hit(kind: Kind, W: number, H: number, x: number, y: number): OrgId | null {
  const g = geo(W, H);
  const u = (x - g.L) / g.Wb,
    v = (y - g.T) / g.Hb;
  if (kind === "plant") {
    if (u < -0.01 || u > 1.01 || v < -0.01 || v > 1.01) return null;
    if (u < 0.018 || u > 0.982 || v < 0.025 || v > 0.975) return "wall";
    if (u < 0.04 || u > 0.96 || v < 0.055 || v > 0.945) return "membrane";
  } else {
    const d = ((u - 0.5) / 0.47) ** 2 + ((v - 0.5) / 0.46) ** 2;
    if (d > 1.08) return null;
    if (d > 0.88) return "membrane";
  }
  for (const [ru, rv] of RIBO[kind]) if (Math.hypot((u - ru) * g.Wb, (v - rv) * g.Hb) < 7) return "ribo";
  const els = kind === "plant" ? PLANT : ANIMAL;
  for (let i = els.length - 1; i >= 0; i--) if (inEl(g, els[i], x, y, 1.15)) return els[i].id;
  return "cyto";
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, kind: Kind, sel: OrgId | null, filter: Filter) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const g = geo(W, H);
  const test = FILTERS.find((f) => f.value === filter)!.test;
  const on = (id: OrgId) => (sel ? sel === id : test(ORG[id]));
  const dim = (id: OrgId) => (sel || filter !== "all") && !on(id);
  const A = (id: OrgId) => (dim(id) ? 0.22 : 1);
  const green = tone(C, "#4f9a3a", "#6cc456"),
    leaf = tone(C, "#a8d59a", "#2f5a2a"),
    orange = tone(C, "#e08a3a", "#e89a52"),
    pink = tone(C, "#f0d6c8", "#4a3a34"),
    purple = tone(C, "#8e6fc1", "#a98fe0"),
    sky = tone(C, "#d6ecfa", "#1f3a52"),
    cyto = tone(C, "#fbf7ee", "#1d2229");
  const ring = (id: OrgId, path: () => void) => {
    if (!sel || sel !== id) return;
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 3;
    path();
    ctx.stroke();
    ctx.restore();
  };
  const ell = (e: El, grow = 1) => {
    const [cx, cy] = P(g, e.u, e.v);
    ctx.beginPath();
    ctx.ellipse(cx, cy, e.ru * g.Wb * grow, e.rv * g.Hb * grow, e.rot ?? 0, 0, 7);
  };

  // body
  if (kind === "plant") {
    ctx.globalAlpha = A("wall");
    ctx.fillStyle = tone(C, "#cfe3b8", "#2c3a22");
    ctx.beginPath();
    ctx.roundRect(g.L, g.T, g.Wb, g.Hb, 14);
    ctx.fill();
    ctx.strokeStyle = green;
    ctx.lineWidth = 2;
    ctx.stroke();
    ring("wall", () => (ctx.beginPath(), ctx.roundRect(g.L, g.T, g.Wb, g.Hb, 14)));
    ctx.globalAlpha = A("cyto");
    ctx.fillStyle = cyto;
    ctx.beginPath();
    ctx.roundRect(g.L + 0.03 * g.Wb, g.T + 0.045 * g.Hb, g.Wb * 0.94, g.Hb * 0.91, 10);
    ctx.fill();
    ctx.globalAlpha = A("membrane");
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ring("membrane", () => (ctx.beginPath(), ctx.roundRect(g.L + 0.03 * g.Wb, g.T + 0.045 * g.Hb, g.Wb * 0.94, g.Hb * 0.91, 10)));
  } else {
    const [cx, cy] = P(g, 0.5, 0.5);
    const shape = () => {
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) {
        const t = (i / 64) * Math.PI * 2;
        const w = 1 + 0.025 * Math.sin(5 * t) + 0.015 * Math.cos(3 * t);
        const x = cx + 0.47 * g.Wb * w * Math.cos(t),
          y = cy + 0.46 * g.Hb * w * Math.sin(t);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.closePath();
    };
    ctx.globalAlpha = A("cyto");
    shape();
    ctx.fillStyle = cyto;
    ctx.fill();
    ctx.globalAlpha = A("membrane");
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ring("membrane", shape);
  }
  const els = kind === "plant" ? PLANT : ANIMAL;
  for (const e of els) {
    ctx.globalAlpha = A(e.id);
    const [cx, cy] = P(g, e.u, e.v);
    const rx = e.ru * g.Wb,
      ry = e.rv * g.Hb;
    switch (e.id) {
      case "vac":
        ell(e);
        ctx.fillStyle = sky;
        ctx.fill();
        ctx.strokeStyle = C.blue;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        break;
      case "nucleus":
        ell(e);
        ctx.fillStyle = tone(C, "#e6dcf3", "#3a3050");
        ctx.fill();
        ctx.strokeStyle = purple;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.strokeStyle = tone(C, "#fbf7ee", "#1d2229");
        ctx.lineWidth = 1;
        ell(e);
        ctx.stroke();
        ctx.fillStyle = purple;
        ctx.beginPath();
        ctx.ellipse(cx + rx * 0.15, cy - ry * 0.1, rx * 0.3, ry * 0.25, 0, 0, 7);
        ctx.fill();
        // chromatin
        ctx.strokeStyle = alpha(purple, 0.6);
        ctx.lineWidth = 1;
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          ctx.moveTo(cx - rx * 0.6, cy + ry * (0.25 + k * 0.1));
          ctx.bezierCurveTo(cx - rx * 0.2, cy + ry * (0.05 + k * 0.12), cx + rx * 0.2, cy + ry * (0.55 - k * 0.1), cx + rx * 0.55, cy + ry * (0.3 + k * 0.05));
          ctx.stroke();
        }
        break;
      case "er":
        ctx.strokeStyle = tone(C, "#b4834e", "#c99a66");
        ctx.lineWidth = 2.2;
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          for (let i = 0; i <= 24; i++) {
            const t = i / 24;
            const vertical = ry > rx;
            const x = vertical ? cx - rx * 0.8 + k * rx * 0.5 + Math.sin(t * 12) * rx * 0.12 : cx - rx + t * 2 * rx;
            const y = vertical ? cy - ry + t * 2 * ry : cy - ry * 0.75 + k * ry * 0.5 + Math.sin(t * 12) * ry * 0.12;
            if (i) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
          }
          ctx.stroke();
        }
        // bound ribosomes
        ctx.fillStyle = C.ink;
        for (let k = 0; k < 10; k++) {
          const t = k / 9;
          const vertical = ry > rx;
          const x = vertical ? cx - rx * 0.95 : cx - rx + t * 2 * rx;
          const y = vertical ? cy - ry + t * 2 * ry : cy - ry * 0.9;
          ctx.beginPath();
          ctx.arc(x, y, 1.6, 0, 7);
          ctx.fill();
        }
        break;
      case "golgi":
        ctx.strokeStyle = tone(C, "#d0703a", "#e08a52");
        ctx.lineWidth = 3;
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          ctx.ellipse(cx, cy + ry * 1.6 - k * ry * 0.55, rx * (1 - k * 0.08), ry * 0.9, 0, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
        }
        ctx.fillStyle = tone(C, "#d0703a", "#e08a52");
        for (const [dx, dy] of [[1.25, -0.2], [-1.2, 0.1], [1.1, 0.7]]) {
          ctx.beginPath();
          ctx.arc(cx + dx * rx, cy + dy * ry, 2.6, 0, 7);
          ctx.fill();
        }
        break;
      case "mito":
        ell(e);
        ctx.fillStyle = tone(C, "#fbe0c4", "#4a3220");
        ctx.fill();
        ctx.strokeStyle = orange;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(e.rot ?? 0);
        ctx.beginPath();
        for (let i = 0; i <= 12; i++) {
          const x = -rx * 0.8 + (i / 12) * rx * 1.6;
          const y = i % 2 ? ry * 0.6 : -ry * 0.6;
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
        break;
      case "chloro":
        ell(e);
        ctx.fillStyle = leaf;
        ctx.fill();
        ctx.strokeStyle = green;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(e.rot ?? 0);
        ctx.fillStyle = green;
        const big = Math.max(rx, ry),
          small = Math.min(rx, ry);
        const horiz = rx >= ry;
        for (let k = -1; k <= 1; k++) {
          const along = k * big * 0.5;
          ctx.fillRect(horiz ? along - small * 0.22 : -small * 0.45, horiz ? -small * 0.45 : along - small * 0.22, horiz ? small * 0.44 : small * 0.9, horiz ? small * 0.9 : small * 0.44);
        }
        ctx.restore();
        break;
      case "lyso":
        ell(e);
        ctx.fillStyle = pink;
        ctx.fill();
        ctx.strokeStyle = tone(C, "#b05a5a", "#d07a7a");
        ctx.lineWidth = 1.5;
        ctx.stroke();
        break;
      case "centro":
        ctx.fillStyle = tone(C, "#6a7f9a", "#8ea4c0");
        ctx.fillRect(cx - rx * 0.9, cy - ry * 0.25, rx * 1.1, ry * 0.5);
        ctx.fillRect(cx + rx * 0.1, cy - ry * 0.9, ry * 0.5, rx * 1.2);
        break;
    }
    ring(e.id, () => ell(e, 1.12));
  }
  // free ribosomes
  ctx.globalAlpha = A("ribo");
  ctx.fillStyle = C.ink;
  for (const [u, v] of RIBO[kind]) {
    const [x, y] = P(g, u, v);
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, 7);
    ctx.fill();
    if (sel === "ribo") {
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 7);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  if (sel === "cyto") txt("细胞质基质：细胞膜以内、细胞器之外的胶状部分", W / 2, H - 10, C.red, "center", "600 12px " + FF);
  if (!sel) txt("点一个结构", W - 12, 14, C.mute, "right", "12px " + FF);
}

export type XbHandle = { show: (s: { kind?: Kind; sel?: OrgId | null; filter?: Filter }) => void };

export function XibaoSim({ ref }: { ref?: React.Ref<XbHandle> }) {
  const [kind, setKind] = React.useState<Kind>("plant");
  const [sel, setSel] = React.useState<OrgId | null>(null);
  const [filter, setFilter] = React.useState<Filter>("all");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef, size } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, kind, sel, filter), [kind, sel, filter]);
  React.useImperativeHandle(ref, () => ({
    show(s) {
      if (s.kind) setKind(s.kind);
      setSel(s.sel ?? null);
      setFilter(s.filter ?? "all");
      bringIntoView(rootRef.current);
    },
  }));
  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = localPoint(e, e.currentTarget);
    const id = hit(kind, size.w, size.h, x, y);
    setSel(id && id === sel ? null : id);
  };
  const test = FILTERS.find((f) => f.value === filter)!.test;
  const listed = HAS[kind].filter((id) => test(ORG[id]));
  const o = sel ? ORG[sel] : null;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(300px,38vw,440px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} onPointerDown={onDown} role="img" aria-label={`${kind === "plant" ? "植物" : "动物"}细胞亚显微结构示意图${o ? `，选中了${o.name}` : ""}`} className="absolute inset-0 size-full cursor-pointer" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意图，不按真实比例。点任意结构看它的膜、分布和功能；再点一次取消。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="细胞"
          value={kind}
          options={[
            { value: "plant" as Kind, label: "高等植物细胞（叶肉）" },
            { value: "animal" as Kind, label: "动物细胞" },
          ]}
          onChange={(k) => (setKind(k), setSel(sel && HAS[k].includes(sel) ? sel : null))}
        />
        <Seg label="按类别高亮" value={filter} options={FILTERS.map((f) => ({ value: f.value, label: f.label }))} onChange={(f) => (setFilter(f), setSel(null))} />
        {filter !== "all" && !sel && (
          <p className="text-[15px]">
            {kind === "plant" ? "这个植物细胞" : "这个动物细胞"}里{FILTERS.find((f) => f.value === filter)!.label}的：<b>{listed.map((id) => ORG[id].name).join("、") || "没有"}</b>
          </p>
        )}
        {o ? (
          <div className="rounded-lg bg-panel p-3.5 text-[15px]">
            <b className="text-lg">{o.name}</b>
            <div className="mt-1.5 grid grid-cols-[4.5em_minmax(0,1fr)] gap-x-2 gap-y-1">
              <span className="text-muted-foreground">膜</span>
              <span>{o.membrane === null ? "不是细胞器" : o.membrane === 0 ? "无膜结构" : o.membrane === 2 ? "双层膜" : "单层膜"}</span>
              <span className="text-muted-foreground">分布</span>
              <span>{o.where}</span>
              <span className="text-muted-foreground">特点</span>
              <span>{[o.dna && "含 DNA", o.atp && "能产生 ATP", o.pair && "能发生碱基互补配对"].filter(Boolean).join("，") || "—"}</span>
            </div>
            <p className="mt-2">{o.func}</p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">还没有选中结构。</p>
        )}
      </div>
    </div>
  );
}
