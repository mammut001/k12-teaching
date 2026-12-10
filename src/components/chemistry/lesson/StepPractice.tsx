"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type StepSub<P> = {
  key: string;
  label: (p: P) => ReactNode;
  unit?: string;
  answer: (p: P) => number;
  /** custom equality; default is `near` */
  check?: (x: number, p: P) => boolean;
  hints: (p: P) => ReactNode[];
  solution: (p: P) => ReactNode;
  /** name the specific mistake when a wrong answer matches a known slip */
  diagnose?: (x: number, p: P) => string | null | undefined;
};

export const near = (a: number, b: number) => Math.abs(a - b) <= Math.max(0.02 * Math.abs(b), 0.005);

/** Compact number for text: 3, 0.5, 66.7, 0.00955 */
export function fm(x: number) {
  if (!isFinite(x)) return "—";
  if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x));
  const a = Math.abs(x);
  if (a >= 10) return String(+x.toFixed(1));
  if (a >= 1) return String(+x.toFixed(2));
  return String(+x.toPrecision(3));
}

function parse(raw: string) {
  const s = raw.replace(/[−–—]/g, "-").replace(/[^\d.\-eE]/g, "");
  return parseFloat(s);
}

type Props<P> = {
  title: ReactNode;
  intro?: ReactNode;
  variants: P[];
  stem: (p: P, i: number, n: number) => ReactNode;
  subs: StepSub<P>[];
  /** extra panel under the stem, e.g. a 三段式 table that fills in as parts are solved */
  aside?: (p: P, done: Record<string, boolean>) => ReactNode;
  tips?: ReactNode;
};

/** Worked example with up to three hints per part, mistake diagnosis and a full solution. */
export function StepPractice<P>(props: Props<P>) {
  const [vi, setVi] = useState(0);
  return (
    <Inner
      key={vi}
      {...props}
      vi={vi}
      onNext={() => setVi((v) => (v + 1) % props.variants.length)}
    />
  );
}

type Fb = { kind: "ok" | "no" | "sol"; node: ReactNode };

function Inner<P>({
  title,
  intro,
  variants,
  stem,
  subs,
  aside,
  tips,
  vi,
  onNext,
}: Props<P> & { vi: number; onNext: () => void }) {
  const p = variants[vi];
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [hn, setHn] = useState<number[]>(() => subs.map(() => 0));
  const [fb, setFb] = useState<Record<number, Fb>>({});
  const [vals, setVals] = useState<string[]>(() => subs.map(() => ""));
  const n = Object.keys(done).length;

  function check(i: number) {
    const s = subs[i];
    const x = parse(vals[i]);
    if (!isFinite(x)) {
      setFb((f) => ({ ...f, [i]: { kind: "no", node: "先填一个数。" } }));
      return;
    }
    const ok = s.check ? s.check(x, p) : near(x, s.answer(p));
    if (ok) {
      setDone((d) => ({ ...d, [s.key]: true }));
      setFb((f) => ({ ...f, [i]: { kind: "ok", node: <>对了。{s.solution(p)}</> } }));
    } else {
      setFb((f) => ({
        ...f,
        [i]: { kind: "no", node: s.diagnose?.(x, p) || "还不对。看看下一条提示？" },
      }));
    }
  }

  function hint(i: number) {
    if (hn[i] < 3) {
      setHn((h) => h.map((v, j) => (j === i ? v + 1 : v)));
    } else {
      setFb((f) => ({ ...f, [i]: { kind: "sol", node: <>解析：{subs[i].solution(p)}</> } }));
      setHn((h) => h.map((v, j) => (j === i ? 4 : v)));
    }
  }

  return (
    <div className="wrap">
      <div className="grid gap-7 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div>
          <h2>{title}</h2>
          {intro && <p className="mt-2 max-w-[44em] text-muted-foreground">{intro}</p>}
          <div className="mt-3 text-[17px] leading-[1.7]">{stem(p, vi, variants.length)}</div>
          {aside?.(p, done)}
          {tips}
        </div>
        <ol className="m-0 grid list-none content-start gap-3 p-0">
          {subs.map((s, i) => {
            const f = fb[i];
            const hints = s.hints(p).slice(0, Math.min(hn[i], 3));
            return (
              <li
                key={s.key}
                className={cn(
                  "rounded-[10px] border border-border bg-background px-4 py-3.5",
                  done[s.key] && "border-[var(--c-ok)]",
                )}
              >
                <p className="m-0 mb-2 font-semibold">
                  ({i + 1}) {s.label(p)}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    inputMode="decimal"
                    autoComplete="off"
                    aria-label={`第 ${i + 1} 问的答案`}
                    value={vals[i]}
                    onChange={(e) => setVals((v) => v.map((x, j) => (j === i ? e.target.value : x)))}
                    onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        check(i);
                      }
                    }}
                    className="num w-[7.5em] rounded-lg border border-border bg-background px-2.5 py-2 text-base text-foreground"
                  />
                  {s.unit && <span className="min-w-[3em] text-muted-foreground">{s.unit}</span>}
                  <Button className="h-11 px-3.5" onClick={() => check(i)}>
                    检查
                  </Button>
                  <Button
                    variant="outline"
                    className="h-11 border-foreground px-3.5"
                    disabled={hn[i] > 3}
                    onClick={() => hint(i)}
                  >
                    {hn[i] < 3 ? `提示 ${hn[i] + 1}/3` : "看解析"}
                  </Button>
                </div>
                {hints.length > 0 && (
                  <ol className="mt-2.5 mb-0 list-decimal pl-[1.4em] text-[15px]">
                    {hints.map((h, j) => (
                      <li key={j}>{h}</li>
                    ))}
                  </ol>
                )}
                {f && (
                  <p
                    aria-live="polite"
                    className={cn(
                      "mt-2 mb-0 text-[15px]",
                      f.kind === "ok" && "text-[var(--c-ok)]",
                      f.kind === "no" && "text-[var(--c-red)]",
                    )}
                  >
                    {f.node}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        <Button variant="outline" className="h-11 border-foreground px-3.5" onClick={onNext}>
          换一题
        </Button>
        <span className="text-sm text-muted-foreground">
          已完成 {n} / {subs.length}
        </span>
      </div>
    </div>
  );
}
