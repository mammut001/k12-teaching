"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { RJB } from "@/lib/curriculum";
import { fm } from "@/lib/utils";

import { ExamProblem, Ladder, Pitfalls, ScoreSteps, Sources, Tag } from "../../gaokao/kit";
import { Breakdown, Done, G, Uses } from "../_gk";
import { GkLiSim, type LiHandle } from "./sim";

type Ex = { th: 37 | 53 | 30; mu1: number; mu1s: string; L: number; mu2: number };
const TRIG = { 37: [0.6, 0.8, "sin37° = 0.6，cos37° = 0.8"], 53: [0.8, 0.6, "sin53° = 0.8，cos53° = 0.6"], 30: [0.5, Math.sqrt(3) / 2, "sin30° = 0.5，cos30° = √3/2"] } as const;
const EX: Ex[] = [
  { th: 37, mu1: 0.25, mu1s: "0.25", L: 8, mu2: 0.5 },
  { th: 53, mu1: 0.5, mu1s: "0.5", L: 5, mu2: 0.25 },
  { th: 37, mu1: 0.5, mu1s: "0.5", L: 9, mu2: 0.2 },
  { th: 30, mu1: Math.sqrt(3) / 6, mu1s: "√3/6", L: 5, mu2: 0.25 },
];
const sc = (e: Ex) => TRIG[e.th];
const a1 = (e: Ex) => G * (sc(e)[0] - e.mu1 * sc(e)[1]);
const vB = (e: Ex) => Math.sqrt(2 * a1(e) * e.L);
const x2 = (e: Ex) => (vB(e) ** 2) / (2 * e.mu2 * G);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "a1",
    label: () => "物块在斜面上的加速度大小",
    unit: "m/s²",
    answer: a1,
    hints: (e) => [
      "先画受力：重力、支持力、沿斜面向上的滑动摩擦力（物块向下滑）。",
      `沿斜面方向：mg sinθ − μ₁mg cosθ = ma₁；质量会约掉。`,
      `a₁ = g(sinθ − μ₁cosθ) = 10 × (${sc(e)[0]} − ${e.mu1s} × ${fm(sc(e)[1])})。`,
    ],
    solution: (e) => `a₁ = 10 × (${sc(e)[0]} − ${fm(e.mu1 * sc(e)[1])}) = ${fm(a1(e))} m/s²。`,
    diagnose: (x, e) => {
      if (near(x, G * sc(e)[0])) return "这是 g sinθ：把摩擦力漏了。";
      if (near(x, G * (sc(e)[0] + e.mu1 * sc(e)[1]))) return "摩擦力方向反了：物块向下滑，摩擦力沿斜面向上，要减掉。";
      if (near(x, G * (sc(e)[0] - e.mu1 * sc(e)[0]))) return "支持力是 mg cosθ，不是 mg sinθ。";
      return null;
    },
  },
  {
    key: "vB",
    label: () => "物块到达斜面底端 B 时的速度大小",
    unit: "m/s",
    answer: vB,
    hints: (e) => ["从静止开始的匀加速运动，不知道时间，就用不含 t 的那个式子。", "v_B² = 2a₁L。", `v_B = √(2 × ${fm(a1(e))} × ${e.L})。`],
    solution: (e) => `v_B = √(2 × ${fm(a1(e))} × ${e.L}) = ${fm(vB(e))} m/s。`,
    diagnose: (x, e) => {
      if (near(x, 2 * a1(e) * e.L)) return "这是 v_B²，还要开方。";
      if (near(x, a1(e) * e.L)) return "公式是 v² = 2aL，不是 v = aL。";
      return null;
    },
  },
  {
    key: "x2",
    label: () => "物块在水平面上滑行的距离",
    unit: "m",
    answer: x2,
    hints: (e) => [
      "上一段的末速度 v_B 就是这一段的初速度。",
      `水平面上只有摩擦力使它减速：μ₂mg = ma₂，a₂ = ${fm(e.mu2 * G)} m/s²。`,
      "减速到零：x = v_B²/(2a₂)。",
    ],
    solution: (e) => `a₂ = μ₂g = ${fm(e.mu2 * G)} m/s²，x = ${fm(vB(e) ** 2)} ÷ ${fm(2 * e.mu2 * G)} = ${fm(x2(e))} m。`,
    diagnose: (x, e) => {
      if (near(x, (vB(e) ** 2) / (2 * e.mu1 * G))) return "水平面上要用 μ₂，不是斜面的 μ₁。";
      if (near(x, (vB(e) ** 2) / (e.mu2 * G))) return "x = v²/(2a)，漏了 2。";
      return null;
    },
  },
];

export default function GkLi() {
  const sim = React.useRef<LiHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="高考专题一：运动与力（多过程）"
        where={
          <>
            高考大题专题 · 力学计算题的第一道常是它（约 10–14 分）
            <br />
            <Uses items={[["yunbiansu", "匀变速直线运动的研究"], ["li", "相互作用——力"], ["niudun", "运动和力的关系"]]} />
          </>
        }
        lede="课本上一道题只有一个过程、一个加速度。高考题把几段接起来：斜面上一段，水平面上一段，被推回去再冲上斜面又一段。每段重新受力分析、换一个加速度，上一段的末速度就是下一段的初速度。抓住这一句，多过程题就是几道课本题排成一队。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2025 年高考物理全国卷 第 14 题",
              what: "以 CR450 动车组的运动为情境，考查匀变速直线运动：必修一第二章那几个公式，放进真实列车的加速、减速里。",
              href: "https://www.thepaper.cn/newsDetail_forward_30950161",
              site: "澎湃新闻：2025 年高考理综全国卷试题解析",
            },
            {
              title: "2024 年高考全国甲卷 第 22 题",
              what: "电梯里超重、失重的演示实验：读懂仪器示数，用牛顿第二定律解释。对应必修一第四章。",
              href: "https://m.thepaper.cn/newsDetail_forward_27674055",
              site: "澎湃新闻：教育部考试院专家评 2024 年理综全国卷",
            },
            {
              title: "2026 年高考物理全国卷 第 16 题",
              what: "以体操吊环为情境，考查力的合成与分解。对应必修一第三章：平行四边形定则、正交分解。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742546.shtml",
              site: "中国教育在线：教育部教育考试院 2026 年物理全国卷试题评析",
            },
          ]}
        />
        <p className="mt-4 text-[15px]">这三道都是选择题或实验题，各考一课。计算题把这几课接成一串。下面从你在课里做过的例题开始，一级一级走上去。</p>
      </Band>

      <Band ruled>
        <BandTitle title="从课本到考题：四级台阶" sub="每一级只比上一级多一件事。" />
        <Ladder
          rungs={[
            {
              level: "第一级 · 课本",
              kind: "原创",
              lesson: { href: "/rjb/yunbiansu", title: "匀变速直线运动的研究" },
              q: (
                <>
                  <Done slug="yunbiansu" title="匀变速直线运动的研究" n="第 1 题第（3）问" />
                  汽车以 20 m/s 行驶，刹车后做匀减速直线运动，加速度大小 5 m/s²。求刹车后 6 s 内的位移。
                </>
              ),
              a: <>先算停下用的时间：t = v₀/a = 4 s，比 6 s 短，后 2 s 车已经停了。x = v₀²/(2a) = 40 m，不是把 6 s 直接代进去得到的 30 m。多过程题的第一个习惯就在这里：先弄清这一段运动什么时候结束。</>,
            },
            {
              level: "第二级 · 课本",
              kind: "原创",
              lesson: { href: "/rjb/li", title: "相互作用——力" },
              adds: "力不在一条直线上，要正交分解",
              q: (
                <>
                  <Done slug="li" title="相互作用——力" n="第 1 题" />
                  质量 2 kg 的物块静止在倾角 37° 的斜面上，求重力沿斜面的分力和斜面对它的支持力。（sin37° = 0.6，cos37° = 0.8，g 取 10 m/s²）
                </>
              ),
              a: <>沿斜面向下的分力 mg sin37° = 12 N；垂直斜面方向平衡，支持力 N = mg cos37° = 16 N。</>,
            },
            {
              level: "第三级 · 变式",
              kind: "原创",
              lesson: { href: "/rjb/niudun", title: "运动和力的关系" },
              adds: "物块不再静止：合力不为零，用牛顿第二定律把“力”换成“加速度”",
              q: <>同一个物块，若与斜面间的动摩擦因数 μ = 0.5，它会下滑吗？下滑的加速度多大？</>,
              a: <>最大静摩擦力 μN = 8 N，小于下滑分力 12 N，会下滑。下滑时摩擦力沿斜面向上：ma = 12 N − 8 N = 4 N，a = 2 m/s²。</>,
            },
            {
              level: "第四级 · 高考",
              kind: "原创",
              adds: "几段过程接起来：上一段的末速度是下一段的初速度；每换一个面、每改一次运动方向，都重新受力分析",
              q: <>这个物块从长 4 m 的斜面顶端滑下，进入 μ₂ = 0.4 的水平面，停下后又被推回 B 点、冲上斜面。每一段的速度、距离、时间各是多少？</>,
              a: <>见下面的完整大题。a₁ = 2 m/s²，v_B = 4 m/s；水平面上滑 2 m，共用 3 s；推回 B 点时 4 m/s，冲上斜面 0.8 m，停不住，又滑下来。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="动起来看每一段" sub="先按大题数据播放，再切到第（3）问。v–t 图上每一段直线就是一个过程，斜率是这一段的加速度，正负号是方向。" />
        <div className="mt-6">
          <GkLiSim ref={sim} />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="原创"
          from="本站原创，按高考力学计算题常见的“斜面＋水平面”多过程结构编写"
          score={14}
          stem={<>如图，倾角 θ = 37° 的斜面 AB 长 L = 4 m，底端 B 与粗糙水平面平滑连接。质量 m = 2 kg 的物块从 A 点由静止释放，它与斜面间的动摩擦因数 μ₁ = 0.5，与水平面间的动摩擦因数 μ₂ = 0.4。取 g = 10 m/s²，sin37° = 0.6，cos37° = 0.8，最大静摩擦力等于滑动摩擦力。</>}
          parts={[
            { text: "求物块在斜面上的加速度大小 a₁ 和到达 B 点时的速度大小 v_B；", score: 4 },
            { text: "求物块在水平面上滑行的距离 x，以及从 A 点出发到停下所用的总时间 t；", score: 4 },
            { text: "物块停下后，对它施加水平向左（指向 B）的恒力 F = 16 N，到达 B 点时撤去 F。求物块沿斜面上滑的最大距离 s，并判断它能否停在斜面上。", score: 6 },
          ]}
        />
        <Breakdown
          rows={[
            { part: "（1）", law: "斜面上正交分解，mg sinθ − μ₁mg cosθ = ma₁", from: [["li", "相互作用——力"], ["niudun", "运动和力的关系"]] },
            { part: "（1）", law: "从静止匀加速，不知道时间：v_B² = 2a₁L", from: [["yunbiansu", "匀变速直线运动的研究"]] },
            { part: "（2）", law: "水平面上 μ₂mg = ma₂，减速到零（刹车模型）", from: [["niudun", "运动和力的关系"], ["yunbiansu", "匀变速直线运动的研究"]] },
            { part: "（3）", law: "F − μ₂mg = ma₃；上滑时摩擦力改为沿斜面向下", from: [["niudun", "运动和力的关系"], ["li", "相互作用——力"]] },
            { part: "（3）", law: "能否静止：比较 mg sinθ 和最大静摩擦力 μ₁mg cosθ（临界 tanθ = μ）", from: [["li", "相互作用——力"]] },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>斜面上，摩擦力沿斜面向上：mg sinθ − μ₁mg cosθ = ma₁。</>, why: "这就是第三级台阶。物块向下滑，所以摩擦力沿斜面向上。" },
            { part: 1, pts: 1, text: <>解得 a₁ = g(sinθ − μ₁cosθ) = 2 m/s²。</> },
            { part: 1, pts: 1, text: <>由 v_B² = 2a₁L，得 v_B = 4 m/s。</> },
            { part: 2, pts: 1, text: <>水平面上 μ₂mg = ma₂，a₂ = 4 m/s²。</> },
            { part: 2, pts: 1, text: <>x = v_B²/(2a₂) = 2 m。</> },
            { part: 2, pts: 1, text: <>斜面上 t₁ = v_B/a₁ = 2 s，水平面上 t₂ = v_B/a₂ = 1 s。</>, why: "在模拟的 v–t 图上看：两段直线，拐点在 B，拐点的时刻就是 t₁。" },
            { part: 2, pts: 1, text: <>t = t₁ + t₂ = 3 s。</> },
            { part: 3, pts: 1, text: <>推回过程：F − μ₂mg = ma₃，a₃ = (16 − 8)/2 = 4 m/s²。</> },
            { part: 3, pts: 1, text: <>从停下处到 B 点距离仍为 2 m：v_B′² = 2a₃x，v_B′ = 4 m/s。</> },
            { part: 3, pts: 2, text: <>上滑时摩擦力沿斜面向下：mg sinθ + μ₁mg cosθ = ma₄，a₄ = 10 m/s²。</>, why: "最容易丢的 2 分：运动方向变了，摩擦力方向跟着变，加速度从 2 变成 10。" },
            { part: 3, pts: 1, text: <>s = v_B′²/(2a₄) = 0.8 m。</> },
            { part: 3, pts: 1, text: <>到最高点时，mg sinθ = 12 N &gt; μ₁mg cosθ = 8 N，物块不能停在斜面上，会再滑下来。</>, why: "和第二、三级台阶比较的是同一对力。" },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              换一组数据再做一遍 <Tag kind="原创" />
            </h2>
          }
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：物块从倾角 {e.th}°、长 {e.L} m 的斜面顶端由静止滑下，与斜面间的动摩擦因数为 {e.mu1s}；滑到底端后进入水平面，与水平面间的动摩擦因数为 {e.mu2}。g 取 10 m/s²，{sc(e)[2]}。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>做完一题，点“在模拟里看这道题”，上面的模拟会换成这一题的数据，对照 v–t 图检查。</li>
              <li>结果保留两位小数即可。</li>
            </ul>
          }
          onComplete={(e) => sim.current?.go({ th: e.th, mu1: e.mu1, mu2: e.mu2, L: e.L, push: false })}
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "刹车、滑行类问题不先算停下的时间，直接把题目给的时间代进公式。",
            "斜面上的支持力写成 mg，或者把 sinθ 和 cosθ 用反。",
            "物块沿斜面向上运动时，摩擦力仍画成沿斜面向上。摩擦力阻碍相对运动，方向跟着运动方向变。",
            "多过程只列一个加速度。每换一个接触面、每改一次运动方向，都要重新受力分析。",
            "求总时间时漏掉某一段，或者把撤去 F 之后的那段也按有 F 计算。",
            "判断能否静止只看速度为零，不比较下滑分力和最大静摩擦力。",
          ]}
        />
      </Band>

      <ChapterMap course={RJB} current="gk-li" only={["wl-gk"]} title="高考大题专题" sub="每个专题：真题出处 → 从课本例题走上去的台阶 → 互动模拟 → 按得分点批改 → 原创练习。" />
    </>
  );
}
