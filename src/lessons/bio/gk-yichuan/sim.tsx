"use client";

import * as React from "react";

import { Seg } from "@/components/lesson/controls";

type Pat = { r: number[]; name: string; why: string; geno: string[] };
/** Candidate ratios, written in descending order. */
const PATS: Pat[] = [
  { r: [3, 1], name: "3 : 1", why: "一对等位基因，杂合子自交（Aa × Aa），显性 : 隐性。", geno: ["A_", "aa"] },
  { r: [1, 1], name: "1 : 1", why: "一对等位基因的测交（Aa × aa）。", geno: ["Aa", "aa"] },
  { r: [2, 1], name: "2 : 1", why: "杂合子自交本应 3 : 1，显性纯合子（AA）致死，剩下 Aa : aa = 2 : 1。", geno: ["Aa", "aa"] },
  { r: [2, 1, 1], name: "1 : 2 : 1", why: "一对等位基因，不完全显性：AA、Aa、aa 表现各不相同。", geno: ["Aa", "AA", "aa"] },
  { r: [9, 3, 3, 1], name: "9 : 3 : 3 : 1", why: "两对等位基因位于两对同源染色体上，双杂合子自交，遵循自由组合定律。", geno: ["A_B_", "A_bb", "aaB_", "aabb"] },
  { r: [1, 1, 1, 1], name: "1 : 1 : 1 : 1", why: "双杂合子测交（AaBb × aabb），两对基因自由组合。", geno: ["AaBb", "Aabb", "aaBb", "aabb"] },
  { r: [9, 7], name: "9 : 7", why: "9 : 3 : 3 : 1 的变式：两种显性基因同时存在（A_B_）才表现一种性状，其余三类表现相同。", geno: ["A_B_", "A_bb + aaB_ + aabb"] },
  { r: [9, 6, 1], name: "9 : 6 : 1", why: "9 : 3 : 3 : 1 的变式：只有一种显性基因的两类（A_bb、aaB_）表现相同。", geno: ["A_B_", "A_bb + aaB_", "aabb"] },
  { r: [15, 1], name: "15 : 1", why: "只要有一个显性基因就表现显性性状，只有 aabb 表现隐性。", geno: ["A_B_ + A_bb + aaB_", "aabb"] },
  { r: [12, 3, 1], name: "12 : 3 : 1", why: "一对显性基因（A）存在时掩盖另一对的表现（显性上位）。", geno: ["A_B_ + A_bb", "aaB_", "aabb"] },
  { r: [9, 4, 3], name: "9 : 3 : 4", why: "aa 存在时 B/b 的作用无法表现（隐性上位）。", geno: ["A_B_", "aaB_ + aabb", "A_bb"] },
  { r: [13, 3], name: "13 : 3", why: "一个显性基因（B）抑制另一个显性基因（A）的表现：只有 A_bb 表现出 A 控制的性状。", geno: ["A_B_ + aaB_ + aabb", "A_bb"] },
];

export type Preset = { name: string; traits: string[]; counts: number[]; sex?: { f: number[]; m: number[] } };
export const PRESETS: Preset[] = [
  { name: "豌豆 F₂（孟德尔的数据）", traits: ["黄色圆粒", "黄色皱粒", "绿色圆粒", "绿色皱粒"], counts: [315, 101, 108, 32] },
  { name: "香豌豆花色", traits: ["紫花", "白花"], counts: [271, 209] },
  { name: "南瓜果形", traits: ["扁盘形", "圆形", "长形"], counts: [292, 193, 32] },
  { name: "荠菜果形", traits: ["三角形", "卵圆形"], counts: [301, 21] },
  { name: "某植物株高", traits: ["矮秆", "高秆"], counts: [261, 59] },
  { name: "小鼠毛色", traits: ["黄色", "灰色"], counts: [236, 120] },
  { name: "果蝇眼色 F₂", traits: ["红眼", "白眼"], counts: [302, 98], sex: { f: [204, 0], m: [98, 98] } },
];

export function analyse(counts: number[]) {
  const n = counts.length;
  const order = counts.map((c, i) => [c, i] as const).sort((a, b) => b[0] - a[0]);
  const tot = counts.reduce((a, b) => a + b, 0) || 1;
  const obs = order.map(([c]) => c / tot);
  let best: Pat | null = null;
  let bestErr = Infinity;
  for (const p of PATS) {
    if (p.r.length !== n) continue;
    const s = p.r.reduce((a, b) => a + b, 0);
    const err = p.r.reduce((e, v, i) => e + (v / s - obs[i]) ** 2 / (v / s), 0);
    if (err < bestErr) {
      bestErr = err;
      best = p;
    }
  }
  const min = Math.min(...counts.filter((c) => c > 0));
  return { best, err: bestErr, order, tot, approx: counts.map((c) => c / min) };
}

export function GkYichuanSim() {
  const [pi, setPi] = React.useState(0);
  const [counts, setCounts] = React.useState<number[]>(PRESETS[0].counts);
  const p = PRESETS[pi];
  const a = analyse(counts);
  const ok = a.best && a.err < 0.05;
  const s = a.best ? a.best.r.reduce((x, y) => x + y, 0) : 1;
  const max = Math.max(...counts, 1);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="grid min-w-0 content-start gap-4 rounded-lg border p-4">
        <div className="text-[13px] text-muted-foreground">子代各表现型的个体数（可以直接改数字）</div>
        {p.traits.map((t, i) => {
          const rank = a.order.findIndex(([, k]) => k === i);
          const exp = a.best ? (a.best.r[rank] / s) * a.tot : 0;
          return (
            <div key={t} className="grid grid-cols-[6.5em_5.5em_minmax(0,1fr)] items-center gap-2">
              <span className="text-[15px] font-semibold">{t}</span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                aria-label={`${t}的个体数`}
                className="h-9 w-full rounded-md border bg-background px-2 text-[15px]"
                value={counts[i]}
                onChange={(e) => setCounts(counts.map((c, k) => (k === i ? Math.max(0, Math.round(Number(e.target.value) || 0)) : c)))}
              />
              <div className="relative h-6 rounded bg-muted">
                <div className="absolute inset-y-0 left-0 rounded bg-prussian/70" style={{ width: `${(counts[i] / max) * 100}%` }} />
                {a.best ? <div className="absolute inset-y-0 w-0.5 bg-carmine" style={{ left: `${Math.min(100, (exp / max) * 100)}%` }} title="按推断比例的理论值" /> : null}
              </div>
            </div>
          );
        })}
        <p className="text-[13px] text-muted-foreground">蓝条是实际个体数，红线是按推断比例算出的理论值。以最少的一类为 1：{a.approx.map((v) => v.toFixed(1)).join(" : ")}</p>
        {p.sex ? (
          <div className="overflow-x-auto">
            <table className="border-collapse text-[14px]">
              <thead>
                <tr>
                  <th className="border px-2 py-1 font-normal" />
                  {p.traits.map((t) => (
                    <th key={t} className="border px-2 py-1 font-normal">
                      {t}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(["f", "m"] as const).map((k) => (
                  <tr key={k}>
                    <th className="border px-2 py-1 text-left font-normal">{k === "f" ? "雌性" : "雄性"}</th>
                    {p.sex![k].map((c, i) => (
                      <td key={i} className="border px-2 py-1 text-center">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
      <div className="grid content-start gap-4">
        <Seg label="一组杂交结果" value={pi} options={PRESETS.map((q, i) => ({ value: i, label: q.name }))} onChange={(i) => (setPi(i), setCounts(PRESETS[i].counts))} />
        <div className="rounded-lg bg-panel p-4 text-[15px]" aria-live="polite">
          {ok && a.best ? (
            <>
              <div className="text-[13px] text-muted-foreground">最接近的比例</div>
              <div className="text-2xl font-bold">{a.best.name}</div>
              <p className="mt-2">{a.best.why}</p>
              <p className="mt-2 text-[14px] text-muted-foreground">
                按个体数从多到少：{a.order.map(([, k], r) => `${p.traits[k]} = ${a.best!.geno[r]}`).join("；")}
              </p>
              {p.sex ? <p className="mt-2 font-semibold text-carmine">雌雄表现不同：雌性全是红眼，雄性红眼 : 白眼 = 1 : 1，说明控制眼色的基因位于 X 染色体上（白眼为隐性）。</p> : null}
            </>
          ) : (
            <>没有找到合适的比例。检查数据，或者考虑：基因连锁、致死、表型分类是否合并。</>
          )}
        </div>
      </div>
    </div>
  );
}
