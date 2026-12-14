"use client";

import Link from "next/link";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { answered, autoScore, EMPTY, examKey, historyKey, REVIEW_KEY, selfScore, type Answer, type Attempt, type ExamState } from "./score";
import { updateStored, useStored } from "./store";
import { Tex } from "./tex";
import { checkNum, objPoints, type Paper, type Question } from "./types";
import { Explain, Meta, Options, RefLine, Stem, letters } from "./ui";

const BANK_OF: Record<string, string> = { 数学: "math", 化学: "chem", 物理: "physics", 生物: "bio", 地理: "geo" };

const mmss = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return `${h ? `${h}:` : ""}${String(m).padStart(h ? 2 : 1, "0")}:${String(r).padStart(2, "0")}`;
};

/** `pages`: the paper has its own print and 讲评 pages (every paper in PAPERS; not 随机组卷 or the 摸底). */
export function MockExam({ paper, pages = paper.id !== "custom" }: { paper: Paper; pages?: boolean }) {
  const [st, setSt, clear] = useStored<ExamState>(examKey(paper.id), EMPTY);
  const [now, setNow] = React.useState(0);
  const [confirm, setConfirm] = React.useState(false);
  const [sheet, setSheet] = React.useState(false);

  const all = React.useMemo(() => paper.sections.flatMap((s) => s.qs), [paper]);
  const no = (q: Question) => all.indexOf(q) + 1;
  const full = all.reduce((s, q) => s + objPoints(q, paper.scheme), 0);
  const limit = paper.minutes * 60_000;

  const running = st.start !== null && st.end === null;
  React.useEffect(() => {
    if (!running) return;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (st.start !== null && t - st.start >= limit) setSt((s) => (s.end === null ? { ...s, end: (s.start ?? t) + limit } : s));
    };
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [running, st.start, limit, setSt]);

  const setAnswer = (q: Question, a: Answer) => setSt((s) => ({ ...s, a: { ...s.a, [q.id]: a } }));
  const left = st.start !== null && now ? limit - (now - st.start) : limit;
  const unanswered = all.filter((q) => !answered(q, st.a[q.id])).length;

  /* ───────── before the start ───────── */
  if (st.start === null) {
    return (
      <div className="rounded-xl border p-5 sm:p-6">
        <h2 className="text-2xl font-bold">{paper.title}</h2>
        <p className="mt-2 text-muted-foreground">{paper.format}</p>
        <table className="mt-4 w-full max-w-[560px] text-left text-[15px]">
          <thead className="text-sm text-muted-foreground">
            <tr className="border-b">
              <th className="py-1.5 font-medium">部分</th>
              <th className="py-1.5 font-medium">题号</th>
              <th className="py-1.5 text-right font-medium">分值</th>
            </tr>
          </thead>
          <tbody>
            {paper.sections.map((s) => {
              const a = no(s.qs[0]);
              const pts = s.qs.reduce((t, q) => t + objPoints(q, paper.scheme), 0);
              return (
                <tr key={s.title} className="border-b">
                  <td className="py-1.5">{s.title}</td>
                  <td className="py-1.5 tabular-nums">
                    {a}–{a + s.qs.length - 1}
                  </td>
                  <td className="py-1.5 text-right tabular-nums">{pts}</td>
                </tr>
              );
            })}
            <tr>
              <td className="py-1.5 font-semibold">合计</td>
              <td className="py-1.5 tabular-nums">{all.length} 题</td>
              <td className="py-1.5 text-right font-semibold tabular-nums">{full}</td>
            </tr>
          </tbody>
        </table>
        <ul className="mt-4 grid list-disc gap-1 pl-5 text-[15px] text-muted-foreground">
          <li>限时 {paper.minutes} 分钟，到点自动交卷。中途关掉页面，回来还能接着做（计时不停）。</li>
          <li>
            {all.some((q) => q.type === "填空") ? "选择题、填空题" : "选择题"}交卷后自动判分；{all.some((q) => q.type === "填空") ? "解答题" : "非选择题"}
            请在草稿纸上写完整过程，交卷后对照评分标准逐条勾选，分数自动累加。
          </li>
          <li>需要填数值的地方可以输入分数、根号、π、科学计数法或百分数，例如 3/4、2√3、π/6、1.0×10^-6、97.3%。</li>
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button variant="fire" size="lg" onClick={() => setSt({ ...EMPTY, start: Date.now() })}>
            开始计时作答
          </Button>
          {pages && (
            <Button asChild variant="outline" size="lg">
              <Link href={`/gaokao/moni/${paper.id}/print`}>打印纸质版</Link>
            </Button>
          )}
          {pages && (
            <Button asChild variant="ghost" size="lg">
              <Link href={`/gaokao/moni/${paper.id}/jiangping`}>看命题细目与讲评（含答案）</Link>
            </Button>
          )}
        </div>
      </div>
    );
  }

  /* ───────── after hand-in: the report ───────── */
  if (st.end !== null) return <Report paper={paper} pages={pages} st={st} setSt={setSt} restart={clear} all={all} full={full} />;

  /* ───────── during the exam ───────── */
  return (
    <div>
      <div className="sticky top-14 z-20 -mx-[max(5vw,16px)] border-b bg-background/95 px-[max(5vw,16px)] py-2.5 backdrop-blur">
        <div className="flex flex-wrap items-center gap-2 sm:gap-x-4">
          <span className={cn("font-mono text-lg font-bold tabular-nums sm:text-xl", left < 10 * 60_000 && "text-carmine")} aria-label="剩余时间">
            {now ? mmss(left) : "--:--"}
          </span>
          <span className="text-sm text-muted-foreground tabular-nums">
            已答 {all.length - unanswered}/{all.length}
          </span>
          <Button variant="outline" size="sm" className="h-9 px-3" aria-expanded={sheet} onClick={() => setSheet((x) => !x)}>
            答题卡
          </Button>
          <Button variant="fire" size="sm" className="ml-auto h-9 px-3" onClick={() => setConfirm(true)}>
            交卷
          </Button>
        </div>
        {sheet && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {all.map((q) => (
              <a
                key={q.id}
                href={`#${q.id}`}
                onClick={() => setSheet(false)}
                className={cn(
                  "grid size-9 place-items-center rounded-md border text-sm tabular-nums",
                  answered(q, st.a[q.id]) && "border-prussian bg-accent text-prussian",
                  st.flag.includes(q.id) && "ring-2 ring-carmine",
                )}
              >
                {no(q)}
              </a>
            ))}
          </div>
        )}
        {confirm && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-carmine p-3 text-[15px]">
            <span>{unanswered ? `还有 ${unanswered} 题没作答，` : ""}交卷后不能再改答案。确定交卷？</span>
            <Button variant="fire" size="sm" className="h-9" onClick={() => setSt((s) => ({ ...s, end: Date.now() }))}>
              确定交卷
            </Button>
            <Button variant="outline" size="sm" className="h-9" onClick={() => setConfirm(false)}>
              继续作答
            </Button>
          </div>
        )}
      </div>

      {paper.sections.map((s) => (
        <section key={s.title} className="mt-7">
          <h3 className="text-xl font-bold">{s.title}</h3>
          <p className="mt-1 text-[15px] text-muted-foreground">{s.note}</p>
          <div className="mt-4 grid gap-4">
            {s.qs.map((q) => {
              const a = st.a[q.id];
              const flagged = st.flag.includes(q.id);
              return (
                <article key={q.id} id={q.id} className="scroll-mt-32 rounded-xl border p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span>
                      <b className="text-base">{no(q)}.</b>
                      <span className="ml-2 text-muted-foreground">
                        {q.type} · {objPoints(q, paper.scheme)} 分
                      </span>
                    </span>
                    <button
                      type="button"
                      className={cn("cursor-pointer rounded px-2 py-1 hover:bg-muted", flagged ? "text-carmine" : "text-muted-foreground")}
                      onClick={() => setSt((x) => ({ ...x, flag: flagged ? x.flag.filter((f) => f !== q.id) : [...x.flag, q.id] }))}
                    >
                      {flagged ? "★ 已标记" : "☆ 标记待查"}
                    </button>
                  </div>
                  <Stem q={q} />
                  {(q.type === "单选" || q.type === "多选") && (
                    <Options
                      q={q}
                      chosen={(a as number[]) ?? []}
                      onToggle={(i) => {
                        const c = (a as number[]) ?? [];
                        setAnswer(q, q.type === "单选" ? (c[0] === i ? [] : [i]) : c.includes(i) ? c.filter((x) => x !== i) : [...c, i]);
                      }}
                    />
                  )}
                  {q.type === "填空" && (
                    <input
                      value={(a as string) ?? ""}
                      onChange={(e) => setAnswer(q, e.target.value)}
                      placeholder="答案"
                      aria-label={`第 ${no(q)} 题答案`}
                      className="mt-3 h-11 w-full max-w-56 min-w-0 rounded-md border bg-background px-3 text-[16px]"
                    />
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
                            <input
                              value={((a as string[]) ?? [])[i] ?? ""}
                              onChange={(e) => {
                                const cur = [...(((a as string[]) ?? []) as string[])];
                                while (cur.length < (q.parts?.length ?? 0)) cur.push("");
                                cur[i] = e.target.value;
                                setAnswer(q, cur);
                              }}
                              placeholder={p.ansLabel ? `${p.ansLabel} =（过程写在草稿纸上）` : "最终结果（过程写在草稿纸上）"}
                              aria-label={`第 ${no(q)} 题第 ${i + 1} 问结果`}
                              className="mt-1.5 h-10 w-full max-w-64 min-w-0 rounded-md border bg-background px-3"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      ))}
      <div className="mt-8 flex justify-center">
        <Button variant="fire" size="lg" onClick={() => setConfirm(true)}>
          写完了，交卷
        </Button>
      </div>
    </div>
  );
}

function Report({
  paper,
  pages,
  st,
  setSt,
  restart,
  all,
  full,
}: {
  paper: Paper;
  pages: boolean;
  st: ExamState;
  setSt: (f: (s: ExamState) => ExamState) => void;
  restart: () => void;
  all: Question[];
  full: number;
}) {
  const [filter, setFilter] = React.useState<"lost" | "all">("lost");
  const [history] = useStored<Attempt[]>(historyKey(paper.id), []);
  const [open, setOpen] = React.useState<Record<string, boolean>>({});
  const scoreOf = (q: Question) => (q.type === "解答" ? selfScore(q, st.ticks[q.id]) : autoScore(q, st.a[q.id], paper));
  const objQ = all.filter((q) => q.type !== "解答");
  const subQ = all.filter((q) => q.type === "解答");
  const obj = objQ.reduce((s, q) => s + scoreOf(q), 0);
  const objFull = objQ.reduce((s, q) => s + objPoints(q, paper.scheme), 0);
  const sub = subQ.reduce((s, q) => s + scoreOf(q), 0);
  const subFull = subQ.reduce((s, q) => s + objPoints(q, paper.scheme), 0);
  const total = obj + sub;
  const used = (st.end ?? 0) - (st.start ?? 0);

  const topics = new Map<string, { got: number; full: number; lessons: Map<string, string> }>();
  for (const q of all) {
    const t = topics.get(q.topic) ?? { got: 0, full: 0, lessons: new Map() };
    const f = objPoints(q, paper.scheme);
    const g = scoreOf(q);
    t.got += g;
    t.full += f;
    if (g < f && q.lesson) t.lessons.set(q.lesson.href, q.lesson.title);
    topics.set(q.topic, t);
  }
  const rows = [...topics.entries()].sort((a, b) => a[1].got / a[1].full - b[1].got / b[1].full);

  const tick = (q: Question, i: number, j: number) =>
    setSt((s) => {
      const cur = (s.ticks[q.id] ?? (q.parts ?? []).map((p) => p.steps.map(() => false))).map((r) => [...r]);
      cur[i][j] = !cur[i][j];
      return { ...s, ticks: { ...s.ticks, [q.id]: cur } };
    });

  const shown = all.filter((q) => filter === "all" || scoreOf(q) < objPoints(q, paper.scheme));
  const fmt = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(1));

  return (
    <div>
      <div className="grid gap-4 rounded-xl border p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:p-6">
        <div className="text-center sm:pr-6 sm:text-left">
          <p className="text-sm text-muted-foreground">总分</p>
          <p className="font-serif text-6xl font-bold tabular-nums">
            {fmt(total)}
            <span className="text-2xl text-muted-foreground"> / {full}</span>
          </p>
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">用时 {mmss(used)}</p>
        </div>
        <div className="grid content-center gap-2 text-[15px]">
          <p>
            {objQ.some((q) => q.type === "填空") ? "选择、填空" : "选择题"} <b className="tabular-nums">{fmt(obj)}</b> / {objFull}（自动判分）
          </p>
          {subFull > 0 && (
            <p>
              {objQ.some((q) => q.type === "填空") ? "解答题" : "非选择题"} <b className="tabular-nums">{fmt(sub)}</b> / {subFull}（在下面每道题的评分标准里勾出你写到的步骤，分数自动累加）
            </p>
          )}
          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                // keep the lost questions in the 错题本 after the paper is reset
                const lost = all.filter((q) => (q.type !== "解答" || st.ticks[q.id]) && scoreOf(q) < objPoints(q, paper.scheme));
                updateStored<Record<string, string>>(REVIEW_KEY, {}, (r) => {
                  const next = { ...r };
                  for (const q of lost) if (next[q.id] !== "ok") next[q.id] = "bad";
                  return next;
                });
                // and remember this attempt's score
                updateStored<Attempt[]>(historyKey(paper.id), [], (h) => [...h, { at: st.end ?? 0, got: total, full }].slice(-20));
                restart();
              }}
            >
              清空，重新考一次
            </Button>
            {pages && (
              <Button asChild variant="ghost" size="sm">
                <Link href={`/gaokao/moni/${paper.id}/jiangping`}>整卷讲评与命题细目</Link>
              </Button>
            )}
            <Button asChild variant="ghost" size="sm">
              <Link href="/gaokao/cuoti">去错题本重做</Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/gaokao">回到高考专区</Link>
            </Button>
          </div>
        </div>
      </div>

      {history.length > 0 && (
        <div className="mt-4 rounded-xl border p-4 text-[15px]">
          <b>以前的成绩</b>
          <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1 tabular-nums text-muted-foreground">
            {history
              .slice(-6)
              .reverse()
              .map((h, i) => (
                <li key={i}>
                  {new Date(h.at).getMonth() + 1} 月 {new Date(h.at).getDate()} 日：{fmt(h.got)} / {h.full}
                </li>
              ))}
          </ul>
        </div>
      )}

      <h3 className="mt-8 text-xl font-bold">按考点看得分</h3>
      <p className="mt-1 text-[15px] text-muted-foreground">从得分率最低的考点排起；失分考点后面是对应的课，回去补最快。</p>
      <div className="mt-3 grid gap-2">
        {rows.map(([t, r]) => (
          <div key={t} className="grid grid-cols-[7.5em_minmax(0,1fr)_4.5em] items-center gap-3 text-[15px] sm:grid-cols-[9em_minmax(0,1fr)_5em]">
            <span className="truncate">{t}</span>
            <div>
              <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                <div className={cn("h-full rounded-full", r.got / r.full >= 0.8 ? "bg-ok" : r.got / r.full >= 0.5 ? "bg-prussian" : "bg-carmine")} style={{ width: `${(r.got / r.full) * 100}%` }} />
              </div>
              {r.got < r.full && (
                <div className="mt-0.5 flex flex-wrap gap-x-3 text-sm">
                  {[...r.lessons.entries()].map(([href, title]) => (
                    <Link key={href} href={href} className="text-prussian underline">
                      {title}
                    </Link>
                  ))}
                  {BANK_OF[paper.subject] && (
                    <Link href={`/gaokao/tiku/${BANK_OF[paper.subject]}#topic=${encodeURIComponent(t)}`} className="text-carmine underline">
                      题库里练这个考点
                    </Link>
                  )}
                </div>
              )}
            </div>
            <span className="text-right tabular-nums">
              {fmt(r.got)}/{r.full}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <h3 className="text-xl font-bold">逐题讲解</h3>
        <div className="flex gap-1.5">
          <Button variant="pill" size="sm" className="h-9" aria-pressed={filter === "lost"} onClick={() => setFilter("lost")}>
            只看失分题
          </Button>
          <Button variant="pill" size="sm" className="h-9" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
            全部
          </Button>
        </div>
      </div>
      <div className="mt-4 grid gap-4">
        {shown.map((q) => {
          const f = objPoints(q, paper.scheme);
          const g = scoreOf(q);
          const a = st.a[q.id];
          const isOpen = open[q.id] ?? q.type === "解答";
          return (
            <article key={q.id} className={cn("rounded-xl border p-4 sm:p-5", g === f ? "border-ok/60" : g > 0 ? "border-prussian/60" : "border-carmine/60")}>
              <div className="flex items-start justify-between gap-3">
                <Meta q={q} no={`${all.indexOf(q) + 1}.`} pts={f} />
                <span className={cn("shrink-0 font-semibold tabular-nums", g === f ? "text-ok" : g > 0 ? "text-prussian" : "text-carmine")}>
                  {fmt(g)} / {f}
                </span>
              </div>
              <RefLine q={q} />
              <Stem q={q} />
              {(q.type === "单选" || q.type === "多选") && <Options q={q} chosen={(a as number[]) ?? []} onToggle={() => {}} reveal disabled />}
              {q.type !== "解答" && (
                <p className="mt-2 text-[15px]">
                  你的答案：
                  <b>{q.type === "填空" ? ((a as string) || "（未作答）") : (a as number[])?.length ? letters(a as number[]) : "（未作答）"}</b>
                  <span className="ml-3">
                    正确答案：<b>{q.type === "填空" ? <Tex>{q.ansText ?? String(q.ans)}</Tex> : letters(q.answer ?? [])}</b>
                  </span>
                </p>
              )}
              {q.type === "解答" && (q.parts ?? []).some((p) => p.ans !== undefined) && (
                <p className="mt-2 text-[15px]">
                  {(q.parts ?? []).map((p, i) =>
                    p.ans === undefined ? null : (
                      <span key={i} className="mr-4 inline-block">
                        第（{i + 1}）问结果：{((a as string[]) ?? [])[i]?.trim() || "未填"}
                        {((a as string[]) ?? [])[i]?.trim() && (
                          <b className={checkNum((a as string[])[i], p.ans, p.tol, p.ansText) ? "ml-1 text-ok" : "ml-1 text-carmine"}>
                            {checkNum((a as string[])[i], p.ans, p.tol, p.ansText) ? "✓" : "✗"}
                          </b>
                        )}
                      </span>
                    ),
                  )}
                </p>
              )}
              <Button variant="outline" size="sm" className="mt-3" onClick={() => setOpen((o) => ({ ...o, [q.id]: !isOpen }))}>
                {isOpen ? "收起讲解" : "看讲解"}
              </Button>
              {isOpen && <Explain q={q} ticks={q.type === "解答" ? st.ticks[q.id] : undefined} onTick={q.type === "解答" ? (i, j) => tick(q, i, j) : undefined} />}
            </article>
          );
        })}
        {shown.length === 0 && <p className="text-muted-foreground">没有失分题。</p>}
      </div>
    </div>
  );
}
