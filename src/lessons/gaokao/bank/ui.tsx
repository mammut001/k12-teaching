"use client";

import Link from "next/link";
import * as React from "react";

import { ReportButton } from "@/components/report-button";
import { cn } from "@/lib/utils";

import { Tag } from "../kit";
import { FIGS } from "./figures";
import { Tex } from "./tex";
import { LEVEL, type Question } from "./types";

export const LETTERS = "ABCDEFGH";
export const letters = (xs: number[]) => [...xs].sort().map((i) => LETTERS[i]).join("");

export function Meta({ q, no, pts }: { q: Question; no?: React.ReactNode; pts?: number }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      {no !== undefined && <b className="text-base">{no}</b>}
      <Tag kind={q.kind} />
      <span className="rounded bg-muted px-1.5 leading-5">{q.type}</span>
      <span className="text-muted-foreground">{q.topic}</span>
      <span className="text-muted-foreground">· {LEVEL[q.level]}</span>
      {pts !== undefined && <span className="text-muted-foreground">· {pts} 分</span>}
      <ReportButton id={q.id} subject={q.subject} className="ml-1" />
    </div>
  );
}

export function RefLine({ q }: { q: Question }) {
  return <p className="mt-1 text-[13px] text-muted-foreground">{q.ref}</p>;
}

export function Stem({ q }: { q: Question }) {
  const Fig = q.fig ? FIGS[q.fig] : undefined;
  return (
    <div className="mt-2.5 text-[17px]">
      <Tex>{q.stem}</Tex>
      {Fig && (
        <div className="mx-auto mt-3 max-w-[300px]">
          <Fig />
        </div>
      )}
    </div>
  );
}

/** Answer options; after `reveal`, right ones turn green and a wrong pick turns red. */
export function Options({
  q,
  chosen,
  onToggle,
  reveal,
  disabled,
}: {
  q: Question;
  chosen: number[];
  onToggle: (i: number) => void;
  reveal?: boolean;
  disabled?: boolean;
}) {
  const ans = q.answer ?? [];
  return (
    <div className={cn("mt-3 grid gap-2", (q.options ?? []).every((o) => o.length < 26) && "sm:grid-cols-2")}>
      {(q.options ?? []).map((o, i) => {
        const on = chosen.includes(i);
        const right = reveal && ans.includes(i);
        const wrong = reveal && on && !ans.includes(i);
        return (
          <button
            key={i}
            type="button"
            disabled={disabled}
            aria-pressed={on}
            onClick={() => onToggle(i)}
            className={cn(
              "flex min-h-11 items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-[16px] transition-colors",
              !disabled && "cursor-pointer hover:bg-muted",
              on && !reveal && "border-prussian bg-accent",
              right && "border-ok bg-ok/10",
              wrong && "border-carmine bg-carmine/10",
            )}
          >
            <span
              className={cn(
                "mt-[5px] grid size-6 shrink-0 place-items-center border text-[13px] font-bold",
                q.type === "多选" ? "rounded" : "rounded-full",
                on ? "border-current" : "border-border",
              )}
            >
              {LETTERS[i]}
            </span>
            <span className="min-w-0">
              <Tex>{o}</Tex>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** The worked solution: reasoning steps, and for 解答题 the marking scheme per part. */
export function Explain({ q, ticks, onTick }: { q: Question; ticks?: boolean[][]; onTick?: (part: number, step: number) => void }) {
  return (
    <div className="mt-3 rounded-lg bg-panel p-3.5 text-[16px]">
      <p className="text-sm font-semibold text-prussian">讲解</p>
      {q.type !== "解答" && (
        <p className="mt-1">
          答案：<b>{q.type === "填空" ? <Tex>{q.ansText ?? String(q.ans)}</Tex> : letters(q.answer ?? [])}</b>
        </p>
      )}
      <ol className="mt-1.5 grid list-decimal gap-1.5 pl-5">
        {q.explain.map((e, i) => (
          <li key={i}>
            <Tex>{e}</Tex>
          </li>
        ))}
      </ol>
      {q.parts && (
        <div className="mt-3 grid gap-3">
          <p className="text-sm font-semibold text-prussian">评分标准{onTick ? "（勾出你写到的得分点）" : ""}</p>
          {q.parts.map((p, i) => (
            <div key={i} className="rounded-md border bg-background p-3">
              <p className="font-semibold">
                <Tex>{p.q}</Tex>
                <span className="ml-1.5 text-sm font-normal text-muted-foreground">（{p.pts} 分）</span>
              </p>
              {p.ansText && (
                <p className="mt-1 text-[15px]">
                  答案：<Tex>{p.ansText}</Tex>
                </p>
              )}
              <ul className="mt-1.5 grid gap-1">
                {p.steps.map((s, j) => (
                  <li key={j} className="flex items-start gap-2 text-[15px]">
                    {onTick ? (
                      <input
                        type="checkbox"
                        className="mt-[7px] size-4 shrink-0 accent-[var(--ok)]"
                        checked={!!ticks?.[i]?.[j]}
                        onChange={() => onTick(i, j)}
                        aria-label={`第 ${i + 1} 问得分点 ${j + 1}`}
                      />
                    ) : (
                      <span className="mt-[3px] shrink-0 rounded bg-muted px-1 text-[12px] font-semibold tabular-nums">+{s.pts}</span>
                    )}
                    <span className="min-w-0">
                      {onTick && <span className="mr-1 rounded bg-muted px-1 text-[12px] font-semibold tabular-nums">+{s.pts}</span>}
                      <Tex>{s.text}</Tex>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      {q.lesson && (
        <p className="mt-3 text-sm">
          回到课里：
          <Link href={q.lesson.href} className="text-prussian underline">
            {q.lesson.title}
          </Link>
        </p>
      )}
    </div>
  );
}
