"use client";

import * as React from "react";

import { bringIntoView, Seg, Toggles } from "@/components/lesson/controls";
import { makePen, useCanvas, FF } from "@/components/lesson/use-canvas";

import { alpha, drawMolecule, rot, useOrbit, type Atom3, type Bond3 } from "../_kit";

type Mol = {
  id: string;
  name: string;
  f: string;
  simple: string;
  shape: string;
  angle: string;
  planar: string;
  group?: string;
  atoms: Atom3[];
  bonds: Bond3[];
  plane?: number[]; // indices of atoms that span the shown plane
};

const T = 1.09 / Math.sqrt(3);
const methylH = (c: [number, number, number], dir: 1 | -1, twist = 0): [number, number, number][] => {
  const out: [number, number, number][] = [];
  for (let k = 0; k < 3; k++) {
    const a = twist + (k * 2 * Math.PI) / 3;
    out.push([c[0] + dir * 0.36, c[1] + 1.03 * Math.cos(a), c[2] + 1.03 * Math.sin(a)]);
  }
  return out;
};
const A = (el: string, p: [number, number, number]): Atom3 => ({ el, p });

function chain(heavy: Atom3[], hs: [number, number, number][][], bonds: Bond3[]): { atoms: Atom3[]; bonds: Bond3[] } {
  const atoms = [...heavy];
  const b = [...bonds];
  hs.forEach((list, i) =>
    list.forEach((p) => {
      atoms.push(A("H", p));
      b.push({ a: i, b: atoms.length - 1 });
    }),
  );
  return { atoms, bonds: b };
}

const benzene = (() => {
  const atoms: Atom3[] = [];
  const bonds: Bond3[] = [];
  for (let k = 0; k < 6; k++) {
    const t = (k * Math.PI) / 3;
    atoms.push(A("C", [1.39 * Math.cos(t), 1.39 * Math.sin(t), 0]));
  }
  for (let k = 0; k < 6; k++) {
    const t = (k * Math.PI) / 3;
    atoms.push(A("H", [2.48 * Math.cos(t), 2.48 * Math.sin(t), 0]));
    bonds.push({ a: k, b: (k + 1) % 6, order: k % 2 ? 1 : 2 }, { a: k, b: k + 6 });
  }
  return { atoms, bonds };
})();

export const MOLS: Mol[] = [
  {
    id: "ch4",
    name: "甲烷",
    f: "CH₄",
    simple: "CH₄",
    shape: "正四面体",
    angle: "H–C–H 109°28′",
    planar: "最多 3 个原子共面",
    atoms: [A("C", [0, 0, 0]), A("H", [T, T, T]), A("H", [T, -T, -T]), A("H", [-T, T, -T]), A("H", [-T, -T, T])],
    bonds: [1, 2, 3, 4].map((i) => ({ a: 0, b: i })),
  },
  {
    id: "c2h6",
    name: "乙烷",
    f: "C₂H₆",
    simple: "CH₃CH₃",
    shape: "两个四面体相连，C–C 可以旋转",
    angle: "约 109.5°",
    planar: "不是所有原子共面",
    ...chain([A("C", [-0.77, 0, 0]), A("C", [0.77, 0, 0])], [methylH([-0.77, 0, 0], -1), methylH([0.77, 0, 0], 1, Math.PI / 3)], [{ a: 0, b: 1 }]),
  },
  {
    id: "c2h4",
    name: "乙烯",
    f: "C₂H₄",
    simple: "CH₂=CH₂",
    shape: "平面形",
    angle: "约 120°",
    planar: "6 个原子共平面",
    group: "碳碳双键",
    atoms: [A("C", [-0.67, 0, 0]), A("C", [0.67, 0, 0]), A("H", [-1.24, 0.92, 0]), A("H", [-1.24, -0.92, 0]), A("H", [1.24, 0.92, 0]), A("H", [1.24, -0.92, 0])],
    bonds: [{ a: 0, b: 1, order: 2 }, { a: 0, b: 2 }, { a: 0, b: 3 }, { a: 1, b: 4 }, { a: 1, b: 5 }],
    plane: [2, 3, 5, 4],
  },
  {
    id: "c2h2",
    name: "乙炔",
    f: "C₂H₂",
    simple: "CH≡CH",
    shape: "直线形",
    angle: "180°",
    planar: "4 个原子在同一直线上",
    group: "碳碳三键",
    atoms: [A("C", [-0.6, 0, 0]), A("C", [0.6, 0, 0]), A("H", [-1.66, 0, 0]), A("H", [1.66, 0, 0])],
    bonds: [{ a: 0, b: 1, order: 3 }, { a: 0, b: 2 }, { a: 1, b: 3 }],
  },
  {
    id: "c6h6",
    name: "苯",
    f: "C₆H₆",
    simple: "⌬（苯环）",
    shape: "平面正六边形",
    angle: "120°",
    planar: "12 个原子共平面",
    group: "6 个碳碳键完全相同，介于单键和双键之间",
    ...benzene,
    plane: [6, 7, 8, 9, 10, 11],
  },
  {
    id: "etoh",
    name: "乙醇",
    f: "C₂H₆O",
    simple: "CH₃CH₂OH",
    shape: "碳原子为四面体",
    angle: "约 109.5°",
    planar: "不是所有原子共面",
    group: "羟基 —OH",
    ...chain(
      [A("C", [0, 0, 0]), A("C", [1.52, 0, 0]), A("O", [2.01, 1.34, 0])],
      [methylH([0, 0, 0], -1), [[1.88, -0.51, 0.89], [1.88, -0.51, -0.89]], [[2.96, 1.25, 0]]],
      [{ a: 0, b: 1 }, { a: 1, b: 2 }],
    ),
  },
  {
    id: "hac",
    name: "乙酸",
    f: "C₂H₄O₂",
    simple: "CH₃COOH",
    shape: "羧基部分是平面",
    angle: "羧基约 120°",
    planar: "羧基的原子共面",
    group: "羧基 —COOH",
    ...chain(
      [A("C", [0, 0, 0]), A("C", [1.52, 0, 0]), A("O", [2.15, 1.05, 0]), A("O", [2.17, -1.15, 0])],
      [methylH([0, 0, 0], -1), [], [], [[3.1, -1.0, 0]]],
      [{ a: 0, b: 1 }, { a: 1, b: 2, order: 2 }, { a: 1, b: 3 }],
    ),
  },
];

// centre every molecule on its heavy atoms so it spins in place
for (const m of MOLS) {
  const heavy = m.atoms.filter((a) => a.el !== "H");
  const c = [0, 1, 2].map((k) => heavy.reduce((s, a) => s + a.p[k], 0) / heavy.length);
  for (const a of m.atoms) a.p = [a.p[0] - c[0], a.p[1] - c[1], a.p[2] - c[2]];
}

export type YoujiHandle = { show: (id: string, plane?: boolean) => void };

export function YoujiSim({ ref }: { ref?: React.Ref<YoujiHandle> }) {
  const [id, setId] = React.useState("ch4");
  const [opt, setOpt] = React.useState({ space: false, labels: true, plane: false });
  const { view, setView, spin, setSpin, bind } = useOrbit();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const m = MOLS.find((x) => x.id === id)!;
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);
      const scale = Math.min(W, H) / (id === "c6h6" ? 6.6 : id === "hac" || id === "etoh" ? 6 : 5);
      const cx = W / 2;
      if (opt.plane && m.plane) {
        // translucent sheet through the planar atoms
        const pts = m.plane.map((i) => m.atoms[i].p);
        const { txt } = makePen(ctx, C);
        ctx.fillStyle = alpha(C.blue, 0.14);
        ctx.strokeStyle = alpha(C.blue, 0.5);
        ctx.beginPath();
        pts.forEach((p, i) => {
          const [x, y, z] = rot([p[0] * 1.25, p[1] * 1.25, p[2] * 1.25], view);
          const f = 1 / (1 + z * 0.06);
          if (i) ctx.lineTo(cx + x * scale * f, H / 2 - y * scale * f);
          else ctx.moveTo(cx + x * scale * f, H / 2 - y * scale * f);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        txt("所有原子在这个平面上", 12, H - 14, C.blue, "left", "12px " + FF);
      }
      drawMolecule(ctx, C, cx, H / 2, scale, m.atoms, m.bonds, view, { space: opt.space, labels: opt.labels });
    },
    [id, opt, view],
  );
  React.useImperativeHandle(ref, () => ({
    show(x, plane) {
      setId(x);
      setOpt((o) => ({ ...o, space: false, plane: !!plane }));
      setView({ yaw: plane ? 0.2 : 0.6, pitch: plane ? 0.9 : 0.35 });
      setSpin(!plane);
      bringIntoView(rootRef.current);
    },
  }));
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} {...bind} className="relative h-[clamp(340px,38vw,460px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`${m.name}分子的球棍模型，可拖动旋转`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">拖动模型旋转（手机上用手指拖）。黑色是碳，白色是氢，红色是氧；键长按真实比例，原子大小经过缩小。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg label="分子" value={id} onChange={setId} options={MOLS.map((x) => ({ value: x.id, label: x.name }))} />
        <Toggles
          value={{ ...opt, spin }}
          onChange={(k, on) => (k === "spin" ? setSpin(on) : setOpt({ ...opt, [k]: on }))}
          items={[
            { key: "space", label: "比例模型" },
            { key: "labels", label: "元素符号" },
            { key: "plane", label: "显示平面" },
            { key: "spin", label: "自动旋转" },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px]">
          <p className="text-lg font-semibold">
            {m.name} <span className="font-normal">{m.f}</span>
          </p>
          <dl className="mt-2 grid grid-cols-[5.5em_minmax(0,1fr)] gap-y-1.5 text-[15px]">
            <dt className="text-muted-foreground">结构简式</dt>
            <dd>{m.simple}</dd>
            <dt className="text-muted-foreground">空间构型</dt>
            <dd>{m.shape}</dd>
            <dt className="text-muted-foreground">键角</dt>
            <dd>{m.angle}</dd>
            <dt className="text-muted-foreground">共面情况</dt>
            <dd>{m.planar}</dd>
            {m.group && (
              <>
                <dt className="text-muted-foreground">官能团/特点</dt>
                <dd>{m.group}</dd>
              </>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
}
