"use client";

import Link from "next/link";

import type { Bank } from "./index";
import type { Mark } from "./practice";
import { autoScore, bankKey, EMPTY, examKey, selfScore, type ExamState } from "./score";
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
      };
    }),
    ...papers.map((p, i) => {
      const st = exams[i];
      const qs = p.sections.flatMap((s) => s.qs);
      const full = qs.reduce((s, q) => s + objPoints(q, p.scheme), 0);
      let status = `满分 ${full}，还没考`;
      let frac = 0;
      if (st.start !== null && st.end === null) status = "正在作答（计时中）";
      if (st.end !== null) {
        const got = qs.reduce((s, q) => s + (q.type === "解答" ? selfScore(q, st.ticks[q.id]) : autoScore(q, st.a[q.id], p)), 0);
        const g = Number.isInteger(got) ? got : +got.toFixed(1);
        status = `已交卷：${g} / ${full} 分`;
        frac = got / full;
      }
      return { key: p.id, title: p.title, href: `/gaokao/moni/${p.id}`, status, frac };
    }),
  ];

  return (
    <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
      {rows.map((r) => (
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
  );
}
