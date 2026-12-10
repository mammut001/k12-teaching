"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg, Toggles } from "@/components/lesson/controls";
import { useCanvas } from "@/components/lesson/use-canvas";

import { drawMolecule, useOrbit, type Atom3, type Bond3 } from "../_kit";

type Lig = [string, number, 1 | 2 | 3]; // element, electrons it needs (H/X: 1, O/S: 2), drawn bond order
export type Species = { id: string; f: string; center: string; a: number; charge: number; ligs: Lig[]; angle: string };
export const SPECIES: Species[] = [
  { id: "co2", f: "CO₂", center: "C", a: 4, charge: 0, ligs: [["O", 2, 2], ["O", 2, 2]], angle: "180°" },
  { id: "becl2", f: "BeCl₂", center: "Be", a: 2, charge: 0, ligs: [["Cl", 1, 1], ["Cl", 1, 1]], angle: "180°" },
  { id: "bf3", f: "BF₃", center: "B", a: 3, charge: 0, ligs: [["F", 1, 1], ["F", 1, 1], ["F", 1, 1]], angle: "120°" },
  { id: "hcho", f: "HCHO", center: "C", a: 4, charge: 0, ligs: [["O", 2, 2], ["H", 1, 1], ["H", 1, 1]], angle: "约 120°" },
  { id: "so2", f: "SO₂", center: "S", a: 6, charge: 0, ligs: [["O", 2, 2], ["O", 2, 2]], angle: "约 119°" },
  { id: "so3", f: "SO₃", center: "S", a: 6, charge: 0, ligs: [["O", 2, 2], ["O", 2, 2], ["O", 2, 2]], angle: "120°" },
  { id: "co3", f: "CO₃²⁻", center: "C", a: 4, charge: -2, ligs: [["O", 2, 2], ["O", 2, 1], ["O", 2, 1]], angle: "120°" },
  { id: "ch4", f: "CH₄", center: "C", a: 4, charge: 0, ligs: [["H", 1, 1], ["H", 1, 1], ["H", 1, 1], ["H", 1, 1]], angle: "109°28′" },
  { id: "nh4", f: "NH₄⁺", center: "N", a: 5, charge: 1, ligs: [["H", 1, 1], ["H", 1, 1], ["H", 1, 1], ["H", 1, 1]], angle: "109°28′" },
  { id: "nh3", f: "NH₃", center: "N", a: 5, charge: 0, ligs: [["H", 1, 1], ["H", 1, 1], ["H", 1, 1]], angle: "107°" },
  { id: "h3o", f: "H₃O⁺", center: "O", a: 6, charge: 1, ligs: [["H", 1, 1], ["H", 1, 1], ["H", 1, 1]], angle: "约 107°" },
  { id: "h2o", f: "H₂O", center: "O", a: 6, charge: 0, ligs: [["H", 1, 1], ["H", 1, 1]], angle: "105°" },
  { id: "so4", f: "SO₄²⁻", center: "S", a: 6, charge: -2, ligs: [["O", 2, 2], ["O", 2, 2], ["O", 2, 1], ["O", 2, 1]], angle: "109°28′" },
];

export function vsepr(s: Species) {
  const aEff = s.a - s.charge; // anion: add electrons; cation: remove
  const used = s.ligs.reduce((t, l) => t + l[1], 0);
  const lp = (aEff - used) / 2;
  const sigma = s.ligs.length;
  const pairs = sigma + lp;
  const model = ["", "", "直线形", "平面三角形", "四面体形"][pairs];
  const shape =
    pairs === 2 ? "直线形" : pairs === 3 ? (lp === 0 ? "平面三角形" : "V 形") : lp === 0 ? "正四面体形" : lp === 1 ? "三角锥形" : "V 形";
  const hyb = ["", "", "sp", "sp²", "sp³"][pairs];
  return { aEff, used, lp, sigma, pairs, model, shape, hyb };
}

const DIRS: Record<number, [number, number, number][]> = {
  2: [
    [1, 0, 0],
    [-1, 0, 0],
  ],
  3: [0, 1, 2].map((k) => [Math.cos((k * 2 * Math.PI) / 3 + Math.PI / 2), Math.sin((k * 2 * Math.PI) / 3 + Math.PI / 2), 0]),
  4: [
    [0, 1, 0],
    [0.943, -0.333, 0],
    [-0.471, -0.333, 0.816],
    [-0.471, -0.333, -0.816],
  ],
};

function build(s: Species, showLp: boolean): { atoms: Atom3[]; bonds: Bond3[] } {
  const v = vsepr(s);
  const dirs = DIRS[v.pairs];
  // lone pairs take the first directions so the ligands sit symmetrically underneath them
  const atoms: Atom3[] = [{ el: s.center === "Be" ? "X" : s.center, p: [0, 0, 0], label: s.center }];
  const bonds: Bond3[] = [];
  dirs.forEach((d, i) => {
    if (i < v.lp) {
      if (showLp) atoms.push({ el: "E", p: [d[0] * 0.7, d[1] * 0.7, d[2] * 0.7], r: 0.36 });
      return;
    }
    const lig = s.ligs[i - v.lp];
    const L = lig[0] === "H" ? 1.05 : 1.45;
    atoms.push({ el: lig[0], p: [d[0] * L, d[1] * L, d[2] * L] });
    bonds.push({ a: 0, b: atoms.length - 1, order: lig[2] });
  });
  return { atoms, bonds };
}

export type VseprHandle = { show: (id: string, lp?: boolean) => void };

export function VseprSim({ ref }: { ref?: React.Ref<VseprHandle> }) {
  const [id, setId] = React.useState("nh3");
  const [opt, setOpt] = React.useState({ lp: true, labels: true });
  const { view, spin, setSpin, bind } = useOrbit({ yaw: 0.5, pitch: 0.25 });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const s = SPECIES.find((x) => x.id === id)!;
  const v = vsepr(s);
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);
      const m = build(s, opt.lp);
      drawMolecule(ctx, C, W / 2, H / 2, Math.min(W, H) / 3.1, m.atoms, m.bonds, view, { labels: opt.labels });
    },
    [id, opt, view],
  );
  React.useImperativeHandle(ref, () => ({
    show(x, lp) {
      setId(x);
      if (lp !== undefined) setOpt((o) => ({ ...o, lp }));
      bringIntoView(rootRef.current);
    },
  }));
  const ligTxt = s.ligs.map((l) => `${l[0]}(${l[1]})`).join(" + ");
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} {...bind} className="relative h-[clamp(340px,38vw,440px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`${s.f} 的空间结构，可拖动旋转`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">拖动旋转。淡蓝色的椭圆是中心原子上的孤电子对。打开孤电子对看到的是 VSEPR 模型，关掉就是分子的实际构型。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg label="分子或离子" value={id} onChange={setId} options={SPECIES.map((x) => ({ value: x.id, label: x.f }))} />
        <Toggles
          value={{ ...opt, spin }}
          onChange={(k, on) => (k === "spin" ? setSpin(on) : setOpt({ ...opt, [k]: on }))}
          items={[
            { key: "lp", label: "显示孤电子对" },
            { key: "labels", label: "元素符号" },
            { key: "spin", label: "自动旋转" },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px]">
          <p className="text-sm text-muted-foreground">中心原子 {s.center} 上的孤电子对数</p>
          <p className="font-semibold">
            ½(a − xb) = ½({v.aEff} − {v.used}) = {v.lp}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            a：{s.center} 的价电子数 {s.a}
            {s.charge ? `，${s.charge < 0 ? "加" : "减"}上电荷 ${Math.abs(s.charge)}` : ""}；配位原子 {ligTxt}，括号里是它最多能接受的电子数
          </p>
        </div>
        <Readout
          cells={[
            { label: "σ 键电子对", value: String(v.sigma) },
            { label: "孤电子对", value: String(v.lp), tone: "blue" },
            { label: "价层电子对", value: String(v.pairs), tone: "red" },
            { label: "VSEPR 模型", value: v.model },
            { label: "分子构型", value: v.shape, tone: "red" },
            { label: "杂化 / 键角", value: `${v.hyb} / ${s.angle}` },
          ]}
        />
      </div>
    </div>
  );
}
