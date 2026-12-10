"use client";

import Link from "next/link";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/* ───────────── labels: every problem says where it comes from ───────────── */

export type Kind = "真题" | "改编" | "原创";
const TAG: Record<Kind, string> = {
  真题: "border-carmine text-carmine",
  改编: "border-prussian text-prussian",
  原创: "border-ok text-ok",
};
export function Tag({ kind, className }: { kind: Kind; className?: string }) {
  return <span className={cn("inline-block shrink-0 rounded border px-1.5 py-px text-[12px] font-semibold leading-5", TAG[kind], className)}>{kind}</span>;
}

/** Real exam questions are cited, not reproduced: where they are and what they test. */
export type Source = { title: string; what: React.ReactNode; href?: string; site?: string };
export function Sources({ items, note }: { items: Source[]; note?: React.ReactNode }) {
  return (
    <div className="mt-5 grid gap-3">
      {items.map((s) => (
        <div key={s.title} className="flex items-start gap-3 rounded-lg border p-3.5">
          <Tag kind="真题" />
          <div className="min-w-0">
            <b className="block">{s.title}</b>
            <p className="mt-0.5 text-[15px] text-muted-foreground">{s.what}</p>
            {s.href && (
              <a href={s.href} target="_blank" rel="noreferrer" className="mt-1 inline-block break-all text-sm text-prussian underline">
                {s.site ?? "查看原卷与解析"} ↗
              </a>
            )}
          </div>
        </div>
      ))}
      <p className="text-sm text-muted-foreground">
        {note ?? "真题受著作权保护，这里只标出处、说明考点，不转载原文；原题请在原卷或链接页面查看。下面的“改编”“原创”题都是本站编写的。"}
      </p>
    </div>
  );
}

/* ───────────── the ladder from textbook to exam ───────────── */

export type Rung = { level: string; kind: Kind; lesson?: { href: string; title: string }; q: React.ReactNode; a: React.ReactNode; adds?: React.ReactNode };
export function Ladder({ rungs }: { rungs: Rung[] }) {
  const [open, setOpen] = React.useState<boolean[]>(() => rungs.map(() => false));
  return (
    <ol className="mt-6 grid gap-0">
      {rungs.map((r, i) => (
        <li key={i} className="relative grid grid-cols-[38px_minmax(0,1fr)] gap-3 pb-5 last:pb-0">
          {i < rungs.length - 1 && <span className="absolute top-9 bottom-0 left-[18px] w-px bg-border" aria-hidden />}
          <span className={cn("grid size-9 place-items-center rounded-full border-2 text-sm font-bold", i === rungs.length - 1 ? "border-carmine bg-carmine text-white" : "border-prussian text-prussian")}>{i + 1}</span>
          <div className="rounded-lg border p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <b>{r.level}</b>
              <Tag kind={r.kind} />
              {r.lesson && (
                <Link href={r.lesson.href} className="text-sm text-prussian underline">
                  对应课：{r.lesson.title}
                </Link>
              )}
            </div>
            {r.adds && <p className="mt-1 text-sm text-carmine">比上一级多了：{r.adds}</p>}
            <div className="mt-2 text-[16px] leading-relaxed">{r.q}</div>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => setOpen((o) => o.map((x, j) => (j === i ? !x : x)))}>
              {open[i] ? "收起答案" : "看答案"}
            </Button>
            {open[i] && <div className="mt-2 rounded-md bg-panel p-3 text-[15px] leading-relaxed">{r.a}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ───────────── an exam-style problem and its scoring steps ───────────── */

export function ExamProblem({ kind, from, score, stem, parts }: { kind: Kind; from: React.ReactNode; score: number; stem: React.ReactNode; parts: { text: React.ReactNode; score?: number }[] }) {
  return (
    <div className="mt-5 rounded-lg border-2 border-foreground/70 bg-background p-4 font-serif text-[17px] leading-[1.9] sm:p-5">
      <div className="mb-2 flex flex-wrap items-center gap-2 font-sans text-sm">
        <Tag kind={kind} />
        <span className="text-muted-foreground">{from}</span>
        <span className="ml-auto text-muted-foreground">本题满分 {score} 分</span>
      </div>
      <div>{stem}</div>
      <ol className="mt-1 grid gap-1">
        {parts.map((p, i) => (
          <li key={i}>
            （{i + 1}）{p.text}
            {p.score !== undefined && <span className="font-sans text-sm text-muted-foreground">（{p.score} 分）</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The model solution as the marker sees it: one scoring point at a time. */
export type ScoreStep = { part: number; text: React.ReactNode; pts: number; why?: React.ReactNode };
export function ScoreSteps({ steps }: { steps: ScoreStep[] }) {
  const [n, setN] = React.useState(0);
  const total = steps.reduce((s, x) => s + x.pts, 0);
  const got = steps.slice(0, n).reduce((s, x) => s + x.pts, 0);
  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="fire" onClick={() => setN((k) => Math.min(steps.length, k + 1))} disabled={n >= steps.length}>
          {n === 0 ? "先自己做，再看第一步" : n >= steps.length ? "已全部显示" : "下一步"}
        </Button>
        <Button variant="outline" onClick={() => setN(steps.length)}>
          全部显示
        </Button>
        {n > 0 && (
          <Button variant="ghost" onClick={() => setN(0)}>
            收起
          </Button>
        )}
        <span className="ml-auto text-sm tabular-nums text-muted-foreground">
          已显示得分点 {got} / {total} 分
        </span>
      </div>
      <ol className="mt-4 grid gap-2.5">
        {steps.slice(0, n).map((s, i) => (
          <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 rounded-lg border p-3">
            <span className="rounded bg-panel px-1.5 text-sm text-muted-foreground">（{s.part}）</span>
            <div className="text-[16px] leading-relaxed">
              {s.text}
              {s.why && <p className="mt-1 text-sm text-muted-foreground">{s.why}</p>}
            </div>
            <b className="text-sm text-carmine tabular-nums">+{s.pts}</b>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Pitfalls({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
      {items.map((t, i) => (
        <li key={i} className="flex gap-2.5 rounded-lg border p-3 text-[15px] leading-relaxed">
          <span className="mt-0.5 font-bold text-carmine">✗</span>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

/* ───────────── after a topic page: where to practise next ───────────── */

export function KeepPracticing({ bank, topic }: { bank: "math" | "chem" | "physics" | "bio" | "geo"; topic: string }) {
  const links = [
    { href: `/gaokao/tiku/${bank}#topic=${encodeURIComponent(topic)}`, t: `题库里的“${topic}”题`, d: "原创题，当场判分，每题有讲解。" },
    { href: "/gaokao/zhenti", t: "真题拆解与仿题", d: "近年真题考了什么，以及照着同一题型写的仿题。" },
    { href: "/gaokao/zujuan", t: "随机组卷", d: "只选这个考点，组一套限时小测。" },
    { href: "/gaokao#moni", t: "整卷模拟", d: "放进整张试卷里，看看限时下还能不能做对。" },
  ];
  return (
    <section className="border-t px-[max(5vw,16px)] py-[clamp(28px,4vw,56px)]">
      <div className="mx-auto max-w-[1240px]">
        <h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">接着练</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="group rounded-xl border p-4 hover:bg-muted">
              <b className="text-prussian group-hover:underline">{l.t} →</b>
              <p className="mt-1 text-[15px] text-muted-foreground">{l.d}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
