"use client";

import Link from "next/link";
import * as React from "react";

import { Button } from "@/components/ui/button";

import { buildCustom, CUSTOM_KEY, type CustomSel } from "./custom";
import type { Bank } from "./index";
import { PracticeCard, type Mark } from "./practice";
import { autoScore, bankKey, EMPTY, examKey, REVIEW_KEY, selfScore, type ExamState } from "./score";
import { updateStored, useStored, useStoredMany } from "./store";
import { Tex } from "./tex";
import { objPoints, type Paper, type Question } from "./types";
import { Explain, LETTERS, Stem } from "./ui";

type Item = { q: Question; from: string; href: string; mark?: Mark; bankId?: string; lost?: string };

/** 错题本：题库里做错、做了一半的题，加上模拟卷里失分的题，集中重做。 */
export function MistakeBook({ banks, papers: fixed }: { banks: Bank[]; papers: Paper[] }) {
  const [sel] = useStored<CustomSel>(CUSTOM_KEY, null);
  const custom = buildCustom(banks, sel);
  const papers = custom ? [...fixed, custom] : fixed;
  const bankMarks = useStoredMany<Record<string, Mark>>(
    banks.map((b) => bankKey(b.id)),
    {},
  );
  const exams = useStoredMany<ExamState>(
    papers.map((p) => examKey(p.id)),
    EMPTY,
  );
  const [review, setReview] = useStored<Record<string, Mark>>(REVIEW_KEY, {});
  const [subject, setSubject] = React.useState<string>("全部");
  const [showFixed, setShowFixed] = React.useState(false);
  // questions redone on this visit stay on screen, so the 讲解 does not vanish on a right answer
  const [touched, setTouched] = React.useState<string[]>([]);
  const keep = (id: string) => showFixed || touched.includes(id);

  const items: Item[] = [];
  banks.forEach((b, i) => {
    const marks = bankMarks[i];
    for (const q of b.qs) {
      const m = marks[q.id];
      if (m === "bad" || m === "half" || (keep(q.id) && m === "ok" && review[q.id] === "bad")) {
        items.push({ q, from: b.title, href: `/gaokao/tiku/${b.id}#${q.id}`, mark: m, bankId: b.id });
      }
    }
  });
  papers.forEach((p, i) => {
    const st = exams[i];
    for (const q of p.sections.flatMap((s) => s.qs)) {
      const full = objPoints(q, p.scheme);
      let lost: string | undefined;
      // 解答题只有自评过（勾过得分点）才知道丢了多少分
      if (st.end !== null && (q.type !== "解答" || st.ticks[q.id])) {
        const got = q.type === "解答" ? selfScore(q, st.ticks[q.id]) : autoScore(q, st.a[q.id], p);
        if (got < full) lost = `得 ${Number.isInteger(got) ? got : got.toFixed(1)} / ${full} 分`;
      }
      const m = review[q.id];
      if (m === "ok" ? !keep(q.id) : !lost && m === undefined) continue;
      items.push({ q, from: p.title, href: `/gaokao/moni/${p.id}`, mark: m ?? "bad", lost });
    }
  });

  const subjects = ["全部", ...Array.from(new Set(items.map((x) => x.q.subject)))];
  const shown = items.filter((x) => subject === "全部" || x.q.subject === subject);
  const pending = items.filter((x) => x.mark !== "ok").length;

  const mark = (it: Item, m: Mark | null) => {
    setTouched((t) => (t.includes(it.q.id) ? t : [...t, it.q.id]));
    if (it.bankId) {
      // a bank question: write the result back to that bank's record
      updateStored<Record<string, Mark>>(bankKey(it.bankId), {}, (cur) => {
        const next = { ...cur };
        if (m) next[it.q.id] = m;
        else delete next[it.q.id];
        return next;
      });
    }
    setReview((r) => {
      const next = { ...r };
      if (it.bankId) next[it.q.id] = "bad"; // remember it was once wrong, for “显示已订正”
      else if (m) next[it.q.id] = m;
      else delete next[it.q.id];
      return next;
    });
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b pb-3 print:hidden">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="学科">
          {subjects.map((s) => (
            <Button key={s} variant="pill" size="sm" className="h-9 px-3" aria-pressed={subject === s} onClick={() => setSubject(s)}>
              {s}
            </Button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={showFixed} onChange={(e) => setShowFixed(e.target.checked)} className="size-4" />
          显示已订正的题
        </label>
        <span className="ml-auto text-sm text-muted-foreground tabular-nums">待订正 {pending} 题</span>
        {shown.length > 0 && (
          <Button variant="outline" size="sm" className="h-9" onClick={() => window.print()}>
            打印错题（附答案）
          </Button>
        )}
      </div>

      {items.length === 0 && (
        <div className="mt-6 rounded-xl border p-6 text-center print:hidden">
          <p className="text-lg font-semibold">还没有错题</p>
          <p className="mt-1 text-[15px] text-muted-foreground">在题库里做错、只做对一部分的题，和模拟卷里失分的题，会自动收进这里。</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button asChild variant="fire">
              <Link href="/gaokao#tiku">去题库</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/gaokao#moni">去考一场</Link>
            </Button>
          </div>
        </div>
      )}

      {/* printed copy: every question with its answer and solution, no buttons */}
      <div className="hidden print:block">
        <p className="mb-2 text-sm">错题本 · 共 {shown.length} 题 · 打印于 K12 互动讲义</p>
        {shown.map((it, i) => (
          <section key={it.q.id} className="break-inside-avoid border-t border-black/30 py-3 text-[11pt]">
            <p className="text-[10pt]">
              <b>{i + 1}.</b> {it.q.type} · {it.q.topic} · 来自{it.from}
            </p>
            <Stem q={it.q} />
            {it.q.options && (
              <ol className="mt-1.5 grid grid-cols-2 gap-x-6 gap-y-1">
                {it.q.options.map((o, j) => (
                  <li key={j}>
                    {LETTERS[j]}. <Tex>{o}</Tex>
                  </li>
                ))}
              </ol>
            )}
            {it.q.parts && (
              <ol className="mt-1.5 grid gap-1">
                {it.q.parts.map((p, j) => (
                  <li key={j}>
                    <Tex>{p.q}</Tex>（{p.pts} 分）
                  </li>
                ))}
              </ol>
            )}
            <Explain q={it.q} />
          </section>
        ))}
      </div>

      <div className="mt-5 grid gap-4 print:hidden">
        {shown.map((it, i) => (
          <div key={it.q.id}>
            <p className="mb-1.5 flex flex-wrap gap-x-3 text-sm text-muted-foreground">
              <Link href={it.href} className="text-prussian underline">
                来自：{it.from}
              </Link>
              {it.lost && <span>模拟卷中{it.lost}</span>}
            </p>
            <PracticeCard q={it.q} no={i + 1} mark={it.mark} onMark={(m) => mark(it, m)} />
          </div>
        ))}
      </div>
      {items.length > 0 && (
        <p className="mt-6 text-sm text-muted-foreground print:hidden">
          重做时答对（解答题选“基本都拿到了”）就算订正完成，会从列表里移走；勾选“显示已订正的题”可以再看。模拟卷的解答题要先在成绩报告里勾选得分点，失分的才会出现在这里。记录只存在这台设备的浏览器里。
        </p>
      )}
    </div>
  );
}
