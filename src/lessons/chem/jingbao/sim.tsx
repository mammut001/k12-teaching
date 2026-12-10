"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg, Toggles } from "@/components/lesson/controls";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, drawMolecule, rot, sig, useOrbit, type Atom3, type Bond3 } from "../_kit";

type Site = "corner" | "edge" | "face" | "body";
const SHARE: Record<Site, [number, string]> = { corner: [1 / 8, "1/8"], edge: [1 / 4, "1/4"], face: [1 / 2, "1/2"], body: [1, "1"] };
type P3 = [number, number, number];
const CORNERS: P3[] = [0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z) => [x, y, z] as P3)));
const EDGES: P3[] = [
  ...[0, 1].flatMap((y) => [0, 1].map((z) => [0.5, y, z] as P3)),
  ...[0, 1].flatMap((x) => [0, 1].map((z) => [x, 0.5, z] as P3)),
  ...[0, 1].flatMap((x) => [0, 1].map((y) => [x, y, 0.5] as P3)),
];
const FACES: P3[] = [
  [0.5, 0.5, 0],
  [0.5, 0.5, 1],
  [0.5, 0, 0.5],
  [0.5, 1, 0.5],
  [0, 0.5, 0.5],
  [1, 0.5, 0.5],
];
const BODY: P3[] = [[0.5, 0.5, 0.5]];
const AT: Record<Site, P3[]> = { corner: CORNERS, edge: EDGES, face: FACES, body: BODY };

type Part = { el: string; site: Site | "in"; pts?: P3[]; r?: number };
export type Cell = { id: string; name: string; ex: string; parts: Part[]; cn: string; pack?: string; formula: string; M: number; a: number; unit: string };
const DIAMOND_IN: P3[] = [
  [0.25, 0.25, 0.25],
  [0.75, 0.75, 0.25],
  [0.75, 0.25, 0.75],
  [0.25, 0.75, 0.75],
];
export const CELLS: Cell[] = [
  { id: "sc", name: "简单立方", ex: "Po", parts: [{ el: "X", site: "corner" }], cn: "6", pack: "52%", formula: "Po", M: 209, a: 336, unit: "个原子" },
  { id: "bcc", name: "体心立方", ex: "Na、K、Fe", parts: [{ el: "Fe", site: "corner" }, { el: "Fe", site: "body" }], cn: "8", pack: "68%", formula: "Na", M: 23, a: 429, unit: "个原子" },
  { id: "fcc", name: "面心立方", ex: "Cu、Ag、Au、Al", parts: [{ el: "Cu", site: "corner" }, { el: "Cu", site: "face" }], cn: "12", pack: "74%", formula: "Cu", M: 63.55, a: 361.5, unit: "个原子" },
  { id: "nacl", name: "NaCl 型", ex: "NaCl、MgO", parts: [{ el: "Na", site: "corner", r: 0.3 }, { el: "Na", site: "face", r: 0.3 }, { el: "Cl", site: "edge", r: 0.45 }, { el: "Cl", site: "body", r: 0.45 }], cn: "6（Na⁺ 周围 6 个 Cl⁻）", formula: "NaCl", M: 58.5, a: 564, unit: "个 NaCl" },
  { id: "cscl", name: "CsCl 型", ex: "CsCl", parts: [{ el: "Cl", site: "corner", r: 0.45 }, { el: "Cs", site: "body", r: 0.5 }], cn: "8（Cs⁺ 周围 8 个 Cl⁻）", formula: "CsCl", M: 168.4, a: 412, unit: "个 CsCl" },
  { id: "dia", name: "金刚石", ex: "C、Si", parts: [{ el: "C", site: "corner", r: 0.28 }, { el: "C", site: "face", r: 0.28 }, { el: "C", site: "in", pts: DIAMOND_IN, r: 0.28 }], cn: "4（正四面体）", pack: "34%", formula: "C", M: 12, a: 356.7, unit: "个原子" },
];

/** 均摊: count each kind of site with its share. */
export function count(c: Cell) {
  const rows: { el: string; label: string; n: number; share: string; sum: number }[] = [];
  for (const p of c.parts) {
    if (p.site === "in") rows.push({ el: p.el, label: "体内", n: p.pts!.length, share: "1", sum: p.pts!.length });
    else rows.push({ el: p.el, label: { corner: "顶点", edge: "棱心", face: "面心", body: "体心" }[p.site], n: AT[p.site].length, share: SHARE[p.site][1], sum: AT[p.site].length * SHARE[p.site][0] });
  }
  const byEl: Record<string, number> = {};
  for (const r of rows) byEl[r.el] = (byEl[r.el] ?? 0) + r.sum;
  return { rows, byEl };
}

export type JbHandle = { show: (id: string, labels?: boolean) => void };

export function JbSim({ ref }: { ref?: React.Ref<JbHandle> }) {
  const [id, setId] = React.useState("fcc");
  const [opt, setOpt] = React.useState({ share: true, bonds: true });
  const { view, spin, setSpin, bind } = useOrbit({ yaw: 0.6, pitch: 0.4 });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const c = CELLS.find((x) => x.id === id)!;
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      const { txt } = makePen(ctx, C);
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);
      const s = Math.min(W, H) / 3.6,
        cx = W / 2,
        cy = H / 2;
      const map = (p: P3): P3 => [(p[0] - 0.5) * 2, (p[1] - 0.5) * 2, (p[2] - 0.5) * 2];
      const proj = (p: P3) => {
        const [x, y, z] = rot(map(p), view);
        const f = 1 / (1 + z * 0.06);
        return [cx + x * s * f, cy - y * s * f] as const;
      };
      // cube edges
      ctx.strokeStyle = alpha(C.ink, 0.5);
      ctx.lineWidth = 1.2;
      CORNERS.forEach((a, i) =>
        CORNERS.forEach((b, j) => {
          const d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
          if (d === 1 && i < j) {
            const [x1, y1] = proj(a),
              [x2, y2] = proj(b);
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }
        }),
      );
      const atoms: Atom3[] = [];
      const labels: [P3, string][] = [];
      for (const p of c.parts) {
        const pts = p.site === "in" ? p.pts! : AT[p.site];
        for (const q of pts) {
          atoms.push({ el: p.el, p: map(q), r: p.r ?? 0.32, label: p.el === "X" ? "Po" : p.el });
          labels.push([q, p.site === "in" ? "1" : SHARE[p.site][1]]);
        }
      }
      const bonds: Bond3[] = [];
      if (id === "dia" && opt.bonds)
        atoms.forEach((a, i) =>
          atoms.forEach((b, j) => {
            if (j <= i) return;
            const d = Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]);
            if (Math.abs(d - Math.sqrt(3) / 2) < 0.02) bonds.push({ a: i, b: j });
          }),
        );
      drawMolecule(ctx, C, cx, cy, s, atoms, bonds, view, { labels: false });
      if (opt.share)
        labels.forEach(([q, t]) => {
          const [x, y] = proj(q);
          txt(t, x + 9, y - 10, C.red, "left", "600 11px " + FF);
        });
    },
    [id, opt, view],
  );
  React.useImperativeHandle(ref, () => ({
    show(x, l) {
      setId(x);
      if (l !== undefined) setOpt((o) => ({ ...o, share: l }));
      bringIntoView(rootRef.current);
    },
  }));
  const k = count(c);
  const N = Object.values(k.byEl)[0];
  const rho = (N * c.M) / (6.02e23 * (c.a * 1e-10) ** 3);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} {...bind} className="relative h-[clamp(340px,38vw,450px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`${c.name}晶胞，可拖动旋转`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">拖动旋转。红色分数是这个位置的粒子被本晶胞分到的份额。原子画小了，便于看清位置。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg label="晶胞" value={id} onChange={setId} options={CELLS.map((x) => ({ value: x.id, label: x.name }))} />
        <Toggles
          value={{ ...opt, spin }}
          onChange={(key, on) => (key === "spin" ? setSpin(on) : setOpt({ ...opt, [key]: on }))}
          items={[
            { key: "share", label: "标出均摊份额" },
            { key: "bonds", label: "金刚石的共价键" },
            { key: "spin", label: "自动旋转" },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px]">
          <p className="text-sm text-muted-foreground">均摊法（{c.ex}）</p>
          {k.rows.map((r, i) => (
            <p key={i}>
              {r.el === "X" ? "Po" : r.el} 在{r.label}：{r.n} × {r.share} = {sig(r.sum)}
            </p>
          ))}
          <p className="mt-1 font-semibold">
            每个晶胞含 {Object.entries(k.byEl).map(([e, n]) => `${e === "X" ? "Po" : e} ${sig(n)}`).join("、")}，即 {N} {c.unit}
          </p>
        </div>
        <Readout
          cols={2}
          cells={[
            { label: "配位数", value: c.cn },
            { label: "空间利用率", value: c.pack ?? "—" },
            { label: `晶胞边长（${c.formula}）`, value: `${c.a} pm`, tone: "blue" },
            { label: <>密度 ρ = NM/(N<sub>A</sub>a³)</>, value: `${sig(rho, 3)} g·cm⁻³`, tone: "red" },
          ]}
        />
      </div>
    </div>
  );
}
