"use client";

import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { ExamProblem, KeepPracticing, Ladder, Pitfalls, ScoreSteps, Sources, Tag } from "../../gaokao/kit";
import { GkJishuSim } from "./sim";

/** Vector P, insert I (both cut with EcoRⅠ); BamHⅠ in the vector b bp after the right junction, and in the insert s bp from its left end. */
type Ex = { P: number; I: number; b: number; s: number };
const EX: Ex[] = [
  { P: 4000, I: 1200, b: 400, s: 300 },
  { P: 3500, I: 1500, b: 500, s: 200 },
  { P: 5000, I: 800, b: 300, s: 100 },
  { P: 4500, I: 2000, b: 600, s: 500 },
];
const short = (x: number, tot: number) => Math.min(x, tot - x);
const ok = (v: number, w: number) => near(v, w, 0, 0.5);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "f",
    label: () => "正向插入的重组质粒用 BamHⅠ 完全酶切，较短片段的长度",
    unit: "bp",
    answer: (p) => short(p.I - p.s + p.b, p.P + p.I),
    check: ok,
    hints: (p) => [<>重组质粒共 {p.P + p.I} bp，有两个 BamHⅠ 切点，切成两段。</>, "两个切点之间：目的基因里切点到右端的那段 + 载体里切点到接口的那段。"],
    solution: (p) => (
      <>
        ({p.I} − {p.s}) + {p.b} = {p.I - p.s + p.b} bp，另一段 {p.P + p.I - (p.I - p.s + p.b)} bp；较短的是 {short(p.I - p.s + p.b, p.P + p.I)} bp。
      </>
    ),
  },
  {
    key: "r",
    label: () => "反向插入时，较短片段的长度",
    unit: "bp",
    answer: (p) => short(p.s + p.b, p.P + p.I),
    check: ok,
    hints: () => ["反向插入后，目的基因中的 BamHⅠ 切点离右侧接口只有 s bp。"],
    solution: (p) => (
      <>
        {p.s} + {p.b} = {p.s + p.b} bp。正接和反接得到的片段不同，就能区分方向。
      </>
    ),
    diagnose: (v, p) => (ok(v, p.I - p.s + p.b) ? "这是正接的结果，反接时目的基因倒过来了。" : null),
  },
  {
    key: "e",
    label: () => "自身环化的空载体用 BamHⅠ 酶切，得到的片段长度",
    unit: "bp",
    answer: (p) => p.P,
    check: ok,
    hints: () => ["空载体上只有一个 BamHⅠ 切点，环状 DNA 切一刀得到一条线性 DNA。"],
    solution: (p) => <>{p.P} bp（只有一条带）。</>,
  },
];

export default function GkJishu() {
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="生物高考专题五：生物技术与工程综合"
        where={
          <>
            高考大题专题 · 基因工程与细胞工程综合题（约 10–12 分）
            <br />
            用到：<Link className="underline" href="/bio/jiyin">限制酶与重组质粒</Link> · <Link className="underline" href="/bio/zuzhi">细胞工程</Link> · <Link className="underline" href="/bio/lunli">PCR</Link>
          </>
        }
        lede="生物技术大题越来越像“读实验记录”：给出限制酶切点和片段长度，问你重组质粒是正接、反接还是空载体；再接上细胞工程（核移植、胚胎移植）和检测（PCR、抗原—抗体杂交）。核心是会算“酶切后有哪些片段”。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年高考生物全国卷 第 6 题",
              what: "重组质粒的构建与鉴定：根据限制酶切点预测单酶切（含自身环化）和双酶切验证后的片段长度，区分正向、反向连接和自身环化。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742548.shtml",
              site: "教育部教育考试院：2026 年高考生物全国卷试题评析",
            },
            {
              title: "2026 年高考生物全国卷 第 34 题",
              what: "以奶牛品种改良为背景，考查基因工程和动物细胞工程的操作流程，并要求利用抗原—抗体结合设计实验，检测转基因奶牛乳腺中的目的蛋白。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742548.shtml",
              site: "同上评析",
            },
          ]}
          note="真题原文不转载，只写出处和考点；下面的题目是本站照着这一题型写的。"
        />
      </Band>

      <Band ruled>
        <BandTitle title="从课本到考题：三级台阶" />
        <Ladder
          rungs={[
            {
              level: "第一级 · 课本",
              kind: "原创",
              lesson: { href: "/bio/jiyin", title: "限制酶切割与重组质粒" },
              q: <>环状质粒上有 2 个 BamHⅠ 切点，完全酶切得到几个片段？线性 DNA 上有 2 个切点呢？</>,
              a: <>环状 2 个；线性 3 个。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "单酶切插入目的基因：会有空载体、正接、反接三种产物",
              q: <>只用 EcoRⅠ 切割载体和目的基因再连接，为什么筛选后还要鉴定插入方向？</>,
              a: <>两端黏性末端相同，目的基因可能反向插入（不能正确表达），载体也可能自身环化。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "改编",
              adds: "给出切点位置，算电泳条带；再接上转基因动物的培育和检测",
              q: <>见下面的完整大题。</>,
              a: <>画一个环，把所有切点按位置标上，相邻切点之间的距离就是片段长度。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="酶切电泳：正接、反接还是空载体" sub="换一种鉴定用的酶，比较三条泳道；再挑一个菌落判断它属于哪一种。" />
        <div className="mt-6">
          <GkJishuSim />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="综合仿 2026 年高考生物全国卷第 6 题（重组质粒酶切鉴定）和第 34 题（奶牛品种改良、抗原—抗体检测）的方向；数据与设问为本站原创"
          score={12}
          stem={
            <>
              为培育乳汁中含有某种药用蛋白 B 的奶牛，研究者用 EcoRⅠ 切割含 B 基因的 DNA 片段（1200 bp）和载体（4000 bp）后连接。载体上 EcoRⅠ 切点右侧 400 bp 处有一个 BamHⅠ 切点，B 基因左端起 300 bp 处也有一个 BamHⅠ 切点。
            </>
          }
          parts={[
            { text: "只用一种酶切割时，连接产物中可能出现哪些不需要的情况？", score: 2 },
            { text: "挑取菌落提取质粒，用 BamHⅠ 完全酶切后电泳。若为正向插入，会得到哪些长度的片段？若只得到一条 4000 bp 的带，说明什么？", score: 4 },
            { text: "为使 B 基因只在乳腺中表达，构建表达载体时应将 B 基因与什么调控序列连接？导入奶牛时，受体细胞通常选用什么细胞？", score: 3 },
            { text: "如何检测转基因奶牛的乳汁中是否含有蛋白 B？写出思路和预期结果。", score: 3 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>载体自身环化、目的基因自身环化、目的基因反向插入（任答两点）。</>, why: "根源是两端的黏性末端相同。" },
            { part: 2, pts: 2, text: <>正向插入：两个 BamHⅠ 切点相距 (1200 − 300) + 400 = 1300 bp，得到 1300 bp 和 3900 bp 两个片段。</> },
            { part: 2, pts: 2, text: <>只有 4000 bp 一条带，说明是没有插入目的基因、自身环化的空载体。</> },
            { part: 3, pts: 2, text: <>乳腺中特异表达的基因的启动子（等调控元件）。</>, why: "启动子决定基因在什么细胞里转录。" },
            { part: 3, pts: 1, text: <>受精卵（用显微注射法导入）。</> },
            { part: 4, pts: 3, text: <>用蛋白 B 制备的抗体与乳汁中提取的蛋白质进行抗原—抗体杂交；以普通奶牛的乳汁作对照。若转基因奶牛乳汁出现杂交带而对照没有，说明乳汁中含有蛋白 B。</> },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              算出电泳条带 <Tag kind="原创" />
            </h2>
          }
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：载体 {p.P} bp，目的基因 {p.I} bp，都用 EcoRⅠ 切割后连接。载体上 EcoRⅠ 切点（目的基因右侧接口）右侧 {p.b} bp 处有一个 BamHⅠ 切点；目的基因左端起 {p.s} bp 处有一个 BamHⅠ 切点（数据为示意）。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>画一个环：从目的基因左端接口开始，按顺序标出每个切点的位置。</li>
              <li>用两侧都有切点的酶（EcoRⅠ）或包含 EcoRⅠ 的双酶切，正接和反接的条带一样，分不出方向。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "环状 DNA 的片段数按线性 DNA 算（多算一段）。",
            "反向插入时仍按正向的位置算切点。",
            "认为“双酶切”一定能鉴定方向：若两个酶的切点都在接口处或对称位置，正、反接条带可能相同。",
            "乳腺生物反应器的启动子答成“任意启动子”或“终止子”。",
            "检测目的蛋白写成“DNA 分子杂交”（那是检测目的基因是否导入）。",
            "PCR 引物方向弄反：引物要与模板链的 3′ 端互补，子链从 5′ 向 3′ 延伸。",
          ]}
        />
      </Band>

      <KeepPracticing bank="bio" topic="生物技术与工程" />

      <ChapterMap course={BIO} current="gk-jishu" only={["sw-gk"]} title="生物高考大题专题" sub="每个专题：真题出处 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
