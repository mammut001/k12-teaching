"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

import {
  FIT_TEXT,
  PROVINCES,
  SOURCES,
  paperFit,
  provinceByName,
  provinceSummary,
  type PaperTag,
  type Province,
  type Sure,
} from "./provinces";
import { useStored } from "./store";
import type { Subject } from "./types";

/** The province is kept only in this browser, like the rest of the 高考专区 progress. */
export const PROVINCE_KEY = "gk-province";

export function useProvince() {
  const [name, setName] = useStored<string>(PROVINCE_KEY, "");
  return [provinceByName(name), setName] as const;
}

/** A plain <select> of all 31 provinces; "" means not chosen. */
export function ProvinceSelect({ className, label = "我在" }: { className?: string; label?: string }) {
  const [pr, setName] = useProvince();
  return (
    <label className={cn("flex items-center gap-2 text-sm", className)}>
      {label}
      <select
        value={pr?.name ?? ""}
        onChange={(e) => setName(e.target.value)}
        className="h-9 rounded-md border bg-background px-2 text-sm"
        aria-label="选择省份"
      >
        <option value="">选省份</option>
        {PROVINCES.map((x) => (
          <option key={x.name} value={x.name}>
            {x.name}
          </option>
        ))}
      </select>
    </label>
  );
}

const SURE_STYLE: Record<Sure, string> = {
  官方: "border-emerald-600/40 text-emerald-700 dark:text-emerald-400",
  多源一致: "border-sky-600/40 text-sky-700 dark:text-sky-400",
  未确认: "border-amber-600/50 text-amber-700 dark:text-amber-400",
};

function SureTag({ sure }: { sure: Sure }) {
  return <span className={cn("rounded-full border px-2 py-0.5 text-[12px] font-medium", SURE_STYLE[sure])}>{sure}</span>;
}

/** The picker and what it means for this student: which paper they sit, how sure that is, and the sources. */
export function ProvincePanel() {
  const [pr] = useProvince();
  return (
    <div className="mt-4 grid gap-4">
      <ProvinceSelect label="我在哪个省份考高考" className="text-base" />
      {pr ? <ProvinceFacts pr={pr} /> : <p className="text-[15px] text-muted-foreground">选了省份以后，下面的模拟卷会标出和你考的卷是否一致，题库可以只看参照你那套卷命制的题。</p>}
    </div>
  );
}

function ProvinceFacts({ pr }: { pr: Province }) {
  const srcs = pr.sources.map((id) => SOURCES.find((s) => s.id === id)).filter((s) => s !== undefined);
  return (
    <div className="rounded-xl border p-5" data-province={pr.name}>
      <p className="text-[17px]">
        <b>{pr.name}</b>：{provinceSummary(pr)}
      </p>
      <dl className="mt-3 grid gap-1.5 text-[15px]">
        <div className="flex flex-wrap items-center gap-2">
          <dt className="text-muted-foreground">数学、语文、英语</dt>
          <dd className="font-semibold">{pr.math}</dd>
          <SureTag sure={pr.mathSure} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <dt className="text-muted-foreground">物理、化学、生物、地理</dt>
          <dd className="font-semibold">{pr.electives}</dd>
          <SureTag sure={pr.electivesSure} />
        </div>
      </dl>
      {pr.note && <p className="mt-2 text-[15px] text-muted-foreground">{pr.note}</p>}
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-muted-foreground">依据（{srcs.length} 个来源）</summary>
        <ul className="mt-2 grid gap-1">
          {srcs.map((s) => (
            <li key={s.id}>
              <a href={s.url} target="_blank" rel="noreferrer" className="text-prussian underline">
                {s.title}
              </a>
              <span className="text-muted-foreground">
                {" "}
                · {s.date}
                {s.official ? " · 官方" : ""}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-muted-foreground">
          这是 2026 年高考的安排。教育部考试院没有公布“哪些省用哪套卷”的统一名单，数学的分组来自多家教育网站一致的说法；2027 年的分组公布后会更新。以本省招生考试院的通知为准。
        </p>
      </details>
    </div>
  );
}

/** Under a mock paper's title: what it is built on, and whether that is the student's paper. */
export function PaperFitBadge({ tag, subject }: { tag: PaperTag; subject: Subject }) {
  const [pr] = useProvince();
  const fit = pr ? paperFit(tag, subject, pr) : null;
  return (
    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[13px]" data-paper-tag={tag}>
      <span className="rounded-full border px-2 py-0.5">{tag}</span>
      {fit && (
        <span
          className={cn(
            "rounded-full px-2 py-0.5",
            fit === "match" && "bg-emerald-600/10 text-emerald-700 dark:text-emerald-400",
            fit === "same" && "bg-sky-600/10 text-sky-700 dark:text-sky-400",
            fit === "different" && "bg-amber-600/10 text-amber-700 dark:text-amber-400",
            fit === "general" && "text-muted-foreground",
          )}
          data-fit={fit}
        >
          {FIT_TEXT[fit]}
        </span>
      )}
    </p>
  );
}
