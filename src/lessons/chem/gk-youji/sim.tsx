"use client";

import * as React from "react";

import { Seg } from "@/components/lesson/controls";

/** Substituents with the kinds of H inside them (count of H in each kind). */
export const SUB = {
  CH3: { label: "−CH₃", h: [3] },
  OH: { label: "−OH", h: [1] },
  CHO: { label: "−CHO", h: [1] },
  Cl: { label: "−Cl", h: [] },
  COOH: { label: "−COOH", h: [1] },
  CH2CHO: { label: "−CH₂CHO", h: [2, 1] },
  OOCH: { label: "−OOCH", h: [1] },
} as const;
export type Sub = keyof typeof SUB;
type Pat = (Sub | "")[];

const SYM: ((i: number) => number)[] = [];
for (let k = 0; k < 6; k++) {
  SYM.push((i) => (i + k) % 6);
  SYM.push((i) => (k - i + 6) % 6);
}
const apply = (p: Pat, t: (i: number) => number) => {
  const q: Pat = Array(6).fill("");
  p.forEach((s, i) => (q[t(i)] = s));
  return q;
};
const key = (p: Pat) => p.join(",");
const canon = (p: Pat) => SYM.map((t) => key(apply(p, t))).sort()[0];

/** All distinct ways to put these substituents on a benzene ring. */
export function isomers(subs: Sub[]): Pat[] {
  const seen = new Map<string, Pat>();
  const rec = (i: number, p: Pat) => {
    if (i === subs.length) {
      const c = canon(p);
      if (!seen.has(c)) seen.set(c, [...p]);
      return;
    }
    for (let pos = 0; pos < 6; pos++)
      if (!p[pos]) {
        p[pos] = subs[i];
        rec(i + 1, p);
        p[pos] = "";
      }
  };
  rec(0, Array(6).fill(""));
  return [...seen.values()];
}

/** ¹H NMR peaks: orbits of ring H and of substituents under the molecule's own symmetry. */
export function peaks(p: Pat) {
  const stab = SYM.filter((t) => key(apply(p, t)) === key(p));
  const orbit = (i: number) => new Set(stab.map((t) => t(i)));
  const done = new Set<number>();
  const areas: number[] = [];
  for (let i = 0; i < 6; i++) {
    if (done.has(i)) continue;
    const o = orbit(i);
    o.forEach((j) => done.add(j));
    if (!p[i]) areas.push(o.size);
    else for (const h of SUB[p[i] as Sub].h) areas.push(h * o.size);
  }
  return areas.sort((a, b) => b - a);
}

const NAME = ["", "邻", "间", "对"];
function Ring({ p }: { p: Pat }) {
  const R = 26,
    cx = 70,
    cy = 62;
  const pt = (i: number, r: number) => [cx + r * Math.cos(-Math.PI / 2 + (i * Math.PI) / 3), cy + r * Math.sin(-Math.PI / 2 + (i * Math.PI) / 3)] as const;
  return (
    <svg viewBox="0 0 140 124" className="h-[110px] w-full">
      <polygon points={[0, 1, 2, 3, 4, 5].map((i) => pt(i, R).join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx={cx} cy={cy} r={R * 0.55} fill="none" stroke="currentColor" strokeWidth="1.2" />
      {p.map((s, i) => {
        if (!s) return null;
        const [x1, y1] = pt(i, R),
          [x2, y2] = pt(i, R + 12),
          [tx, ty] = pt(i, R + 26);
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1.6" />
            <text x={tx} y={ty + 4} textAnchor="middle" fontSize="12" fill="var(--red)" fontWeight="600">
              {SUB[s].label.replace("−", "")}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const OPT: ("" | Sub)[] = ["", "CH3", "OH", "CHO", "Cl", "COOH", "CH2CHO", "OOCH"];

export function GkYoujiSim() {
  const [slots, setSlots] = React.useState<("" | Sub)[]>(["OH", "CHO", "CH3"]);
  const subs = slots.filter(Boolean) as Sub[];
  const list = subs.length ? isomers(subs) : [];
  const set = (i: number, v: "" | Sub) => setSlots((o) => o.map((x, j) => (j === i ? v : x)));
  const rel = (p: Pat) => {
    const idx = p.map((s, i) => (s ? i : -1)).filter((i) => i >= 0);
    if (idx.length !== 2) return "";
    const d = Math.min(Math.abs(idx[0] - idx[1]), 6 - Math.abs(idx[0] - idx[1]));
    return NAME[d] + "位";
  };
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="rounded-lg border p-3 sm:p-4">
        <p className="mb-3 text-[15px]">
          共 <b className="text-carmine">{list.length}</b> 种结构（苯环上的位置异构）。
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
          {list.map((p, i) => {
            const a = peaks(p);
            return (
              <div key={i} className="rounded-md border bg-background p-1.5 text-center">
                <Ring p={p} />
                <div className="text-[13px] leading-snug">
                  {rel(p) && <span className="text-muted-foreground">{rel(p)} · </span>}
                  <b>{a.length}</b> 组峰
                  <br />
                  <span className="tabular-nums text-muted-foreground">{a.join(" : ")}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="grid content-start gap-3">
        {[0, 1, 2].map((i) => (
          <Seg key={i} label={`取代基 ${i + 1}`} value={slots[i]} onChange={(v) => set(i, v)} options={OPT.map((s) => ({ value: s, label: s ? SUB[s].label : "无" }))} />
        ))}
        <div className="rounded-lg bg-panel p-3 text-[15px] leading-relaxed">
          两个取代基：邻、间、对 3 种。
          <br />
          三个取代基：三个相同 3 种；两个相同 6 种；三个都不同 10 种。
        </div>
        <p className="text-sm text-muted-foreground">峰面积比 = 各类氢的个数比。分子越对称，峰越少。</p>
      </div>
    </div>
  );
}
