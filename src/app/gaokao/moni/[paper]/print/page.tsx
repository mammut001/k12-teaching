import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PAPERS } from "@/lessons/gaokao/bank";
import { FIGS } from "@/lessons/gaokao/bank/figures";
import { PrintButton } from "@/lessons/gaokao/bank/print-button";
import { Tex } from "@/lessons/gaokao/bank/tex";
import { objPoints, type Question } from "@/lessons/gaokao/bank/types";
import { asMetadata, pageHead } from "@/lib/page-meta";

export function generateStaticParams() {
  return Object.keys(PAPERS).map((paper) => ({ paper }));
}

export async function generateMetadata({ params }: PageProps<"/gaokao/moni/[paper]/print">): Promise<Metadata> {
  const head = pageHead(`/gaokao/moni/${(await params).paper}/print`);
  return head ? asMetadata(head) : {};
}

const L = "ABCDEFGH";

function Figure({ q }: { q: Question }) {
  const F = q.fig ? FIGS[q.fig] : undefined;
  return F ? (
    <div className="mx-auto my-2 w-[230px]">
      <F />
    </div>
  ) : null;
}

export default async function PrintPaper({ params }: PageProps<"/gaokao/moni/[paper]/print">) {
  const { paper } = await params;
  const p = PAPERS[paper];
  if (!p) notFound();
  const all = p.sections.flatMap((s) => s.qs);
  const total = all.reduce((s, q) => s + objPoints(q, p.scheme), 0);
  const numOf = (q: Question) => all.indexOf(q) + 1;
  return (
    <div className="mx-auto max-w-[820px] px-5 py-8 text-[15px] leading-relaxed print:max-w-none print:p-0 print:text-[12pt]">
      <div className="mb-6 flex flex-wrap items-center gap-3 print:hidden">
        <PrintButton />
        <Link href={`/gaokao/moni/${p.id}`} className="text-sm text-prussian underline">
          回到在线作答
        </Link>
        <Link href={`/gaokao/moni/${p.id}/jiangping`} className="text-sm text-prussian underline">
          讲评
        </Link>
        <span className="text-sm text-muted-foreground">打印时选“无页眉页脚”效果最好；参考答案在试卷后面另起一页。</span>
      </div>

      <header className="text-center">
        <h1 className="font-serif text-2xl font-bold">{p.title}</h1>
        <p className="mt-1 text-sm">
          {p.subject} · 满分 {total} 分 · 考试时间 {p.minutes} 分钟 · K12 互动讲义（全部题目为原创）
        </p>
      </header>
      <ol className="mt-3 list-decimal rounded border p-3 pl-8 text-[13px] print:border-black">
        <li>答卷前，考生务必将自己的姓名、班级填写在答题纸上。</li>
        <li>选择题选出答案后填在题号前的括号里；非选择题在空白处或另附答题纸作答，写出必要的文字说明、证明过程或演算步骤。</li>
        <li>考试结束后，对照卷末参考答案与评分标准自评，或回到网站在线作答，自动判分并生成考点报告。</li>
      </ol>

      {p.sections.map((s) => (
        <section key={s.title} className="mt-6">
          <h2 className="font-bold">
            {s.title}
            <span className="ml-2 font-normal">{s.note}</span>
          </h2>
          <div className="mt-2 grid gap-4">
            {s.qs.map((q) => {
              const n = numOf(q);
              return (
                <div key={q.id} className="break-inside-avoid">
                  <p>
                    {q.type !== "解答" && q.type !== "填空" && <span className="mr-1">（　　）</span>}
                    <b>{n}.</b> <Tex>{q.stem}</Tex>
                  </p>
                  <Figure q={q} />
                  {q.options && (
                    <div className={
                        (q.options ?? []).every((o) => o.length < 18)
                          ? "mt-1 grid grid-cols-2 gap-x-4 sm:grid-cols-4 print:grid-cols-4"
                          : (q.options ?? []).every((o) => o.length < 40)
                            ? "mt-1 grid gap-x-4 sm:grid-cols-2 print:grid-cols-2"
                            : "mt-1 grid gap-0.5"
                      }>
                      {q.options.map((o, i) => (
                        <p key={i}>
                          {L[i]}. <Tex>{o}</Tex>
                        </p>
                      ))}
                    </div>
                  )}
                  {q.parts?.map((pt, i) => (
                    <div key={i} className="mt-1">
                      <p>
                        <Tex>{pt.q}</Tex>
                      </p>
                      <div className="h-24 print:h-32" aria-hidden />
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <section className="mt-10 break-before-page border-t pt-6 print:border-0 print:pt-0">
        <h2 className="text-center font-serif text-xl font-bold">参考答案与评分标准</h2>
        <div className="mt-4 grid gap-3">
          {all.map((q, i) => (
            <div key={q.id} className="break-inside-avoid">
              <p>
                <b>{i + 1}.</b>{" "}
                {q.type === "单选" || q.type === "多选" ? (
                  <b>{(q.answer ?? []).map((x) => L[x]).join("")}</b>
                ) : q.type === "填空" ? (
                  <b>
                    <Tex>{q.ansText ?? String(q.ans)}</Tex>
                  </b>
                ) : null}
                <span className="ml-2 text-[13px] text-muted-foreground print:text-black">{q.ref}</span>
              </p>
              {q.type !== "解答" ? (
                <p className="text-[14px]">
                  <Tex>{q.explain.slice(0, 3).join(" ")}</Tex>
                </p>
              ) : (
                q.parts?.map((pt, j) => (
                  <div key={j} className="mt-1 text-[14px]">
                    <p>
                      <b>（{j + 1}）</b>
                      {pt.ansText && (
                        <>
                          答案：<Tex>{pt.ansText}</Tex>
                        </>
                      )}
                    </p>
                    <ul className="ml-4">
                      {pt.steps.map((st, k) => (
                        <li key={k}>
                          <span className="mr-1 font-semibold">[{st.pts} 分]</span>
                          <Tex>{st.text}</Tex>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
