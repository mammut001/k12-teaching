"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * The reusable step-by-step practice engine (the GaokaoTutor idea):
 * parametric problems, answers computed exactly, three hints per part,
 * a diagnosis of common wrong answers, and the worked solution only after
 * a correct answer or after all hints.
 */
export type PracticePart<P> = {
  key: string;
  label: (p: P) => React.ReactNode;
  unit: string;
  answer: (p: P) => number;
  /** Defaults to 2% relative tolerance. */
  check?: (a: number, want: number) => boolean;
  hints: (p: P) => React.ReactNode[];
  solution: (p: P) => React.ReactNode;
  diagnose?: (a: number, p: P) => string | null | undefined;
};

const SUP: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };

/** Parse "2.5", "−3", "2e5", "2×10⁵", "2x10^-3", "2*10^5" into a number. */
export function parseNumber(v: string) {
  let s = v.replace(/[−–]/g, "-").replace(/\s/g, "");
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]/g, (c) => SUP[c]);
  s = s.replace(/[×xX*]10\^?(-?\d+)/, "e$1");
  // a plain fraction such as 3/16 (genetics answers)
  const f = s.match(/^(-?\d*\.?\d+)[/÷](\d*\.?\d+)$/);
  if (f) return parseFloat(f[1]) / parseFloat(f[2]);
  return parseFloat(s.replace(/[^\d.\-eE]/g, ""));
}

export const near = (a: number, b: number, rel = 0.02, abs = 0.02) => Math.abs(a - b) <= Math.max(rel * Math.abs(b), abs);

type PartState = { value: string; hints: number; status: "idle" | "ok" | "no" | "sol"; msg: React.ReactNode };
const fresh = (): PartState => ({ value: "", hints: 0, status: "idle", msg: null });

export function StepPractice<P>({
  variants,
  parts,
  heading,
  stem,
  figure,
  aside,
  labels = ["(1)", "(2)", "(3)", "(4)", "(5)"],
  onComplete,
  completeLabel,
}: {
  variants: P[];
  parts: PracticePart<P>[];
  heading: React.ReactNode;
  stem: (p: P, i: number, n: number) => React.ReactNode;
  figure?: (p: P, solved: Record<string, boolean>) => React.ReactNode;
  aside?: React.ReactNode;
  labels?: string[];
  onComplete?: (p: P) => void;
  completeLabel?: string;
}) {
  const [vi, setVi] = React.useState(0);
  const [st, setSt] = React.useState<PartState[]>(() => parts.map(fresh));
  const p = variants[vi];
  const solved = Object.fromEntries(parts.map((pt, i) => [pt.key, st[i].status === "ok"]));
  const nDone = st.filter((s) => s.status === "ok").length;

  const set = (i: number, patch: Partial<PartState>) =>
    setSt((prev) => prev.map((s, j) => (j === i ? { ...s, ...patch } : s)));

  function check(i: number) {
    const part = parts[i];
    const a = parseNumber(st[i].value);
    if (!Number.isFinite(a)) return set(i, { status: "no", msg: "先填一个数。" });
    const want = part.answer(p);
    const ok = part.check ? part.check(a, want) : near(a, want);
    if (ok) set(i, { status: "ok", msg: <>对了。{part.solution(p)}</> });
    else set(i, { status: "no", msg: part.diagnose?.(a, p) || "还不对。看看下一条提示？" });
  }

  function hint(i: number) {
    if (st[i].hints < 3) set(i, { hints: st[i].hints + 1 });
    else set(i, { hints: 4, status: st[i].status === "ok" ? "ok" : "sol", msg: <>解析：{parts[i].solution(p)}</> });
  }

  function next() {
    setVi((vi + 1) % variants.length);
    setSt(parts.map(fresh));
  }

  return (
    <div>
      <div className="grid gap-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div>
          {heading}
          <div className="mt-3 text-[17px] leading-relaxed">{stem(p, vi, variants.length)}</div>
          {figure && <div className="mt-2.5">{figure(p, solved)}</div>}
          {aside}
        </div>
        <ol className="grid content-start gap-3">
          {parts.map((part, i) => {
            const s = st[i];
            const hs = part.hints(p).slice(0, Math.min(3, s.hints));
            return (
              <li
                key={part.key + vi}
                className={cn("rounded-lg border bg-background px-4 py-3.5", s.status === "ok" && "border-ok")}
              >
                <p className="mb-2">
                  <b className="mr-1">{labels[i]}</b>
                  {part.label(p)}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={s.value}
                    onChange={(e) => set(i, { value: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        check(i);
                      }
                    }}
                    inputMode="decimal"
                    autoComplete="off"
                    aria-label={`第 ${labels[i]} 问的答案`}
                    className="w-[7.5em] max-w-full min-w-0 rounded-md border bg-background px-2.5 py-2 text-base tabular-nums"
                  />
                  <span className="min-w-[3em] text-muted-foreground">{part.unit}</span>
                  <Button size="default" onClick={() => check(i)}>
                    检查
                  </Button>
                  <Button variant="outline" className="font-normal" disabled={s.hints >= 4} onClick={() => hint(i)}>
                    {s.hints < 3 ? `提示 ${s.hints + 1}/3` : "看解析"}
                  </Button>
                </div>
                {hs.length > 0 && (
                  <ol className="mt-2.5 list-decimal pl-6 text-[15px]">
                    {hs.map((h, j) => (
                      <li key={j}>{h}</li>
                    ))}
                  </ol>
                )}
                {s.msg && (
                  <p
                    aria-live="polite"
                    className={cn(
                      "mt-2 text-[15px]",
                      s.status === "ok" && "text-ok",
                      s.status === "no" && "text-carmine",
                    )}
                  >
                    {s.msg}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <Button variant="outline" className="font-normal" onClick={next}>
          换一题
        </Button>
        {onComplete && nDone === parts.length && (
          <Button variant="fire" onClick={() => onComplete(p)}>
            {completeLabel ?? "在模拟里看这道题"}
          </Button>
        )}
        <span className="text-sm text-muted-foreground">
          已完成 {nDone} / {parts.length}
        </span>
      </div>
    </div>
  );
}
