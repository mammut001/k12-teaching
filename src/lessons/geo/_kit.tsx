"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

// Geography lessons reuse the chemistry canvas helpers (colours, plots, animation ticker).
export * from "../chem/_kit";

export const rad = (d: number) => (d * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;

/** Text without the light halo that makePen's txt() adds: for labels on dark fills. */
export function plainText(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, col: string, al: CanvasTextAlign, font: string) {
  ctx.font = font;
  ctx.textAlign = al;
  ctx.textBaseline = "middle";
  ctx.fillStyle = col;
  ctx.fillText(s, x, y);
}

export type Choice = {
  q: React.ReactNode;
  options: string[];
  answer: number;
  /** one nudge, shown on request */
  hint?: React.ReactNode;
  /** why the answer is right, shown once it is answered or revealed */
  why: React.ReactNode;
  /** what a particular wrong option usually means */
  wrong?: Partial<Record<number, React.ReactNode>>;
  /** drive the lesson's simulation to the situation in the question */
  show?: () => void;
};

/** Multiple-choice practice: pick, get told why that option is wrong, try again, or ask for a hint. */
export function ChoicePractice({ items, heading, sub, showLabel = "在模拟里看" }: { items: Choice[]; heading: React.ReactNode; sub?: React.ReactNode; showLabel?: string }) {
  const [done, setDone] = React.useState<boolean[]>(() => items.map(() => false));
  const n = done.filter(Boolean).length;
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          {heading}
          {sub && <p className="mt-1 text-muted-foreground">{sub}</p>}
        </div>
        <span className="text-sm text-muted-foreground tabular-nums">
          已完成 {n} / {items.length}
        </span>
      </div>
      <ol className="mt-5 grid gap-4 lg:grid-cols-2">
        {items.map((it, i) => (
          <ChoiceCard key={i} i={i} item={it} showLabel={showLabel} onDone={() => setDone((d) => d.map((x, j) => (j === i ? true : x)))} />
        ))}
      </ol>
    </div>
  );
}

function ChoiceCard({ i, item, showLabel, onDone }: { i: number; item: Choice; showLabel: string; onDone: () => void }) {
  const [tried, setTried] = React.useState<number[]>([]);
  const [hint, setHint] = React.useState(false);
  const [reveal, setReveal] = React.useState(false);
  const right = tried.includes(item.answer);
  const finished = right || reveal;
  const last = tried[tried.length - 1];
  const pick = (j: number) => {
    if (finished || tried.includes(j)) return;
    setTried((t) => [...t, j]);
    if (j === item.answer) onDone();
  };
  return (
    <li className="flex flex-col gap-3 rounded-lg border bg-background p-4 sm:px-[18px]">
      <p className="font-semibold">
        <span className="mr-1.5 text-muted-foreground">{i + 1}.</span>
        {item.q}
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {item.options.map((o, j) => {
          const isAns = j === item.answer;
          const bad = tried.includes(j) && !isAns;
          return (
            <button
              key={j}
              onClick={() => pick(j)}
              aria-pressed={tried.includes(j)}
              disabled={finished && !isAns && !bad}
              className={cn(
                "flex min-h-11 cursor-pointer items-start gap-2 rounded-md border px-2.5 py-2 text-left text-[15px] hover:bg-muted disabled:cursor-default",
                bad && "border-carmine/60 bg-carmine/5 text-muted-foreground line-through decoration-carmine/60",
                finished && isAns && "border-ok bg-ok/10 font-medium",
              )}
            >
              <span className="mt-px shrink-0 font-semibold text-muted-foreground">{"ABCD"[j]}</span>
              <span>{o}</span>
            </button>
          );
        })}
      </div>
      {!finished && last !== undefined && last !== item.answer && (
        <p className="text-[15px]" aria-live="polite">
          <b className="text-carmine">不对。</b>
          {item.wrong?.[last] ?? "再想想，或者看一下提示。"}
        </p>
      )}
      {!finished && hint && item.hint && <p className="rounded-md bg-panel px-3 py-2 text-[15px]">提示：{item.hint}</p>}
      {finished && (
        <p className="text-[15px]" aria-live="polite">
          <b className={right ? "text-ok" : "text-carmine"}>{right ? (tried.length === 1 ? "一次就对。" : "对了。") : `答案是 ${"ABCD"[item.answer]}。`}</b>
          {item.why}
        </p>
      )}
      <div className="mt-auto flex flex-wrap gap-2">
        {!finished && item.hint && !hint && (
          <button onClick={() => setHint(true)} className="min-h-10 cursor-pointer rounded-md border px-3 text-sm hover:bg-muted">
            给个提示
          </button>
        )}
        {!finished && tried.length > 0 && (
          <button onClick={() => setReveal(true)} className="min-h-10 cursor-pointer rounded-md border px-3 text-sm hover:bg-muted">
            看答案
          </button>
        )}
        {item.show && (
          <button onClick={item.show} className="min-h-10 cursor-pointer rounded-md border border-carmine px-3 text-sm font-semibold text-carmine hover:bg-muted">
            {showLabel}
          </button>
        )}
      </div>
    </li>
  );
}
