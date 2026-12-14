import type { Metadata } from "next";
import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { Button } from "@/components/ui/button";
import { BANKS, PAPERS, typeCount } from "@/lessons/gaokao/bank";
import { MyProgress } from "@/lessons/gaokao/bank/progress";
import { PaperFitBadge, ProvincePanel } from "@/lessons/gaokao/bank/province-ui";
import { paperTagOfPaper } from "@/lessons/gaokao/bank/provinces";
import { BIO, CHEM, GEO, MATH, RJB, type Course } from "@/lib/curriculum";

export const metadata: Metadata = {
  title: "高考专区",
  description: "高考大题专题、原创题库（带讲解）和限时模拟卷：从课本上的一步题，走到考场上的综合题。",
};

const STEPS = [
  {
    n: "1",
    t: "大题专题",
    d: "每类大题一页：先看近年真题考了什么（只标出处），再从课本例题一级级爬到高考难度，每级都说清楚“比上一级多了什么”。",
    href: "#zhuanti",
  },
  {
    n: "2",
    t: "真题拆解",
    d: "把 2024–2026 年的重点题拆开：考了什么、说明了什么；再列出照着同一题型写的原创仿题，学完真题直接练。",
    href: "/gaokao/zhenti",
  },
  {
    n: "3",
    t: "题库",
    d: "按新高考题型写的原创题，按考点筛选。选择、填空当场判分；解答题给分步评分标准，看清每一分给在哪一步。",
    href: "#tiku",
  },
  {
    n: "4",
    t: "模拟卷",
    d: "整卷限时作答，交卷后自动判分，按考点算得分率，失分的考点直接链接回该补的课。每套卷另有命题细目表和逐题讲评。",
    href: "#moni",
  },
];

function topicBooks() {
  const pick = (course: Course, id: string) => course.books.find((b) => b.id === id)?.chapters.filter((c) => c.slug) ?? [];
  return [
    { subject: "物理", course: "rjb", chapters: pick(RJB, "wl-gk") },
    { subject: "数学", course: "math", chapters: pick(MATH, "sx-gk") },
    { subject: "化学", course: "chem", chapters: pick(CHEM, "hx-gk") },
    { subject: "生物", course: "bio", chapters: pick(BIO, "sw-gk") },
    { subject: "地理", course: "geo", chapters: pick(GEO, "dl-gk") },
  ];
}

export default function GaokaoHub() {
  const papers = Object.values(PAPERS);
  const banks = Object.values(BANKS);
  return (
    <>
      <Band>
        <h1 className="text-[clamp(36px,5.4vw,54px)] font-bold tracking-[-0.01em]">高考专区</h1>
        <p className="mt-3 max-w-[40em] text-lg text-muted-foreground">
          学的时候是一步一个公式，考的时候是几个知识点拧在一起。这里把课本和考场之间的路拆成四段：先看大题怎么从课本长出来，再拆真题、看我们照着题型出的仿题，然后在题库里按考点练，最后用整卷模拟检验。
        </p>
        <ol className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.n}>
              <Link href={s.href} className="block h-full rounded-xl border p-5 hover:bg-muted">
                <span className="grid size-9 place-items-center rounded-full bg-carmine font-bold text-white">{s.n}</span>
                <h2 className="mt-3 text-xl font-bold">{s.t}</h2>
                <p className="mt-1.5 text-[15px] text-muted-foreground">{s.d}</p>
              </Link>
            </li>
          ))}
        </ol>
      </Band>

      <Band ruled id="juanxing" className="scroll-mt-14">
        <BandTitle title="我考哪套卷" sub="各省用的高考试卷不一样：数学有新课标Ⅰ卷、Ⅱ卷和北京、天津、上海的自主命题卷，物理、化学、生物、地理多数省份自己出卷。选一下省份，模拟卷和题库会按你那套卷标注。只保存在这台设备的浏览器里。" />
        <ProvincePanel />
      </Band>

      <Band ruled>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <BandTitle title="我的进度" sub="题库进度和模拟卷成绩只保存在这台设备的浏览器里，换设备不会同步。" />
          </div>
          <Button asChild variant="outline">
            <Link href="/gaokao/cuoti">错题本</Link>
          </Button>
        </div>
        <div className="mt-4">
          <MyProgress banks={banks} papers={papers} />
        </div>
      </Band>

      <Band ruled id="moni" className="scroll-mt-14">
        <BandTitle title="模拟卷" sub="按新高考卷的题型、题量和分值命制，题目全部原创。可以中途离开，计时不停，回来接着做。" />
        {[...new Set(papers.map((p) => p.subject))].map((subject) => {
          const list = papers.filter((p) => p.subject === subject);
          return (
            <div key={subject} className="mt-6">
              <h3 className="text-lg font-semibold">
                {subject} <span className="font-normal text-muted-foreground">· {list.length} 套</span>
              </h3>
              <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {list.map((p) => {
                  const qs = p.sections.flatMap((x) => x.qs);
                  const total = qs.reduce((t, q) => t + (q.type === "单选" ? p.scheme.single : q.type === "多选" ? p.scheme.multi : q.type === "填空" ? p.scheme.blank : (q.parts ?? []).reduce((u, r) => u + r.pts, 0)), 0);
                  const focus = (/本卷[^。]*。/.exec(p.format)?.[0] ?? `${p.format.split("。")[0]}。`).replace(/^本卷/, "");
                  return (
                    <div key={p.id} className="flex flex-col rounded-xl border p-5">
                      <h4 className="text-xl font-bold">{p.title}</h4>
                      <PaperFitBadge tag={paperTagOfPaper(p)} subject={p.subject} />
                      <p className="mt-0.5 text-sm font-semibold tabular-nums">
                        {total} 分 · {p.minutes} 分钟 · {qs.length} 题
                      </p>
                      <p className="mt-2 text-[15px] text-muted-foreground">{focus}</p>
                      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                        <Button asChild variant="fire" size="sm">
                          <Link href={`/gaokao/moni/${p.id}`}>进入考场</Link>
                        </Button>
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/gaokao/moni/${p.id}/jiangping`}>讲评</Link>
                        </Button>
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/gaokao/moni/${p.id}/print`}>打印</Link>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </Band>

      <Band ruled id="tiku" className="scroll-mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <BandTitle title="题库" sub="原创题，按考点、题型筛选，每题有讲解和易错点。做错的题和模拟卷里失分的题会自动收进错题本。" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href="/gaokao/zujuan">随机组卷</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/gaokao/cuoti">打开错题本</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/gaokao/yicuo">易错点清单</Link>
            </Button>
          </div>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {banks.map((b) => {
            const topics = Array.from(new Set(b.qs.map((q) => q.topic)));
            return (
              <div key={b.id} className="flex flex-col rounded-xl border p-5 sm:p-6">
                <span className="text-sm font-medium text-muted-foreground">{b.subject}</span>
                <h3 className="text-2xl font-bold">{b.title}</h3>
                <p className="mt-1 font-semibold tabular-nums">
                  {b.qs.length} 题 · {typeCount(b.qs)}
                </p>
                <p className="mt-2 text-[15px] text-muted-foreground">考点：{topics.join("、")}</p>
                <Button asChild variant="outline" className="mt-4 self-start">
                  <Link href={`/gaokao/tiku/${b.id}`}>开始刷题</Link>
                </Button>
              </div>
            );
          })}
        </div>
      </Band>

      <Band ruled id="zhuanti" className="scroll-mt-14">
        <BandTitle title="大题专题" sub="每类大题一页：真题出处与考点、从课本到高考的三级台阶、互动图、按得分点批改的例题和原创练习。" />
        <div className="mt-6 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {topicBooks().map((g) => (
            <div key={g.subject}>
              <h3 className="border-b-2 border-foreground pb-1.5 text-xl font-bold">{g.subject}</h3>
              <ul className="mt-2 grid gap-1">
                {g.chapters.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/${g.course}/${c.slug}`} className="-mx-2 block rounded-md px-2 py-2 hover:bg-muted">
                      <span className="mr-2 text-sm text-muted-foreground">{c.no}</span>
                      <b className="font-semibold">{c.title}</b>
                      <span className="block text-sm text-muted-foreground">{c.interactive}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="题目从哪里来" />
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {[
            ["真题：只标出处", "真题受著作权保护。专题页只写年份、卷别、题号和考点，并链接到公开的原卷与解析页面，不转载原文。"],
            ["原创：参照题型", "题库和模拟卷的题全部是本站编写的。每题都写明参照了哪类题型、哪年哪卷的哪个位置，方便你对照真题去练。"],
            ["答案：程序复算", "每道题的数值答案都用程序重新算过一遍，解答题的评分标准按步骤给分，和阅卷的思路一致。发现错误欢迎指出。"],
          ].map(([t, d]) => (
            <div key={t} className="border-t-2 border-foreground pt-3">
              <h3 className="text-lg font-bold">{t}</h3>
              <p className="mt-1.5 text-[15px] text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </Band>
    </>
  );
}
