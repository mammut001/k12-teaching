"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { MockExam } from "./exam";
import type { Bank } from "./index";
import { examKey } from "./score";
import { removeStored, useStored } from "./store";
import type { Paper, QType, Question } from "./types";

export type CustomSel = { bank: string; ids: string[]; minutes: number } | null;
export const CUSTOM_KEY = "gk-custom";
export const CUSTOM_ID = "custom";

const PER: Record<QType, number> = { 单选: 2.5, 多选: 4, 填空: 4, 解答: 14 };
const SCHEME = { 数学: { single: 5, multi: 6, blank: 5 }, 化学: { single: 3, multi: 6, blank: 3 }, 物理: { single: 4, multi: 6, blank: 4 }, 生物: { single: 2, multi: 4, blank: 3 }, 地理: { single: 3, multi: 4, blank: 3 } } as const;
const ORDER: QType[] = ["单选", "多选", "填空", "解答"];
const SECTION: Record<QType, string> = { 单选: "单项选择题", 多选: "多项选择题", 填空: "填空题", 解答: "解答题" };
const CN = ["一", "二", "三", "四"];

/** Turn a stored selection back into a paper (shared with the 错题本). */
export function buildCustom(banks: Bank[], sel: CustomSel): Paper | null {
  if (!sel) return null;
  const bank = banks.find((b) => b.id === sel.bank);
  if (!bank) return null;
  const qs = sel.ids.map((id) => bank.qs.find((q) => q.id === id)).filter((q): q is Question => !!q);
  if (!qs.length) return null;
  const types = ORDER.filter((t) => qs.some((q) => q.type === t));
  return {
    id: CUSTOM_ID,
    subject: bank.subject,
    title: `随机组卷 · ${bank.subject} ${qs.length} 题`,
    minutes: sel.minutes,
    format: `从${bank.title}中按你选的考点和题量随机抽题组成，题目全部原创。`,
    scheme: SCHEME[bank.subject],
    sections: types.map((t, i) => ({ title: `${CN[i]}、${SECTION[t]}`, note: `共 ${qs.filter((q) => q.type === t).length} 题。`, qs: qs.filter((q) => q.type === t) })),
  };
}

function shuffle<T>(xs: T[]) {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <Button variant="pill" size="sm" className="h-9 px-3" aria-pressed={on} onClick={onClick}>
      {children}
    </Button>
  );
}

export function CustomTest({ banks }: { banks: Bank[] }) {
  const [sel, setSel] = useStored<CustomSel>(CUSTOM_KEY, null);
  const [bankId, setBankId] = React.useState(banks[0]?.id ?? "");
  const bank = banks.find((b) => b.id === bankId) ?? banks[0];
  const topics = React.useMemo(() => Array.from(new Set(bank.qs.map((q) => q.topic))), [bank]);
  const [picked, setPicked] = React.useState<string[]>([]);
  const [counts, setCounts] = React.useState<Record<QType, number>>({ 单选: 6, 多选: 2, 填空: 2, 解答: 0 });
  const paper = buildCustom(banks, sel);

  if (paper) {
    return (
      <div>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              removeStored(examKey(CUSTOM_ID));
              setSel(null);
            }}
          >
            换一套，重新组卷
          </Button>
          <span className="text-sm text-muted-foreground">做错的题会进入错题本。</span>
        </div>
        <MockExam paper={paper} />
      </div>
    );
  }

  const pool = bank.qs.filter((q) => !picked.length || picked.includes(q.topic));
  const avail = (t: QType) => pool.filter((q) => q.type === t).length;
  const chosen = ORDER.map((t) => Math.min(counts[t], avail(t)));
  const total = chosen.reduce((s, n) => s + n, 0);
  const minutes = Math.max(5, Math.round(ORDER.reduce((s, t, i) => s + chosen[i] * PER[t], 0) / 5) * 5);

  const make = () => {
    const ids = ORDER.flatMap((t, i) => shuffle(pool.filter((q) => q.type === t)).slice(0, chosen[i]).map((q) => q.id));
    removeStored(examKey(CUSTOM_ID));
    setSel({ bank: bank.id, ids, minutes });
  };

  return (
    <div className="grid gap-5 rounded-xl border p-5 sm:p-6">
      <div>
        <p className="mb-2 text-sm font-semibold">学科</p>
        <div className="flex flex-wrap gap-1.5">
          {banks.map((b) => (
            <Pill
              key={b.id}
              on={b.id === bank.id}
              onClick={() => {
                setBankId(b.id);
                setPicked([]);
              }}
            >
              {b.title}
            </Pill>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">考点（不选就是全部）</p>
        <div className="flex flex-wrap gap-1.5">
          {topics.map((t) => (
            <Pill key={t} on={picked.includes(t)} onClick={() => setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]))}>
              {t}
            </Pill>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">题量</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {ORDER.filter((t) => bank.qs.some((q) => q.type === t)).map((t) => (
            <div key={t} className="flex items-center gap-2">
              <span className="w-10 text-[15px]">{t}</span>
              <Button variant="outline" size="icon" className="size-9" aria-label={`${t}减少一题`} onClick={() => setCounts((c) => ({ ...c, [t]: Math.max(0, c[t] - 1) }))}>
                −
              </Button>
              <span className="w-8 text-center tabular-nums">{Math.min(counts[t], avail(t))}</span>
              <Button variant="outline" size="icon" className="size-9" aria-label={`${t}增加一题`} onClick={() => setCounts((c) => ({ ...c, [t]: Math.min(avail(t), c[t] + 1) }))}>
                +
              </Button>
              <span className={cn("text-sm text-muted-foreground", avail(t) === 0 && "text-carmine")}>可选 {avail(t)} 题</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t pt-4">
        <Button variant="fire" size="lg" disabled={total === 0} onClick={make}>
          生成试卷（{total} 题，限时 {minutes} 分钟）
        </Button>
        <span className="text-sm text-muted-foreground">时间按单选 2.5 分钟、多选和填空 4 分钟、解答 14 分钟估算。</span>
      </div>
    </div>
  );
}
