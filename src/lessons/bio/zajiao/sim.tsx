"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, tone } from "../_kit";

/** Pea traits Mendel used: Y yellow > y green seed colour; R round > r wrinkled seed shape. */
export const GENES = [
  { up: "Y", lo: "y", dom: "黄色", rec: "绿色" },
  { up: "R", lo: "r", dom: "圆粒", rec: "皱粒" },
] as const;
export type Parent = string[]; // e.g. ["Yy", "Rr"]

type Gamete = { g: string; w: number };
/** Gametes with integer weights; the weights of one parent sum to 2^genes. */
export function gametes(par: Parent): Gamete[] {
  let out: Gamete[] = [{ g: "", w: 1 }];
  par.forEach((pair) => {
    const al = pair[0] === pair[1] ? [{ a: pair[0], w: 2 }] : [{ a: pair[0], w: 1 }, { a: pair[1], w: 1 }];
    out = out.flatMap((x) => al.map((y) => ({ g: x.g + y.a, w: x.w * y.w })));
  });
  return out;
}
/** Join two gametes into a genotype, dominant allele written first in each pair. */
export const zygote = (a: string, b: string) =>
  [...a]
    .map((x, i) => {
      const y = b[i];
      return x === x.toUpperCase() ? x + y : y + x;
    })
    .join("");
export const pheno = (geno: string) =>
  GENES.slice(0, geno.length / 2)
    .map((G, i) => (geno.slice(2 * i, 2 * i + 2).includes(G.up) ? G.dom : G.rec))
    .join("");
/** Every phenotype class in a fixed order (dominant first). */
export function classes(n: number): string[] {
  let out = [""];
  for (let i = 0; i < n; i++) out = out.flatMap((x) => [x + GENES[i].dom, x + GENES[i].rec]);
  return out;
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

export function cross(p1: Parent, p2: Parent) {
  const g1 = gametes(p1),
    g2 = gametes(p2);
  const total = 4 ** p1.length;
  const geno = new Map<string, number>(),
    ph = new Map<string, number>();
  for (const a of g1)
    for (const b of g2) {
      const z = zygote(a.g, b.g),
        w = a.w * b.w;
      geno.set(z, (geno.get(z) ?? 0) + w);
      ph.set(pheno(z), (ph.get(pheno(z)) ?? 0) + w);
    }
  return { g1, g2, total, geno, ph };
}
export const fracStr = (w: number, total: number) => {
  if (w === 0) return "0";
  if (w === total) return "1";
  const d = gcd(w, total);
  return `${w / d}/${total / d}`;
};
export function ratioStr(ws: number[]) {
  const nz = ws.filter((w) => w > 0);
  const d = nz.reduce((a, b) => gcd(a, b), 0);
  return nz.map((w) => w / d).join(" : ");
}

function pea(ctx: CanvasRenderingContext2D, C: Palette, x: number, y: number, r: number, yellow: boolean, round: boolean) {
  const fill = yellow ? "#f1c92b" : "#8dbb4c";
  const edge = yellow ? "#b48d12" : "#557d25";
  ctx.beginPath();
  for (let k = 0; k <= 72; k++) {
    const th = (k / 72) * Math.PI * 2;
    const rr = round ? r : r * (0.9 + 0.07 * Math.cos(5 * th + 0.6) + 0.04 * Math.sin(9 * th));
    const px = x + rr * Math.cos(th),
      py = y + rr * Math.sin(th) * (round ? 1 : 0.92);
    if (k) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  if (round) {
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath();
    ctx.ellipse(x - r * 0.35, y - r * 0.38, r * 0.28, r * 0.17, -0.6, 0, 7);
    ctx.fill();
  } else {
    ctx.strokeStyle = alpha(edge, 0.8);
    ctx.lineWidth = 1;
    for (const [a, b] of [
      [-0.5, 0.2],
      [0.1, 0.9],
      [1.9, 2.7],
    ]) {
      ctx.beginPath();
      ctx.arc(x + Math.cos((a + b) / 2) * r * 0.25, y + Math.sin((a + b) / 2) * r * 0.25, r * 0.5, a, b);
      ctx.stroke();
    }
  }
  void C;
}

type Tally = { n: number; ph: Record<string, number>; geno: Record<string, number>; last: [number, number] | null };
const EMPTY: Tally = { n: 0, ph: {}, geno: {}, last: null };

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, p1: Parent, p2: Parent, tl: Tally) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const k = p1.length;
  const { g1, g2, total, ph, geno } = cross(p1, p2);
  const wide = W >= 700;
  const region = wide ? { x: 12, y: 30, s: Math.min(H - 44, W * 0.54) } : { x: 6, y: 30, s: Math.min(W - 12, 400) };
  const head = wide ? 58 : 52;
  const cell = Math.min(116, (region.s - head) / Math.max(g1.length, g2.length));
  const gw = head + cell * g2.length,
    gh = head + cell * g1.length;
  const ox = region.x + (region.s - gw) / 2,
    oy = region.y;
  txt("棋盘法：亲本 1 的配子（行）× 亲本 2 的配子（列）", region.x + 2, 14, C.ink, "left", "600 12px " + FF);

  // gamete headers
  const gam = (g: string, w: number, x: number, y: number) => {
    const r = Math.min(17, cell * 0.24);
    ctx.fillStyle = tone(C, "#eef3fb", "#1f2937");
    ctx.strokeStyle = alpha(C.blue, 0.7);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y - 6, r, 0, 7);
    ctx.fill();
    ctx.stroke();
    txt(g, x, y - 6, C.ink, "center", `700 ${k > 1 ? 13 : 15}px ` + FF);
    txt(fracStr(w, 2 ** k), x, y + r + 2, C.mute, "center", "11px " + FF);
  };
  g2.forEach((g, j) => gam(g.g, g.w, ox + head + cell * (j + 0.5), oy + head / 2));
  g1.forEach((g, i) => gam(g.g, g.w, ox + head / 2, oy + head + cell * (i + 0.5)));
  txt("配子", ox + head / 2, oy + head / 2 - 4, C.mute, "center", "11px " + FF);

  // cells
  g1.forEach((a, i) =>
    g2.forEach((b, j) => {
      const z = zygote(a.g, b.g);
      const x = ox + head + cell * j,
        y = oy + head + cell * i;
      const yellow = z.slice(0, 2).includes("Y");
      const round = k < 2 || z.slice(2, 4).includes("R");
      ctx.fillStyle = alpha(yellow ? "#f1c92b" : "#8dbb4c", 0.12);
      ctx.fillRect(x, y, cell, cell);
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, cell, cell);
      const r = Math.min(cell * 0.24, 22);
      pea(ctx, C, x + cell / 2, y + cell * 0.42, r, yellow, round);
      txt(z, x + cell / 2, y + cell * 0.42 + r + 10, C.ink, "center", `600 ${cell < 60 ? 11 : 13}px ` + FF);
      if (a.w * b.w > 1) txt(`×${a.w * b.w}`, x + cell - 4, y + 9, C.mute, "right", "10px " + FF);
      if (tl.last && tl.last[0] === i && tl.last[1] === j) {
        ctx.strokeStyle = C.red;
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 1.5, y + 1.5, cell - 3, cell - 3);
      }
    }),
  );

  // bars: expected vs simulated
  const bx = wide ? ox + gw + 34 : 14;
  const by = wide ? 30 : oy + gh + 30;
  const bw = W - bx - 16;
  const rows: { label: string; w: number; obs: number; yellow: boolean; round: boolean }[] = classes(k)
    .filter((c) => (ph.get(c) ?? 0) > 0)
    .map((c) => ({ label: c, w: ph.get(c)!, obs: tl.ph[c] ?? 0, yellow: c.startsWith("黄"), round: k < 2 || c.endsWith("圆粒") }));
  let y = by;
  txt(tl.n ? `表现型：理论比例（框）与模拟 ${tl.n} 次（实心）` : "表现型：理论比例", bx, y - 14, C.ink, "left", "600 12px " + FF);
  const rowH = 38;
  const lab = k > 1 ? 94 : 74;
  for (const r of rows) {
    pea(ctx, C, bx + 10, y + 12, 8, r.yellow, r.round);
    txt(r.label, bx + 24, y + 12, C.ink, "left", "12px " + FF);
    const x0 = bx + lab,
      L = bw - lab - 4;
    const ew = (L * r.w) / total;
    if (tl.n) {
      ctx.fillStyle = alpha(C.blue, 0.75);
      ctx.fillRect(x0, y + 4, (L * r.obs) / tl.n, 16);
    }
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x0, y + 4, ew, 16);
    txt(`理论 ${fracStr(r.w, total)}${tl.n ? `　模拟 ${r.obs}/${tl.n}` : ""}`, x0, y + 30, C.mute, "left", "11px " + FF);
    y += rowH;
  }
  if (k === 1) {
    y += 22;
    txt("基因型", bx, y - 14, C.ink, "left", "600 12px " + FF);
    const gs = ["YY", "Yy", "yy"].filter((g) => (geno.get(g) ?? 0) > 0);
    for (const g of gs) {
      txt(g, bx + 24, y + 12, C.ink, "left", "600 12px " + FF);
      const x0 = bx + lab,
        L = bw - lab - 4;
      if (tl.n) {
        ctx.fillStyle = alpha(C.red, 0.6);
        ctx.fillRect(x0, y + 4, (L * (tl.geno[g] ?? 0)) / tl.n, 16);
      }
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x0, y + 4, (L * geno.get(g)!) / total, 16);
      txt(`理论 ${fracStr(geno.get(g)!, total)}${tl.n ? `　模拟 ${tl.geno[g] ?? 0}/${tl.n}` : ""}`, x0, y + 30, C.mute, "left", "11px " + FF);
      y += rowH;
    }
  }
}

export type ZjHandle = { set: (s: { p1?: Parent; p2?: Parent; draw?: number }) => void };
const GT: Record<string, string[]> = { Y: ["YY", "Yy", "yy"], R: ["RR", "Rr", "rr"] };

export function ZajiaoSim({ ref }: { ref?: React.Ref<ZjHandle> }) {
  const [p1, setP1] = React.useState<Parent>(["Yy"]);
  const [p2, setP2] = React.useState<Parent>(["Yy"]);
  const [tl, setTl] = React.useState<Tally>(EMPTY);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const two = p1.length === 2;
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, p1, p2, tl), [p1, p2, tl]);

  const setBoth = (a: Parent, b: Parent) => {
    setP1(a);
    setP2(b);
    setTl(EMPTY);
  };
  const pick = (gs: Gamete[]) => {
    let r = Math.random() * gs.reduce((s, g) => s + g.w, 0);
    for (let i = 0; i < gs.length; i++) {
      r -= gs[i].w;
      if (r < 0) return i;
    }
    return gs.length - 1;
  };
  const sample = (n: number, a = p1, b = p2, from = tl) => {
    const g1 = gametes(a),
      g2 = gametes(b);
    const next: Tally = { n: from.n, ph: { ...from.ph }, geno: { ...from.geno }, last: from.last };
    for (let t = 0; t < n; t++) {
      const i = pick(g1),
        j = pick(g2);
      const z = zygote(g1[i].g, g2[j].g);
      next.n++;
      next.ph[pheno(z)] = (next.ph[pheno(z)] ?? 0) + 1;
      next.geno[z] = (next.geno[z] ?? 0) + 1;
      next.last = [i, j];
    }
    setTl(next);
  };
  React.useImperativeHandle(ref, () => ({
    set(s) {
      const a = s.p1 ?? p1,
        b = s.p2 ?? p2;
      setBoth(a, b);
      if (s.draw) sample(s.draw, a, b, EMPTY);
      bringIntoView(rootRef.current);
    },
  }));

  const { geno, ph, total } = cross(p1, p2);
  const parentCtl = (who: string, par: Parent, set: (p: Parent) => void) => (
    <div className="grid gap-2">
      <div className="text-[14px] font-semibold">{who}</div>
      {par.map((g, i) => (
        <Seg
          key={i}
          value={g}
          options={GT[GENES[i].up].map((v) => ({ value: v, label: v }))}
          onChange={(v) => {
            const nx = [...par];
            nx[i] = v;
            set(nx);
            setTl(EMPTY);
          }}
        />
      ))}
    </div>
  );
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className={`relative overflow-hidden rounded-lg border bg-background h-[590px] lg:h-[470px]`}>
          <canvas ref={canvasRef} role="img" aria-label={`杂交棋盘：${p1.join("")} × ${p2.join("")}，表现型比例 ${ratioStr(classes(p1.length).map((c) => ph.get(c) ?? 0))}，已模拟 ${tl.n} 次`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          豌豆子叶颜色：黄色（Y）对绿色（y）为显性；种子形状：圆粒（R）对皱粒（r）为显性。格子右上角的 ×2、×4 表示这种组合出现的机会是普通格子的几倍。
        </p>
      </div>
      <div className="grid content-start gap-4">
        <Seg
          label="研究几对相对性状"
          value={two ? 2 : 1}
          options={[
            { value: 1, label: "一对（分离定律）" },
            { value: 2, label: "两对（自由组合）" },
          ]}
          onChange={(v) => (v === 2 ? setBoth([p1[0], "Rr"], [p2[0], "Rr"]) : setBoth([p1[0]], [p2[0]]))}
        />
        <div className="grid grid-cols-2 gap-3">
          {parentCtl("亲本 1", p1, setP1)}
          {parentCtl("亲本 2", p2, setP2)}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => (two ? setBoth(["Yy", "Rr"], ["Yy", "Rr"]) : setBoth(["Yy"], ["Yy"]))}>
            F₁ 自交
          </Button>
          <Button variant="outline" size="sm" onClick={() => (two ? setBoth(["Yy", "Rr"], ["yy", "rr"]) : setBoth(["Yy"], ["yy"]))}>
            测交
          </Button>
          <Button variant="outline" size="sm" onClick={() => (two ? setBoth(["YY", "RR"], ["yy", "rr"]) : setBoth(["YY"], ["yy"]))}>
            纯合亲本杂交
          </Button>
        </div>
        <Readout
          cells={[
            { label: "基因型", value: `${geno.size} 种` },
            { label: "表现型", value: `${ph.size} 种` },
            { label: "表现型比例", value: ratioStr(classes(p1.length).map((c) => ph.get(c) ?? 0)), tone: "blue" },
          ]}
          cols={3}
        />
        <div className="grid gap-2 rounded-lg border p-3">
          <div className="text-[14px] font-semibold">模拟实验：每次从两个“小桶”各抓一个配子</div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => sample(1)}>
              抓 1 次
            </Button>
            <Button size="sm" variant="outline" onClick={() => sample(10)}>
              抓 10 次
            </Button>
            <Button size="sm" variant="outline" onClick={() => sample(100)}>
              抓 100 次
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setTl(EMPTY)} disabled={!tl.n}>
              清空
            </Button>
          </div>
          <p className="text-[13px] text-muted-foreground">抓完放回再抓。次数少时比例忽高忽低，次数越多越接近理论值（理论值按 {total} 种等可能的配子结合方式计算）。</p>
        </div>
      </div>
    </div>
  );
}
