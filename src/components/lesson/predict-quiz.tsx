"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export type PredictItem = {
  q: React.ReactNode;
  options: string[];
  answer: number;
  explain: React.ReactNode;
  verify: () => void;
};

export function PredictQuiz({ items, verifyLabel = "用模拟验证" }: { items: PredictItem[]; verifyLabel?: string }) {
  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-3">
      {items.map((it, i) => (
        <PredictCard key={i} item={it} verifyLabel={verifyLabel} />
      ))}
    </div>
  );
}

function PredictCard({ item, verifyLabel }: { item: PredictItem; verifyLabel: string }) {
  const [pick, setPick] = React.useState<number | null>(null);
  const [shown, setShown] = React.useState(false);
  const ok = pick === item.answer;
  return (
    <div className="flex flex-col gap-3 rounded-lg border p-4 sm:px-[18px]">
      <p className="font-semibold">{item.q}</p>
      <div className="grid grid-cols-2 gap-2">
        {item.options.map((o, j) => (
          <button
            key={j}
            aria-pressed={pick === j}
            onClick={() => setPick(j)}
            className={cn(
              "min-h-11 cursor-pointer rounded-md border bg-background px-2 py-1.5 text-[15px] hover:bg-muted aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background",
              shown && j === item.answer && "ring-2 ring-ok",
            )}
          >
            {o}
          </button>
        ))}
      </div>
      <button
        disabled={pick === null}
        onClick={() => {
          setShown(true);
          item.verify();
        }}
        className="mt-auto min-h-11 cursor-pointer rounded-md border border-carmine bg-background font-semibold text-carmine disabled:cursor-default disabled:opacity-45"
      >
        {verifyLabel}
      </button>
      {shown && (
        <p className="text-[15px]" aria-live="polite">
          <b className={ok ? "text-ok" : "text-carmine"}>{ok ? "猜对了。" : "和你猜的不一样。"}</b>
          {item.explain}
        </p>
      )}
    </div>
  );
}
