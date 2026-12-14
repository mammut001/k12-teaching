"use client";

import Link from "next/link";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { Rel } from "./index";
import { ProvinceSelect, useProvince } from "./province-ui";
import { MINE, matchesPaper, paperOptions, type PaperSel } from "./provinces";
import { bankKey } from "./score";
import { useStored } from "./store";
import { Tex } from "./tex";
import { inBankFilter, parseBankHash, type BankFilter } from "./filter";
import { checkNum, LEVEL, parseExpr, scoreMulti, type QType, type Question } from "./types";
import { Explain, Meta, Options, RefLine, Stem } from "./ui";

export type Mark = "ok" | "half" | "bad";
const TYPES: (QType | "全部")[] = ["全部", "单选", "多选", "填空", "解答"];

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <Button variant="pill" size="sm" className="h-9 px-3" aria-pressed={on} onClick={onClick}>
      {children}
    </Button>
  );
}

/** One practice card: answer, check, then the 讲解. Progress is reported through `onMark`. */
export function PracticeCard({
  q,
  no,
  mark,
  onMark,
  related,
}: {
  q: Question;
  no: number | string;
  mark?: Mark;
  onMark: (m: Mark | null) => void;
  related?: Rel[];
}) {
  const [chosen, setChosen] = React.useState<number[]>([]);
  const [text, setText] = React.useState("");
  const [partText, setPartText] = React.useState<string[]>(() => (q.parts ?? []).map(() => ""));
  const [checked, setChecked] = React.useState(false);
  const [show, setShow] = React.useState(false);
  const [hints, setHints] = React.useState(0);
  // 解答题的逐步提示：把各问的得分步骤排成一列，一次只露出一步
  const steps = React.useMemo(() => (q.parts ?? []).flatMap((p, i) => p.steps.map((st, j) => ({ part: i, n: j + 1, text: st.text }))), [q]);

  const toggle = (i: number) => {
    if (checked) return;
    setChosen((c) => (q.type === "单选" ? [i] : c.includes(i) ? c.filter((x) => x !== i) : [...c, i]));
  };

  let verdict: React.ReactNode = null;
  if (checked && q.type === "单选") verdict = chosen[0] === q.answer?.[0] ? "对了" : "不对";
  if (checked && q.type === "多选") {
    const s = scoreMulti(chosen, q.answer ?? [], 6);
    verdict = s === 6 ? "全对，6 分" : s > 0 ? `选对一部分，得 ${s} 分（漏选）` : "有错选，0 分";
  }
  if (checked && q.type === "填空") verdict = checkNum(text, q.ans ?? NaN, q.tol, q.ansText) ? "对了" : `不对（你的输入按 ${Number.isFinite(parseExpr(text)) ? +parseExpr(text).toFixed(4) : "无法识别"} 计算）`;
  const good = checked && typeof verdict === "string" && (verdict.startsWith("对") || verdict.startsWith("全对"));

  const check = () => {
    setChecked(true);
    setShow(true);
    if (q.type === "多选") {
      const s = scoreMulti(chosen, q.answer ?? [], 6);
      onMark(s === 6 ? "ok" : s > 0 ? "half" : "bad");
    } else if (q.type === "单选") onMark(chosen[0] === q.answer?.[0] ? "ok" : "bad");
    else if (q.type === "填空") onMark(checkNum(text, q.ans ?? NaN, q.tol, q.ansText) ? "ok" : "bad");
  };
  const reset = () => {
    setHints(0);
    setChosen([]);
    setText("");
    setPartText((q.parts ?? []).map(() => ""));
    setChecked(false);
    setShow(false);
  };

  return (
    <article id={q.id} className={cn("scroll-mt-36 rounded-xl border p-4 sm:p-5", mark === "ok" && "border-ok/60", mark === "bad" && "border-carmine/60")}>
      <div className="flex items-start justify-between gap-3">
        <Meta q={q} no={`${no}.`} />
        {mark && (
          <span className={cn("shrink-0 text-sm font-semibold", mark === "ok" ? "text-ok" : mark === "half" ? "text-prussian" : "text-carmine")}>
            {mark === "ok" ? "✓ 做对过" : mark === "half" ? "◐ 部分对" : "✗ 待订正"}
          </span>
        )}
      </div>
      <RefLine q={q} />
      <Stem q={q} />

      {(q.type === "单选" || q.type === "多选") && <Options q={q} chosen={chosen} onToggle={toggle} reveal={checked} disabled={checked} />}

      {q.type === "填空" && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && text.trim() && !checked && check()}
            disabled={checked}
            placeholder="例如 3/4、2√3、-1/2、π/6"
            aria-label="填空答案"
            className="h-11 w-full max-w-56 min-w-0 rounded-md border bg-background px-3 text-[16px]"
          />
        </div>
      )}

      {q.type === "解答" && (
        <div className="mt-3 grid gap-2.5">
          {q.parts?.map((p, i) => (
            <div key={i} className="text-[16px]">
              <p>
                <Tex>{p.q}</Tex>
                <span className="ml-1 text-sm text-muted-foreground">（{p.pts} 分）</span>
              </p>
              {p.ans !== undefined && (
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <input
                    value={partText[i]}
                    onChange={(e) => setPartText((t) => t.map((x, j) => (j === i ? e.target.value : x)))}
                    placeholder={p.ansLabel ? `${p.ansLabel} =（可选）` : "最终数值（可选）"}
                    aria-label={`第 ${i + 1} 问最终答案`}
                    className="h-10 w-full max-w-44 min-w-0 rounded-md border bg-background px-3"
                  />
                  {show && partText[i].trim() && (
                    <span className={checkNum(partText[i], p.ans, p.tol, p.ansText) ? "text-ok" : "text-carmine"}>
                      {checkNum(partText[i], p.ans, p.tol, p.ansText) ? "结果对了" : "结果不对"}
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
          <p className="text-sm text-muted-foreground">解答题先在纸上写完整过程，再对照评分标准给自己打分。</p>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {q.type !== "解答" ? (
          <Button variant="fire" size="sm" disabled={checked || (q.type === "填空" ? !text.trim() : chosen.length === 0)} onClick={check}>
            提交
          </Button>
        ) : (
          <>
            {!show && hints < steps.length && (
              <Button variant="outline" size="sm" onClick={() => setHints((h) => h + 1)}>
                {hints === 0 ? "卡住了？给一步提示" : `再给一步（${hints}/${steps.length}）`}
              </Button>
            )}
            <Button variant="fire" size="sm" onClick={() => setShow((s) => !s)}>
              {show ? "收起评分标准" : "对照评分标准"}
            </Button>
          </>
        )}
        {q.type !== "解答" && (
          <Button variant="outline" size="sm" onClick={() => setShow((s) => !s)}>
            {show ? "收起讲解" : checked ? "看讲解" : "不会，直接看讲解"}
          </Button>
        )}
        {checked && (
          <Button variant="ghost" size="sm" onClick={reset}>
            再做一次
          </Button>
        )}
        {verdict && <span className={cn("font-semibold", good ? "text-ok" : q.type === "多选" && verdict !== "有错选，0 分" ? "text-prussian" : "text-carmine")}>{verdict}</span>}
      </div>

      {!show && hints > 0 && (
        <ol className="mt-3 grid gap-1.5 rounded-lg bg-panel p-3.5 text-[15px]">
          {steps.slice(0, hints).map((st, k) => (
            <li key={k}>
              <span className="mr-1.5 font-semibold text-prussian">
                第（{st.part + 1}）问 · 第 {st.n} 步
              </span>
              <Tex>{st.text}</Tex>
            </li>
          ))}
        </ol>
      )}

      {show && <Explain q={q} />}
      {show && related && related.length > 0 && (
        <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">
          <span className="text-muted-foreground">模拟卷里同考点的题：</span>
          {related.map((r) => (
            <Link key={r.href} href={r.href} className="text-prussian underline">
              {r.label}
            </Link>
          ))}
        </p>
      )}

      {show && q.type === "解答" && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span>这道题我：</span>
          <Chip on={mark === "ok"} onClick={() => onMark("ok")}>
            基本都拿到了
          </Chip>
          <Chip on={mark === "half"} onClick={() => onMark("half")}>
            拿到一部分
          </Chip>
          <Chip on={mark === "bad"} onClick={() => onMark("bad")}>
            没思路
          </Chip>
        </div>
      )}
    </article>
  );
}

function subscribeHash(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
function readHash() {
  return window.location.hash;
}

export function QuestionBank({ bankId, questions, related }: { bankId: string; questions: Question[]; related?: Record<string, Rel[]> }) {
  const [type, setType] = React.useState<QType | "全部">("全部");
  // “#topic=数列&level=2” in the address (links from the exam and 摸底 reports) preselects a topic and a level
  const hash = parseBankHash(React.useSyncExternalStore(subscribeHash, readHash, () => ""));
  const hashTopic = hash.topic;
  const [topicSel, setTopic] = React.useState<string | null>(null);
  const [levelSel, setLevel] = React.useState<number | null>(null);
  const level = levelSel ?? hash.level;
  const [onlyWrong, setOnlyWrong] = React.useState(false);
  const [kw, setKw] = React.useState("");
  const [paper, setPaper] = React.useState<PaperSel>("全部");
  const [pr] = useProvince();
  const papers = React.useMemo(() => paperOptions(questions), [questions]);
  const mineCount = pr ? questions.filter((q) => matchesPaper(q, MINE, pr)).length : 0;
  const [marks, setMarks, clearMarks] = useStored<Record<string, Mark>>(bankKey(bankId), {});

  const topics = React.useMemo(() => ["全部", ...Array.from(new Set(questions.map((q) => q.topic)))], [questions]);
  const topic = topicSel ?? (topics.includes(hashTopic) ? hashTopic : "全部");
  const words = kw.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hay = (q: Question) => `${q.stem} ${q.topic} ${q.ref} ${(q.options ?? []).join(" ")}`.toLowerCase();
  const list = questions.filter(
    (q) =>
      (type === "全部" || q.type === type) &&
      inBankFilter(q, { topic: topic === "全部" ? "" : topic, level: level as BankFilter["level"] }) &&
      matchesPaper(q, paper, pr) &&
      (!onlyWrong || marks[q.id] === "bad" || marks[q.id] === "half") &&
      words.every((w) => hay(q).includes(w)),
  );
  const done = questions.filter((q) => marks[q.id]).length;
  const ok = questions.filter((q) => marks[q.id] === "ok").length;

  return (
    <div>
      <div className="z-20 -mx-[max(5vw,16px)] border-b bg-background/95 px-[max(5vw,16px)] py-3 backdrop-blur sm:sticky sm:top-14">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="题型">
            {TYPES.filter((t) => t === "全部" || questions.some((q) => q.type === t)).map((t) => (
              <Chip key={t} on={type === t} onClick={() => setType(t)}>
                {t}
              </Chip>
            ))}
          </div>
          <label className="flex min-w-0 max-w-full items-center gap-2 text-sm">
            考点
            <select value={topic} onChange={(e) => setTopic(e.target.value)} className="h-9 min-w-0 max-w-full rounded-md border bg-background px-2 text-sm">
              {topics.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm">
            难度
            <select value={level} onChange={(e) => setLevel(Number(e.target.value))} className="h-9 rounded-md border bg-background px-2 text-sm">
              <option value={0}>全部</option>
              {([1, 2, 3] as const).map((l) => (
                <option key={l} value={l}>
                  {LEVEL[l]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm">
            卷型
            <select value={paper} onChange={(e) => setPaper(e.target.value)} className="h-9 rounded-md border bg-background px-2 text-sm" data-filter="paper">
              <option value="全部">全部</option>
              {pr && (
                <option value={MINE}>
                  参照{pr.name}考的卷（{mineCount}）
                </option>
              )}
              {papers.map(([t, n]) => (
                <option key={t} value={t}>
                  参照{t}（{n}）
                </option>
              ))}
            </select>
          </label>
          <ProvinceSelect label="省份" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={onlyWrong} onChange={(e) => setOnlyWrong(e.target.checked)} className="size-4" />
            只看错题
          </label>
          <input
            type="search"
            value={kw}
            onChange={(e) => setKw(e.target.value)}
            placeholder="搜题干关键词，如 抛物线、滴定"
            aria-label="搜索题目"
            className="h-9 w-56 min-w-0 max-w-full rounded-md border bg-background px-3 text-sm"
          />
          <span className="ml-auto text-sm tabular-nums text-muted-foreground">
            已做 {done} / {questions.length} · 做对 {ok}
            {done > 0 && (
              <button type="button" onClick={clearMarks} className="ml-2 cursor-pointer underline">
                清空记录
              </button>
            )}
          </span>
        </div>
      </div>
      <div className="mt-5 grid gap-4">
        {list.length === 0 && (
          <p className="text-muted-foreground">
            {paper === MINE && pr && mineCount === 0
              ? `这个题库里还没有写明参照${pr.name}所考试卷的题。大多数题是按新高考通用题型原创的，各省都适用，可以把“卷型”换回“全部”。`
              : "没有符合条件的题。"}
          </p>
        )}
        {list.map((q) => (
          <PracticeCard
            key={q.id}
            q={q}
            no={questions.indexOf(q) + 1}
            mark={marks[q.id]}
            related={related?.[q.id]}
            onMark={(m) =>
              setMarks((all) => {
                const next = { ...all };
                if (m) next[q.id] = m;
                else delete next[q.id];
                return next;
              })
            }
          />
        ))}
      </div>
    </div>
  );
}
