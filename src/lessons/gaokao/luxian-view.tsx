"use client";

import Link from "next/link";
import * as React from "react";

import { cn } from "@/lib/utils";

import { useStored } from "./bank/store";
import { daysBetween, GAOKAO_DATE, phaseFor, ymd, type Phase } from "./luxian";
import { DIAG_HREF, DIAG_RESULT_KEY, isWeak, rankBlocks, type DiagResult } from "./zhenduan/rank";

function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb);
  const id = setInterval(cb, 60_000);
  return () => {
    window.removeEventListener("hashchange", cb);
    clearInterval(id);
  };
}
/** Today on the student's clock; `#date=2027-03-15` in the address shows another day (for checking). */
function today() {
  const m = /date=(\d{4}-\d{2}-\d{2})/.exec(window.location.hash);
  return m ? m[1] : ymd(new Date());
}

export function Timeline({ phases }: { phases: Phase[] }) {
  // The page is prerendered, so the date is read in the browser; until then nothing is highlighted.
  const day = React.useSyncExternalStore(subscribe, today, () => "");
  const now = day ? phaseFor(day) : null;
  const left = day ? daysBetween(day, GAOKAO_DATE) : null;
  const [results] = useStored<DiagResult[]>(DIAG_RESULT_KEY, []);
  const last = results[results.length - 1];
  const weak = last ? rankBlocks(last.blocks).filter(isWeak) : [];

  return (
    <div>
      <div className="grid gap-3 rounded-xl border p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-6">
        <p className="text-center sm:text-left">
          <span className="block text-sm text-muted-foreground">距 2027 年高考（6 月 7 日）</span>
          <span className="font-serif text-5xl font-bold tabular-nums">{left === null ? "--" : Math.max(0, left)}</span>
          <span className="ml-1 text-lg text-muted-foreground">天</span>
        </p>
        <p className="text-[15px]">
          {now ? (
            <>
              今天在<b className="mx-1 text-carmine">{phases.find((p) => p.id === now)?.name}</b>阶段，下面已经标出来了。
            </>
          ) : day ? (
            "2027 年高考已经结束。"
          ) : (
            "正在读取今天的日期……"
          )}
          {last ? (
            weak.length ? (
              <>
                {" "}你 {new Date(last.at).getMonth() + 1} 月 {new Date(last.at).getDate()} 日的数学摸底里，最该先补的是
                {weak.slice(0, 3).map((b, i) => (
                  <React.Fragment key={b.id}>
                    {i > 0 && "、"}
                    <b>{b.name}</b>
                  </React.Fragment>
                ))}
                。
                <Link href={DIAG_HREF} className="ml-1 text-prussian underline">
                  看摸底报告
                </Link>
              </>
            ) : (
              <> 你上次的数学摸底全部拿满了。</>
            )
          ) : (
            <>
              {" "}还没做过数学摸底的话，
              <Link href={DIAG_HREF} className="text-prussian underline">
                先用 25 分钟做一次
              </Link>
              ，找出该先补的板块。
            </>
          )}
        </p>
      </div>

      <ol className="mt-6 grid gap-4">
        {phases.map((p) => {
          const on = p.id === now;
          return (
            <li key={p.id} aria-current={on ? "step" : undefined} data-phase={p.id} className={cn("rounded-xl border p-5 sm:p-6", on && "border-2 border-carmine")}>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="text-2xl font-bold">{p.name}</h2>
                <span className="text-muted-foreground">{p.when}</span>
                {on && <span className="rounded bg-carmine px-2 py-0.5 text-sm font-semibold text-white">现在在这一阶段</span>}
                {on && day && p.id !== "gaokao" && (
                  <span className="text-sm text-muted-foreground tabular-nums">本阶段还剩 {daysBetween(day, p.to) + 1} 天</span>
                )}
              </div>
              <p className="mt-2 text-[16px]">{p.goal}</p>
              {p.steps.length > 0 && (
                <ol className="mt-3 grid list-decimal gap-2 pl-5 text-[15px]">
                  {p.steps.map((s) => (
                    <li key={s.text}>
                      {s.text}
                      <span className="ml-1 inline-flex flex-wrap gap-x-2">
                        {s.links.map((l) => (
                          <Link key={l.href} href={l.href} className="text-prussian underline">
                            {l.title}
                          </Link>
                        ))}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
