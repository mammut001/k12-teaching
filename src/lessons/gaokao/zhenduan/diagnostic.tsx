"use client";

import Link from "next/link";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { MockExam } from "../bank/exam";
import { autoScore, EMPTY, examKey, type ExamState } from "../bank/score";
import { updateStored, useStored } from "../bank/store";
import type { Paper } from "../bank/types";
import { adviceLevel, blockScores, DIAG_RESULT_KEY, isWeak, rankBlocks, type Advice, type DiagResult } from "./rank";

const fmt = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(1));

/** The 摸底: the usual timed exam, and after hand-in a report by 板块 above the per-question report. */
export function Diagnostic({ paper, advice }: { paper: Paper; advice: Advice[] }) {
  const [st] = useStored<ExamState>(examKey(paper.id), EMPTY);
  const blocks = React.useMemo(() => advice.map((a) => ({ id: a.block, name: a.name })), [advice]);
  const scores = React.useMemo(
    () => (st.end === null ? null : blockScores(paper, blocks, (q) => autoScore(q, st.a[q.id], paper))),
    [st, paper, blocks],
  );

  // Keep a summary of every finished 摸底 (the exam state itself is cleared on a retake).
  React.useEffect(() => {
    if (!scores || st.end === null) return;
    const at = st.end;
    updateStored<DiagResult[]>(DIAG_RESULT_KEY, [], (prev) => (prev.some((r) => r.at === at) ? prev : [...prev, { at, blocks: scores }].slice(-10)));
  }, [scores, st.end]);

  return (
    <div>
      {scores && <BlockReport scores={scores} advice={advice} />}
      <div className={cn(scores && "mt-10")}>
        {scores && <h3 className="mb-4 text-xl font-bold">总分和逐题讲解</h3>}
        <MockExam paper={paper} pages={false} />
      </div>
    </div>
  );
}

function BlockReport({ scores, advice }: { scores: ReturnType<typeof blockScores>; advice: Advice[] }) {
  const ranked = rankBlocks(scores);
  const weak = ranked.filter(isWeak);
  return (
    <div className="rounded-xl border p-5 sm:p-6">
      <h2 className="text-2xl font-bold">按板块看得分</h2>
      <p className="mt-1 text-[15px] text-muted-foreground">从得分率最低的板块排起。丢了分的板块下面列出该回去看的课、筛好的题库和建议先做的 3 道题。</p>
      <div className="mt-4 grid gap-2">
        {ranked.map((s) => {
          const r = s.got / s.full;
          return (
            <div key={s.id} className="grid grid-cols-[8em_minmax(0,1fr)_3.5em] items-center gap-3 text-[15px] sm:grid-cols-[10em_minmax(0,1fr)_4em]">
              <span className="truncate">{s.name}</span>
              <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                <div className={cn("h-full rounded-full", r >= 0.8 ? "bg-ok" : r >= 0.5 ? "bg-prussian" : "bg-carmine")} style={{ width: `${r * 100}%` }} />
              </div>
              <span className="text-right tabular-nums">
                {fmt(s.got)}/{s.full}
              </span>
            </div>
          );
        })}
      </div>

      {weak.length === 0 ? (
        <p className="mt-5 text-[15px]">
          七个部分都拿满了。下一步直接练整卷：
          <Link href="/gaokao/moni/math-1" className="ml-1 text-prussian underline">
            数学模拟卷
          </Link>
          ，或者看看
          <Link href="/gaokao/luxian" className="ml-1 text-prussian underline">
            到高考的复习路线
          </Link>
          。
        </p>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {weak.map((s, i) => {
            const a = advice.find((x) => x.block === s.id);
            if (!a) return null;
            const set = a[adviceLevel(s)];
            return (
              <section key={s.id} className="rounded-lg border p-4">
                <h3 className="text-lg font-bold">
                  <span className="mr-2 text-carmine tabular-nums">{i + 1}</span>
                  {s.name}
                  <span className="ml-2 text-sm font-normal text-muted-foreground tabular-nums">
                    得分 {fmt(s.got)}/{s.full}
                  </span>
                </h3>
                <dl className="mt-2 grid gap-1.5 text-[15px]">
                  <div>
                    <dt className="inline text-muted-foreground">回去看课：</dt>
                    <dd className="inline">
                      {a.lessons.map((l, k) => (
                        <React.Fragment key={l.href}>
                          {k > 0 && "、"}
                          <Link href={l.href} className="text-prussian underline">
                            {l.title}
                          </Link>
                        </React.Fragment>
                      ))}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline text-muted-foreground">题库里练：</dt>
                    <dd className="inline">
                      <Link href={set.drill.href} className="text-carmine underline">
                        {set.drill.label}（{set.drill.count} 题）
                      </Link>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">建议先做：</dt>
                    <dd>
                      <ol className="mt-0.5 grid list-decimal gap-0.5 pl-5">
                        {set.suggest.map((q) => (
                          <li key={q.id}>
                            <Link href={q.href} className="text-prussian underline">
                              {q.label}
                            </Link>
                          </li>
                        ))}
                      </ol>
                    </dd>
                  </div>
                </dl>
              </section>
            );
          })}
        </div>
      )}
      <div className="mt-5 flex flex-wrap gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href="/gaokao/luxian">按复习路线安排到高考</Link>
        </Button>
        <Button asChild variant="ghost" size="sm">
          <Link href="/gaokao/cuoti">去错题本</Link>
        </Button>
      </div>
    </div>
  );
}
