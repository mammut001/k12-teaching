"use client";

import Link from "next/link";

import type { Bank } from "./index";
import type { Mark } from "./practice";
import { autoScore, bankKey, EMPTY, examKey, historyKey, selfScore, type Attempt, type ExamState } from "./score";
import { useStoredMany } from "./store";
import { objPoints, type Paper } from "./types";

/** “我的进度” on the 高考 hub: bank progress and exam results kept in this browser. */
export function MyProgress({ banks, papers }: { banks: Bank[]; papers: Paper[] }) {
  const marks = useStoredMany<Record<string, Mark>>(
    banks.map((b) => bankKey(b.id)),
    {},
  );
  const exams = useStoredMany<ExamState>(
    papers.map((p) => examKey(p.id)),
    EMPTY,
  );
  const histories = useStoredMany<Attempt[]>(
    papers.map((p) => historyKey(p.id)),
    [],
  );

  const rows = [
    ...banks.map((b, i) => {
      const m = marks[i];
      const done = b.qs.filter((q) => m[q.id]).length;
      const ok = b.qs.filter((q) => m[q.id] === "ok").length;
      return {
        key: b.id,
        title: b.title,
        href: `/gaokao/tiku/${b.id}`,
        status: done ? `已做 ${done} / ${b.qs.length}，做对 ${ok}` : `${b.qs.length} 题，还没开始`,
        frac: done / b.qs.length,
        started: done > 0,
      };
    }),
    ...papers.map((p, i) => {
      const st = exams[i];
      const qs = p.sections.flatMap((s) => s.qs);
      const full = qs.reduce((s, q) => s + objPoints(q, p.scheme), 0);
      let status = `满分 ${full}，还没考`;
      let frac = 0;
      const past = histories[i];
      if (past.length) {
        const best = Math.max(...past.map((h) => h.got));
        status = `考过 ${past.length} 次，最好 ${Number.isInteger(best) ? best : best.toFixed(1)} / ${full} 分`;
        frac = best / full;
      }
      if (st.start !== null && st.end === null) status = "正在作答（计时中）";
      if (st.end !== null) {
        const got = qs.reduce((s, q) => s + (q.type === "解答" ? selfScore(q, st.ticks[q.id]) : autoScore(q, st.a[q.id], p)), 0);
        const g = Number.isInteger(got) ? got : +got.toFixed(1);
        status = `已交卷：${g} / ${full} 分`;
        frac = got / full;
      }
      return { key: p.id, title: p.title, href: `/gaokao/moni/${p.id}`, status, frac, started: past.length > 0 || st.start !== null };
    }),
  ];

  // 薄弱考点：题库作答记录 + 已交卷的模拟卷，按考点算得分率
  const BANK_OF: Record<string, string> = Object.fromEntries(banks.map((b) => [b.subject, b.id]));
  const stat = new Map<string, { subject: string; topic: string; got: number; full: number }>();
  const addStat = (subject: string, topic: string, got: number, full: number) => {
    const k = `${subject}|${topic}`;
    const v = stat.get(k) ?? { subject, topic, got: 0, full: 0 };
    v.got += got;
    v.full += full;
    stat.set(k, v);
  };
  banks.forEach((b, i) => {
    for (const q of b.qs) {
      const m = marks[i][q.id];
      if (m) addStat(b.subject, q.topic, m === "ok" ? 1 : m === "half" ? 0.5 : 0, 1);
    }
  });
  papers.forEach((p, i) => {
    const st = exams[i];
    if (st.end === null) return;
    for (const q of p.sections.flatMap((x) => x.qs)) {
      if (q.type === "解答" && !st.ticks[q.id]) continue;
      const full = objPoints(q, p.scheme);
      const got = q.type === "解答" ? selfScore(q, st.ticks[q.id]) : autoScore(q, st.a[q.id], p);
      addStat(p.subject, q.topic, got / full, 1);
    }
  });
  const weak = [...stat.values()]
    .filter((v) => v.full >= 2 && v.got / v.full < 0.7)
    .sort((a, b) => a.got / a.full - b.got / b.full)
    .slice(0, 8);

  return (
    <div>
      {weak.length > 0 && (
        <div className="mb-4 rounded-xl border border-carmine/50 p-4">
          <b>薄弱考点</b>
          <span className="ml-2 text-sm text-muted-foreground">按你在题库和模拟卷里的得分率，从低到高</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {weak.map((w) => (
              <Link
                key={w.subject + w.topic}
                href={BANK_OF[w.subject] ? `/gaokao/tiku/${BANK_OF[w.subject]}#topic=${encodeURIComponent(w.topic)}` : "/gaokao"}
                className="rounded-full border px-3 py-1.5 text-sm hover:bg-muted"
              >
                {w.subject} · {w.topic}
                <span className="ml-1.5 tabular-nums text-carmine">{Math.round((w.got / w.full) * 100)}%</span>
              </Link>
            ))}
          </div>
        </div>
      )}
      <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
        {rows.filter((r) => r.started).map((r) => (
          <Link key={r.key} href={r.href} className="-mx-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 rounded-md px-2 py-2 hover:bg-muted">
            <span className="min-w-0">
              <b className="font-semibold">{r.title}</b>
              <span className="block text-sm text-muted-foreground">{r.status}</span>
            </span>
            <span className="h-2 w-20 overflow-hidden rounded-full bg-muted" aria-hidden>
              <span className="block h-full rounded-full bg-prussian" style={{ width: `${Math.round(r.frac * 100)}%` }} />
            </span>
          </Link>
        ))}
      </div>
      {rows.some((r) => !r.started) && (
        <div className="mt-3 text-[15px]">
          <span className="text-muted-foreground">{rows.some((r) => r.started) ? "还没开始：" : "还没有记录。可以从这里开始："}</span>
          <span className="mt-1.5 flex flex-wrap gap-1.5">
            {rows
              .filter((r) => !r.started)
              .map((r) => (
                <Link key={r.key} href={r.href} className="rounded-full border px-3 py-1 text-sm hover:bg-muted">
                  {r.title}
                </Link>
              ))}
          </span>
        </div>
      )}
    </div>
  );
}
