import type * as React from "react";

import { PHYS_FIGS } from "./physics-figures";
import { GEO_FIGS } from "./geo-figures";

/* Schematic figures for questions that say “如图”. Ink and dashes follow textbook convention:
   hidden edges dashed, labels in serif italics. */

const ink = { stroke: "var(--ink)", strokeWidth: 1.6, fill: "none" } as const;
const hid = { ...ink, strokeDasharray: "5 4" } as const;
const lab = { fill: "var(--ink)", fontSize: 15, fontStyle: "italic", fontFamily: "serif" } as const;

function Pt({ x, y, t, dx = 0, dy = 0 }: { x: number; y: number; t: string; dx?: number; dy?: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={2.2} fill="var(--ink)" />
      <text x={x + dx} y={y + dy} {...lab} textAnchor="middle">
        {t}
      </text>
    </>
  );
}

/** 三棱锥 P-ABC，PA ⊥ 底面，AB ⊥ BC，M 为 PC 中点 */
function Pabc() {
  const A = [70, 190],
    B = [150, 230],
    C = [260, 170],
    P = [70, 50];
  const M = [(P[0] + C[0]) / 2, (P[1] + C[1]) / 2];
  return (
    <svg viewBox="0 0 300 260" className="h-auto w-full" role="img" aria-label="三棱锥 P-ABC 示意图">
      <path d={`M${P} L${A} L${B} L${C} Z M${P} L${B}`} {...ink} />
      <path d={`M${A} L${C}`} {...hid} />
      <path d={`M${A} L${M}`} stroke="var(--red)" strokeWidth={1.6} strokeDasharray="5 4" fill="none" />
      <path d={`M${B[0] - 9},${B[1] - 4.5} l9,-4.9 l9,4.5`} {...ink} strokeWidth={1} />
      <Pt x={P[0]} y={P[1]} t="P" dy={-8} />
      <Pt x={A[0]} y={A[1]} t="A" dx={-12} dy={5} />
      <Pt x={B[0]} y={B[1]} t="B" dy={20} />
      <Pt x={C[0]} y={C[1]} t="C" dx={12} dy={5} />
      <Pt x={M[0]} y={M[1]} t="M" dx={10} dy={-6} />
    </svg>
  );
}

/** 三棱锥 P-ABC，O 为 AC 中点（PA = PC，BA = BC） */
function Pabc3() {
  const A = [40, 190],
    C = [260, 190],
    O = [150, 190],
    B = [120, 240],
    P = [150, 50];
  return (
    <svg viewBox="0 0 300 260" className="h-auto w-full" role="img" aria-label="三棱锥 P-ABC 示意图，O 为 AC 中点">
      <path d={`M${P} L${A} L${B} L${C} Z M${P} L${B}`} {...ink} />
      <path d={`M${A} L${C} M${P} L${O} L${B}`} {...hid} />
      <Pt x={P[0]} y={P[1]} t="P" dy={-8} />
      <Pt x={A[0]} y={A[1]} t="A" dx={-12} dy={5} />
      <Pt x={B[0]} y={B[1]} t="B" dy={20} />
      <Pt x={C[0]} y={C[1]} t="C" dx={12} dy={5} />
      <Pt x={O[0]} y={O[1]} t="O" dx={10} dy={-8} />
    </svg>
  );
}

/** 四棱锥 P-ABCD，底面正方形，PD ⊥ 底面，E 为 PC 中点 */
function Pabcd() {
  const D = [90, 200],
    A = [40, 240],
    B = [210, 240],
    C = [260, 200],
    P = [90, 50];
  const E = [(P[0] + C[0]) / 2, (P[1] + C[1]) / 2];
  return (
    <svg viewBox="0 0 300 270" className="h-auto w-full" role="img" aria-label="四棱锥 P-ABCD 示意图">
      <path d={`M${P} L${A} L${B} L${C} Z M${P} L${B}`} {...ink} />
      <path d={`M${A} L${D} L${C} M${P} L${D} M${D} L${B} M${B} L${E} M${D} L${E}`} {...hid} />
      <Pt x={P[0]} y={P[1]} t="P" dy={-8} />
      <Pt x={A[0]} y={A[1]} t="A" dx={-10} dy={16} />
      <Pt x={B[0]} y={B[1]} t="B" dx={6} dy={18} />
      <Pt x={C[0]} y={C[1]} t="C" dx={12} dy={4} />
      <Pt x={D[0]} y={D[1]} t="D" dx={-12} dy={-4} />
      <Pt x={E[0]} y={E[1]} t="E" dx={10} dy={-6} />
    </svg>
  );
}

/** 椭圆 x²/4 + y²/3 = 1 与过右焦点的弦 */
function Ellipse() {
  const s = 52,
    cx = 150,
    cy = 120;
  const X = (x: number) => cx + x * s,
    Y = (y: number) => cy - y * s;
  // chord x = m y + 1 with m = 0.6
  const m = 0.6;
  const qa = 3 * m * m + 4,
    qb = 6 * m,
    qc = -9;
  const d = Math.sqrt(qb * qb - 4 * qa * qc);
  const y1 = (-qb + d) / (2 * qa),
    y2 = (-qb - d) / (2 * qa);
  const A = [m * y1 + 1, y1],
    B = [m * y2 + 1, y2];
  return (
    <svg viewBox="0 0 300 240" className="h-auto w-full" role="img" aria-label="椭圆与过右焦点的弦 AB">
      <path d={`M10 ${cy}H290 M${cx} 230V10`} stroke="var(--line)" strokeWidth={1.2} />
      <ellipse cx={cx} cy={cy} rx={2 * s} ry={Math.sqrt(3) * s} {...ink} />
      <path d={`M${X(0)} ${Y(0)} L${X(A[0])} ${Y(A[1])} L${X(B[0])} ${Y(B[1])} Z`} fill="var(--red)" fillOpacity={0.12} stroke="none" />
      <path d={`M${X(0)} ${Y(0)} L${X(A[0])} ${Y(A[1])} M${X(0)} ${Y(0)} L${X(B[0])} ${Y(B[1])}`} stroke="var(--blue)" strokeWidth={1.2} fill="none" />
      <line x1={X(A[0] + 0.3 * m)} y1={Y(A[1] + 0.3)} x2={X(B[0] - 0.3 * m)} y2={Y(B[1] - 0.3)} stroke="var(--red)" strokeWidth={1.8} />
      <Pt x={X(0)} y={Y(0)} t="O" dx={-10} dy={16} />
      <Pt x={X(1)} y={Y(0)} t="F" dx={10} dy={16} />
      <Pt x={X(A[0])} y={Y(A[1])} t="A" dx={13} dy={-6} />
      <Pt x={X(B[0])} y={Y(B[1])} t="B" dx={-14} dy={14} />
      <text x={X(0) + 6} y={18} {...lab}>
        y
      </text>
      <text x={282} y={cy - 8} {...lab}>
        x
      </text>
    </svg>
  );
}

/** 双曲线 x² − y²/3 = 1 右支，过右焦点的弦 AB 与其垂直平分线 */
function Hyper() {
  const s = 24,
    cx = 70,
    cy = 125;
  const X = (x: number) => cx + x * s,
    Y = (y: number) => cy - y * s;
  const branch = Array.from({ length: 41 }, (_, i) => {
    const y = -4.6 + (9.2 * i) / 40;
    return `${i ? "L" : "M"}${X(Math.sqrt(1 + (y * y) / 3)).toFixed(1)} ${Y(y).toFixed(1)}`;
  }).join(" ");
  const left = Array.from({ length: 41 }, (_, i) => {
    const y = -4.6 + (9.2 * i) / 40;
    return `${i ? "L" : "M"}${X(-Math.sqrt(1 + (y * y) / 3)).toFixed(1)} ${Y(y).toFixed(1)}`;
  }).join(" ");
  const m = 0.15;
  const qa = 3 * m * m - 1,
    qb = 12 * m,
    qc = 9;
  const d = Math.sqrt(qb * qb - 4 * qa * qc);
  const y1 = (-qb + d) / (2 * qa),
    y2 = (-qb - d) / (2 * qa);
  const A = [m * y1 + 2, y1],
    B = [m * y2 + 2, y2];
  const Mx = 8 / (1 - 3 * m * m);
  const mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  return (
    <svg viewBox="0 0 320 250" className="h-auto w-full" role="img" aria-label="双曲线右支、过右焦点的弦 AB 与其垂直平分线">
      <defs>
        <clipPath id="hyper-clip">
          <rect x="0" y="0" width="320" height="250" />
        </clipPath>
      </defs>
      <g clipPath="url(#hyper-clip)">
        <path d={`M0 ${cy}H320 M${cx} 245V5`} stroke="var(--line)" strokeWidth={1.2} />
        <path d={`M${X(-2.2)} ${Y(-2.2 * Math.sqrt(3))} L${X(2.2)} ${Y(2.2 * Math.sqrt(3))} M${X(-2.2)} ${Y(2.2 * Math.sqrt(3))} L${X(2.2)} ${Y(-2.2 * Math.sqrt(3))}`} stroke="var(--line)" strokeDasharray="4 4" />
        <path d={branch} {...ink} />
        <path d={left} {...ink} />
        <line x1={X(A[0])} y1={Y(A[1])} x2={X(B[0])} y2={Y(B[1])} stroke="var(--red)" strokeWidth={1.8} />
        <line x1={X(mid[0])} y1={Y(mid[1])} x2={X(Mx)} y2={Y(0)} stroke="var(--blue)" strokeWidth={1.4} strokeDasharray="5 3" />
      </g>
      <Pt x={X(2)} y={Y(0)} t="F" dx={-4} dy={18} />
      <Pt x={X(A[0])} y={Y(A[1])} t="A" dx={-12} dy={12} />
      <Pt x={X(B[0])} y={Y(B[1])} t="B" dx={-12} dy={4} />
      <Pt x={X(Mx)} y={Y(0)} t="M" dx={2} dy={-10} />
      <Pt x={X(0)} y={Y(0)} t="O" dx={-10} dy={16} />
    </svg>
  );
}

/** 直三棱柱 ABC-A₁B₁C₁，D 为 BC 中点 */
function Prism() {
  const A = [70, 235],
    B = [235, 235],
    C = [150, 190],
    A1 = [70, 85],
    B1 = [235, 85],
    C1 = [150, 40];
  const D = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
  return (
    <svg viewBox="0 0 300 260" className="h-auto w-full" role="img" aria-label="直三棱柱 ABC-A1B1C1 示意图">
      <path d={`M${A} L${B} L${B1} L${C1} L${A1} Z M${A1} L${B1} M${A1} L${B}`} {...ink} />
      <path d={`M${A} L${C} L${B} M${C} L${C1} M${A} L${D} M${A1} L${C}`} {...hid} />
      <path d={`M${A1} L${D}`} stroke="var(--red)" strokeWidth={1.4} strokeDasharray="5 4" fill="none" />
      <Pt x={A[0]} y={A[1]} t="A" dx={-10} dy={14} />
      <Pt x={B[0]} y={B[1]} t="B" dx={8} dy={16} />
      <Pt x={C[0]} y={C[1]} t="C" dx={14} dy={-2} />
      <Pt x={D[0]} y={D[1]} t="D" dx={10} dy={-8} />
      <Pt x={A1[0]} y={A1[1]} t="A₁" dx={-14} dy={4} />
      <Pt x={B1[0]} y={B1[1]} t="B₁" dx={14} dy={4} />
      <Pt x={C1[0]} y={C1[1]} t="C₁" dy={-8} />
    </svg>
  );
}

/** 四棱锥 P-ABCD，底面正方形，PA ⊥ 底面，E 在棱 PC 上 */
function Pabcd2() {
  const A = [60, 215],
    B = [200, 215],
    C = [255, 165],
    D = [115, 165],
    P = [60, 45];
  const E = [P[0] + (C[0] - P[0]) * 0.5, P[1] + (C[1] - P[1]) * 0.5];
  return (
    <svg viewBox="0 0 300 250" className="h-auto w-full" role="img" aria-label="四棱锥 P-ABCD 示意图，PA 垂直于底面">
      <path d={`M${P} L${A} L${B} L${C} Z M${P} L${B}`} {...ink} />
      <path d={`M${A} L${D} L${C} M${P} L${D} M${B} L${D}`} {...hid} />
      <path d={`M${B} L${E}`} stroke="var(--red)" strokeWidth={1.4} strokeDasharray="5 4" fill="none" />
      <Pt x={P[0]} y={P[1]} t="P" dy={-8} />
      <Pt x={A[0]} y={A[1]} t="A" dx={-10} dy={14} />
      <Pt x={B[0]} y={B[1]} t="B" dx={6} dy={18} />
      <Pt x={C[0]} y={C[1]} t="C" dx={12} dy={4} />
      <Pt x={D[0]} y={D[1]} t="D" dx={9} dy={-8} />
      <Pt x={E[0]} y={E[1]} t="E" dx={10} dy={-6} />
    </svg>
  );
}

/** 抛物线 x² = 4y，过焦点的弦 AB 与两条切线交于 P */
function Parab() {
  const s = 26,
    cx = 150,
    cy = 175;
  const X = (x: number) => cx + x * s,
    Y = (y: number) => cy - y * s;
  const curve = Array.from({ length: 61 }, (_, i) => {
    const x = -5.2 + (10.4 * i) / 60;
    return `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y((x * x) / 4).toFixed(1)}`;
  }).join(" ");
  const k = 0.5;
  const x1 = 2 * k - 2 * Math.sqrt(k * k + 1),
    x2 = 2 * k + 2 * Math.sqrt(k * k + 1);
  const A = [x1, (x1 * x1) / 4],
    B = [x2, (x2 * x2) / 4],
    P = [2 * k, -1];
  return (
    <svg viewBox="0 0 300 230" className="h-auto w-full" role="img" aria-label="抛物线、过焦点的弦 AB 和两条切线">
      <defs>
        <clipPath id="parab-clip">
          <rect x="0" y="0" width="300" height="230" />
        </clipPath>
      </defs>
      <g clipPath="url(#parab-clip)">
        <path d={`M0 ${cy}H300 M${cx} 225V5`} stroke="var(--line)" strokeWidth={1.2} />
        <path d={`M0 ${Y(-1)}H300`} stroke="var(--line)" strokeDasharray="4 4" />
        <path d={curve} {...ink} />
        <path d={`M${X(A[0])} ${Y(A[1])} L${X(B[0])} ${Y(B[1])}`} stroke="var(--red)" strokeWidth={1.8} />
        <path d={`M${X(A[0])} ${Y(A[1])} L${X(P[0])} ${Y(P[1])} L${X(B[0])} ${Y(B[1])}`} stroke="var(--blue)" strokeWidth={1.4} fill="none" />
      </g>
      <Pt x={X(0)} y={Y(1)} t="F" dx={-10} dy={-4} />
      <Pt x={X(A[0])} y={Y(A[1])} t="A" dx={-10} dy={-6} />
      <Pt x={X(B[0])} y={Y(B[1])} t="B" dx={12} dy={4} />
      <Pt x={X(P[0])} y={Y(P[1])} t="P" dx={4} dy={18} />
      <text x={286} y={Y(-1) - 6} {...lab} fontSize={13} textAnchor="end">
        y = −1
      </text>
    </svg>
  );
}

/** 矩形 ABCD 沿 AE 翻折后的立体图：△AD′E 立起，平面 AD′E ⊥ 平面 ABCE */
function Fold() {
  const P = (x: number, y: number, z: number) => [60 + 100 * x + 45 * y, 205 - 40 * y - 110 * z];
  const A = P(0, 0, 0),
    B = P(2, 0, 0),
    C = P(2, 1, 0),
    E = P(1, 1, 0),
    D = P(0.5, 0.5, Math.SQRT1_2),
    M = P(0.5, 0.5, 0);
  return (
    <svg viewBox="0 75 330 160" className="h-auto w-full" role="img" aria-label="翻折后的四棱锥 D′-ABCE 示意图">
      <path d={`M${A} L${B} L${C} L${E} Z M${D} L${A} M${D} L${E}`} {...ink} />
      <path d={`M${D} L${M}`} {...hid} />
      <path d={`M${D} L${B}`} stroke="var(--red)" strokeWidth={1.4} strokeDasharray="5 4" fill="none" />
      <Pt x={A[0]} y={A[1]} t="A" dx={-10} dy={14} />
      <Pt x={B[0]} y={B[1]} t="B" dx={6} dy={16} />
      <Pt x={C[0]} y={C[1]} t="C" dx={12} dy={4} />
      <Pt x={E[0]} y={E[1]} t="E" dx={-4} dy={-8} />
      <Pt x={D[0]} y={D[1]} t="D′" dy={-8} />
      <Pt x={M[0]} y={M[1]} t="M" dx={2} dy={16} />
    </svg>
  );
}

export const FIGS: Record<string, () => React.ReactElement> = {
  pabc: Pabc,
  pabc3: Pabc3,
  pabcd: Pabcd,
  ellipse: Ellipse,
  hyper: Hyper,
  prism: Prism,
  pabcd2: Pabcd2,
  parab: Parab,
  fold: Fold,
  ...PHYS_FIGS,
  ...GEO_FIGS,
};
