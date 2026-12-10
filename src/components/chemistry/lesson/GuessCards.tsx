"use client";

import { useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

export type Guess = {
  q: ReactNode;
  options: string[];
  answer: number;
  explain: ReactNode;
};

/** “先猜，再验证”：pick an option, then press the button; onVerify runs the matching demo in the simulator. */
export function GuessCards({
  items,
  verifyLabel,
  onVerify,
}: {
  items: Guess[];
  verifyLabel: string;
  onVerify: (index: number) => void;
}) {
  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-3">
      {items.map((g, i) => (
        <GuessCard key={i} g={g} verifyLabel={verifyLabel} onVerify={() => onVerify(i)} />
      ))}
    </div>
  );
}

function GuessCard({ g, verifyLabel, onVerify }: { g: Guess; verifyLabel: string; onVerify: () => void }) {
  const [pick, setPick] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const ok = pick === g.answer;
  return (
    <div className="flex flex-col gap-3 rounded-[10px] border border-border p-4 sm:px-[18px]">
      <p className="m-0 font-semibold">{g.q}</p>
      <div className="grid grid-cols-2 gap-2">
        {g.options.map((o, j) => (
          <button
            key={j}
            type="button"
            aria-pressed={pick === j}
            onClick={() => setPick(j)}
            className={cn(
              "min-h-11 rounded-lg border border-border bg-background px-2 py-1.5",
              pick === j && "border-foreground bg-foreground text-background",
              shown && j === g.answer && "shadow-[0_0_0_2px_var(--c-ok)]",
            )}
          >
            {o}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={pick === null}
        onClick={() => {
          setShown(true);
          onVerify();
        }}
        className="mt-auto min-h-11 rounded-lg border border-[var(--c-red)] bg-background font-semibold text-[var(--c-red)] disabled:cursor-default disabled:opacity-45"
      >
        {verifyLabel}
      </button>
      {shown && (
        <p className="m-0 text-[15px]" aria-live="polite">
          <b className={ok ? "text-[var(--c-ok)]" : "text-[var(--c-red)]"}>{ok ? "猜对了。" : "和你猜的不一样。"}</b>
          {g.explain}
        </p>
      )}
    </div>
  );
}
