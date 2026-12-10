"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

const ITEMS: [string, 0 | 1, string][] = [
  ["距离 distance", 0, "只有长短，没有方向。"],
  ["位移 displacement", 1, "从起点指向终点，有方向。"],
  ["速率 speed", 0, "只说多快，不说往哪。"],
  ["速度 velocity", 1, "速率加方向。"],
  ["加速度 acceleration", 1, "Δv 的方向就是加速度的方向。"],
  ["质量 mass", 0, "只有大小，和方向无关。"],
  ["重量 weight", 1, "重量是重力，是力，竖直向下。"],
  ["时间 time", 0, "只有大小。"],
  ["力 force", 1, "力总有作用方向。"],
  ["能量 energy", 0, "动能、势能都只有大小。"],
  ["动量 momentum", 1, "p = mv，方向和速度相同。"],
  ["温度 temperature", 0, "负温度表示低于零度，不是方向。"],
];

export function ScalarVectorSorter() {
  const [pick, setPick] = React.useState<Record<number, 0 | 1>>({});
  const done = Object.keys(pick).length;
  const right = Object.entries(pick).filter(([i, a]) => ITEMS[+i][1] === a).length;
  return (
    <>
      <div className="mt-3 grid gap-2 [grid-template-columns:repeat(auto-fill,minmax(min(100%,12.5em),1fr))]">
        {ITEMS.map(([name, ans, why], i) => {
          const p = pick[i];
          const ok = p === ans;
          return (
            <div
              key={name}
              className={cn(
                "grid gap-1.5 rounded-md border px-2.5 py-2",
                p !== undefined && (ok ? "border-ok" : "border-carmine"),
              )}
            >
              <b className="font-semibold">{name}</b>
              <div className="flex gap-1.5">
                {(["标量", "矢量"] as const).map((lab, a) => (
                  <button
                    key={lab}
                    aria-pressed={p === a}
                    onClick={() => setPick({ ...pick, [i]: a as 0 | 1 })}
                    className="min-h-9 flex-1 cursor-pointer rounded-md border bg-background text-sm hover:bg-muted aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
                  >
                    {lab}
                  </button>
                ))}
              </div>
              {p !== undefined && (
                <small aria-live="polite" className={cn("text-[13px]", ok ? "text-ok" : "text-carmine")}>
                  {ok ? "对。" : `不对，是${ans ? "矢量" : "标量"}。`}
                  {why}
                </small>
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-2.5 text-sm text-muted-foreground">
        {done ? `已判断 ${done} / ${ITEMS.length}，答对 ${right} 个。` : "还没开始。"}
      </p>
    </>
  );
}
