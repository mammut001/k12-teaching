"use client";

import Link from "next/link";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { Tex } from "./tex";
import { LEVEL, objPoints, type Paper, type Question } from "./types";
import { Explain, Meta, Options, RefLine, Stem } from "./ui";

/** What a question imitates, without the repeated "原创 · 某卷第 n 题 ·" prefix. */
const basis = (q: Question) =>
  q.ref
    .replace(/^(原创|改编)\s*·\s*/, "")
    .replace(/^[^·]*模拟卷[^·]*第\s*\d+\s*题\s*·\s*/, "")
    .replace(/^题型(参照)?[:：]?\s*/, "");

/** Lines the explanations flag as pitfalls (same rule as the 易错点清单 page). */
const PITFALL = /易错|陷阱|坑|最常|容易错|丢分|混淆/;
const clip = (e: string) => (e.includes("易错：") ? e.slice(e.indexOf("易错：") + 3) : e);

const LEVEL_BAR: Record<1 | 2 | 3, string> = { 1: "bg-ok", 2: "bg-prussian", 3: "bg-carmine" };

function subscribeHash(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
const readHash = () => window.location.hash.slice(1);

/** 整卷讲评: the paper's blueprint (双向细目表), its difficulty and topic spread, then every question
 *  with its answer and worked solution. Solutions start folded so the page can also be used to self-test. */
export function PaperReview({ paper, zhenti = [] }: { paper: Paper; zhenti?: { label: string; href: string }[] }) {
  const all = paper.sections.flatMap((s) => s.qs);
  const no = (q: Question) => all.indexOf(q) + 1;
  const pts = (q: Question) => objPoints(q, paper.scheme);
  const full = all.reduce((s, q) => s + pts(q), 0);
  const [open, setOpen] = React.useState<Record<string, boolean>>({});
  // arriving from a link like “…/jiangping#r-mp5-16” opens that question's solution
  const hash = React.useSyncExternalStore(subscribeHash, readHash, () => "");
  const isOpenQ = (q: Question) => open[q.id] ?? hash === `r-${q.id}`;
  const allOpen = all.every((q) => isOpenQ(q));

  const byLevel = ([1, 2, 3] as const).map((l) => ({ l, n: all.filter((q) => q.level === l).length, p: all.filter((q) => q.level === l).reduce((s, q) => s + pts(q), 0) }));
  const byType = (["单选", "多选", "填空", "解答"] as const)
    .map((t) => ({ t, n: all.filter((q) => q.type === t).length, p: all.filter((q) => q.type === t).reduce((s, q) => s + pts(q), 0) }))
    .filter((x) => x.n);
  const topics = new Map<string, { p: number; nos: number[] }>();
  for (const q of all) {
    const t = topics.get(q.topic) ?? { p: 0, nos: [] };
    t.p += pts(q);
    t.nos.push(no(q));
    topics.set(q.topic, t);
  }
  const topicRows = [...topics.entries()].sort((a, b) => b[1].p - a[1].p);
  const pitfalls = all.flatMap((q) => q.explain.filter((e) => PITFALL.test(e)).map((e) => ({ q, text: clip(e) })));

  return (
    <div>
      <h2 className="text-2xl font-bold">命题细目表</h2>
      <p className="mt-1 text-[15px] text-muted-foreground">每道题考什么、难度几何、仿照的是哪一类真题位置。点题号跳到讲评。</p>
      {zhenti.length > 0 && (
        <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[15px]">
          <span className="text-muted-foreground">对照的真题拆解：</span>
          {zhenti.map((z) => (
            <Link key={z.href} href={z.href} className="text-prussian underline">
              {z.label}
            </Link>
          ))}
        </p>
      )}

      <div className="mt-4 grid items-start gap-5 lg:grid-cols-2">
        <div className="rounded-xl border p-4">
          <p className="font-semibold">难度分布（按分值）</p>
          <div className="mt-3 flex h-4 overflow-hidden rounded-full bg-muted">
            {byLevel.map(({ l, p }) => (p ? <div key={l} className={LEVEL_BAR[l]} style={{ width: `${(p / full) * 100}%` }} /> : null))}
          </div>
          <ul className="mt-2.5 grid gap-1 text-[15px]">
            {byLevel.map(({ l, n, p }) => (
              <li key={l} className="flex items-center gap-2 tabular-nums">
                <span className={cn("size-2.5 rounded-full", LEVEL_BAR[l])} />
                <span className="w-10">{LEVEL[l]}</span>
                <span className="text-muted-foreground">
                  {n} 题 · {p} 分（{Math.round((p / full) * 100)}%）
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-5 font-semibold">题型分布</p>
          <ul className="mt-2 grid gap-1 text-[15px] tabular-nums">
            {byType.map(({ t, n, p }) => (
              <li key={t} className="flex gap-2">
                <span className="w-10">{t}</span>
                <span className="text-muted-foreground">
                  {n} 题 · {p} 分
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[15px] text-muted-foreground">
            “基础”是课本例题水平，一步到位；“中档”需要两三步转化或综合两个知识点；“较难”是压轴位置，需要分类讨论、构造或在陌生情境中建模。
          </p>
        </div>
        <div className="rounded-xl border p-4">
          <p className="font-semibold">考点分布（按分值）</p>
          <ul className="mt-2.5 grid gap-1.5 text-[15px]">
            {topicRows.map(([t, r]) => (
              <li key={t} className="grid grid-cols-[7em_minmax(0,1fr)_3em] items-center gap-x-2.5 sm:grid-cols-[8.5em_minmax(0,1fr)_3em]">
                <span className="truncate">{t}</span>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-prussian/70" style={{ width: `${(r.p / topicRows[0][1].p) * 100}%` }} />
                </div>
                <span className="text-right tabular-nums">{r.p} 分</span>
                <span className="col-start-2 col-end-4 -mt-0.5 text-[13px] text-muted-foreground tabular-nums">
                  第 {r.nos.map((n) => (
                    <React.Fragment key={n}>
                      {n !== r.nos[0] && "、"}
                      <a href={`#r-${all[n - 1].id}`} className="hover:underline">
                        {n}
                      </a>
                    </React.Fragment>
                  ))}{" "}
                  题
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[640px] text-left text-[14px]">
          <thead className="bg-muted/60 text-[13px] text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">题号</th>
              <th className="px-2 py-2 font-medium">题型</th>
              <th className="px-2 py-2 font-medium">考点</th>
              <th className="px-2 py-2 font-medium">难度</th>
              <th className="px-2 py-2 text-right font-medium">分值</th>
              <th className="px-3 py-2 font-medium">命题依据</th>
            </tr>
          </thead>
          <tbody>
            {all.map((q) => (
              <tr key={q.id} className="border-t align-top">
                <td className="px-3 py-1.5 tabular-nums">
                  <a href={`#r-${q.id}`} className="text-prussian underline">
                    {no(q)}
                  </a>
                </td>
                <td className="px-2 py-1.5 whitespace-nowrap">{q.type}</td>
                <td className="px-2 py-1.5 whitespace-nowrap">{q.topic}</td>
                <td className="px-2 py-1.5 whitespace-nowrap">{LEVEL[q.level]}</td>
                <td className="px-2 py-1.5 text-right tabular-nums">{pts(q)}</td>
                <td className="px-3 py-1.5 text-muted-foreground">{basis(q)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pitfalls.length > 0 && (
        <div className="mt-8 rounded-xl border border-carmine/40 p-4 sm:p-5">
          <h2 className="text-xl font-bold">本卷易错点</h2>
          <p className="mt-1 text-[15px] text-muted-foreground">从各题讲解里挑出来的易错提醒，考前对照着过一遍；点题号看整道题。</p>
          <ul className="mt-3 grid gap-2 text-[15px]">
            {pitfalls.map((it, i) => (
              <li key={i} className="flex gap-2">
                <a href={`#r-${it.q.id}`} className="shrink-0 font-semibold text-carmine tabular-nums underline">
                  第 {no(it.q)} 题
                </a>
                <span className="min-w-0">
                  <Tex>{it.text}</Tex>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-bold">逐题讲评</h2>
        <Button variant="outline" size="sm" className="h-9 print:hidden" onClick={() => setOpen(Object.fromEntries(all.map((q) => [q.id, !allOpen])))}>
          {allOpen ? "全部收起" : "全部展开"}
        </Button>
        <Button variant="ghost" size="sm" className="h-9 print:hidden" onClick={() => window.print()}>
          打印讲评（含全部讲解）
        </Button>
      </div>
      <p className="mt-1 text-[15px] text-muted-foreground print:hidden">讲解默认收起：可以先自己做，再展开对答案。</p>

      {paper.sections.map((s) => (
        <section key={s.title} className="mt-6">
          <h3 className="text-xl font-bold">{s.title}</h3>
          <div className="mt-3 grid gap-4">
            {s.qs.map((q) => {
              const isOpen = isOpenQ(q);
              return (
                <article key={q.id} id={`r-${q.id}`} className="scroll-mt-20 rounded-xl border p-4 sm:p-5">
                  <Meta q={q} no={`${no(q)}.`} pts={pts(q)} />
                  <RefLine q={q} />
                  <Stem q={q} />
                  {(q.type === "单选" || q.type === "多选") && <Options q={q} chosen={[]} onToggle={() => {}} reveal={isOpen} disabled />}
                  {q.type === "解答" && !isOpen && (
                    <ol className="mt-3 grid gap-1.5 text-[16px] print:hidden">
                      {q.parts?.map((p, i) => (
                        <li key={i}>
                          <Tex>{p.q}</Tex>
                          <span className="ml-1 text-sm text-muted-foreground">（{p.pts} 分）</span>
                        </li>
                      ))}
                    </ol>
                  )}
                  <Button variant="outline" size="sm" className="mt-3 print:hidden" onClick={() => setOpen((o) => ({ ...o, [q.id]: !isOpen }))}>
                    {isOpen ? "收起讲解" : "看答案和讲解"}
                  </Button>
                  {isOpen ? (
                    <Explain q={q} />
                  ) : (
                    // printed handouts always carry the full solution
                    <div className="hidden print:block">
                      <Explain q={q} />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
