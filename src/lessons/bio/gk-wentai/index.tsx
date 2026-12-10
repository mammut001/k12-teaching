"use client";

import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { ExamProblem, KeepPracticing, Ladder, Pitfalls, ScoreSteps, Sources, Tag } from "../../gaokao/kit";
import { GkWentaiSim } from "./sim";

/** Reflex arc: afferent d1 m at v1 m/s, efferent d2 m at v2 m/s, n synapses each ts ms; measured total T ms. Illustrative. */
type Ex = { d1: number; v1: number; d2: number; v2: number; n: number; ts: number; T: number };
const EX: Ex[] = [
  { d1: 0.8, v1: 40, d2: 1.0, v2: 50, n: 3, ts: 0.5, T: 42 },
  { d1: 0.6, v1: 60, d2: 0.9, v2: 45, n: 2, ts: 0.7, T: 32.8 },
  { d1: 1.2, v1: 80, d2: 1.2, v2: 60, n: 3, ts: 0.6, T: 37.4 },
  { d1: 0.5, v1: 50, d2: 0.75, v2: 50, n: 1, ts: 0.8, T: 27.4 },
];
const ms = (d: number, v: number) => (d / v) * 1000;
const r2 = (x: number) => Math.round(x * 100) / 100;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "a",
    label: () => "兴奋在传入神经上传导所用的时间",
    unit: "ms",
    answer: (p) => ms(p.d1, p.v1),
    check: (v, w) => near(v, w, 0.005, 0.05),
    hints: () => ["时间 = 距离 ÷ 速度；1 s = 1000 ms。"],
    solution: (p) => (
      <>
        {p.d1} ÷ {p.v1} = {r2(p.d1 / p.v1)} s = {r2(ms(p.d1, p.v1))} ms。
      </>
    ),
    diagnose: (v, p) => (near(v, p.d1 / p.v1, 0.005, 0.0005) ? "单位换算：秒要乘 1000 变成毫秒。" : null),
  },
  {
    key: "b",
    label: (p) => <>反射弧中共有 {p.n} 个突触，每个突触延搁 {p.ts} ms，兴奋从感受器传到效应器共需多少时间（不计感受器和效应器本身）</>,
    unit: "ms",
    answer: (p) => ms(p.d1, p.v1) + ms(p.d2, p.v2) + p.n * p.ts,
    check: (v, w) => near(v, w, 0.005, 0.05),
    hints: () => ["总时间 = 传入神经 + 传出神经上的传导时间 + 所有突触的延搁。"],
    solution: (p) => (
      <>
        {r2(ms(p.d1, p.v1))} + {r2(ms(p.d2, p.v2))} + {p.n} × {p.ts} = {r2(ms(p.d1, p.v1) + ms(p.d2, p.v2) + p.n * p.ts)} ms。
      </>
    ),
  },
  {
    key: "c",
    label: (p) => <>另一条反射弧的传入、传出神经与上面相同，实际测得时间为 {p.T} ms，推测其中有几个突触</>,
    unit: "个",
    answer: (p) => (p.T - ms(p.d1, p.v1) - ms(p.d2, p.v2)) / p.ts,
    check: (v, w) => near(v, w, 0, 0.05),
    hints: () => ["先减去神经纤维上的传导时间，剩下的都是突触延搁。"],
    solution: (p) => (
      <>
        ({p.T} − {r2(ms(p.d1, p.v1) + ms(p.d2, p.v2))}) ÷ {p.ts} = {r2((p.T - ms(p.d1, p.v1) - ms(p.d2, p.v2)) / p.ts)} 个。突触越多，反射所需时间越长。
      </>
    ),
  },
];

export default function GkWentai() {
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="生物高考专题三：稳态与调节综合"
        where={
          <>
            高考大题专题 · 神经—体液—免疫调节综合题（约 10–12 分）
            <br />
            用到：<Link className="underline" href="/bio/shenjing">兴奋的传导与传递</Link> · <Link className="underline" href="/bio/xuetang">血糖调节</Link> · <Link className="underline" href="/bio/mianyi">免疫调节</Link>
          </>
        }
        lede="调节题考的是“一条链”：刺激 → 感受器 → 神经中枢（常常是下丘脑）→ 激素 → 靶器官 → 结果，再加上负反馈。把下丘脑—垂体—甲状腺这条轴吃透，肾上腺皮质、性腺的分级调节都是同一个模子。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年高考生物全国卷 第 2 题",
              what: "以牧民用歌声安抚分娩母畜为情境，考查分娩应激中神经调节与激素调节的协调。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742548.shtml",
              site: "教育部教育考试院：2026 年高考生物全国卷试题评析",
            },
            {
              title: "2026 年高考生物全国卷 第 4 题",
              what: "比较钙通道与钙泵，考查通道蛋白与载体蛋白、协助扩散与主动运输的区别。",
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
              lesson: { href: "/bio/xuetang", title: "血糖调节" },
              q: <>甲状腺激素分泌过多时，TRH 和 TSH 的分泌会怎样变化？这种调节方式叫什么？</>,
              a: <>都减少。甲状腺激素抑制下丘脑和垂体的分泌，属于负反馈调节。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "给一个“异常”：缺碘、切除某个腺体、注射激素，要推出三种激素各自怎样变",
              q: <>长期缺碘的人甲状腺肿大，原因是什么？</>,
              a: <>甲状腺激素合成不足 → 对下丘脑、垂体的抑制减弱 → TRH、TSH 增多 → TSH 持续促进甲状腺增生。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "改编",
              adds: "放进真实情境：一个刺激同时引起神经调节和激素调节，问结构基础、激素来源、调节方式和实验验证",
              q: <>见下面的完整大题。</>,
              a: <>先分清“哪一段是神经、哪一段是激素”，再分别回答结构、信号分子和特点。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="分级调节与负反馈" sub="选一种情况，看 TRH、TSH 和甲状腺激素各怎样变化。" />
        <div className="mt-6">
          <GkWentaiSim />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="仿 2026 年高考生物全国卷第 2 题的情境方向（分娩应激中的神经调节与激素调节）；改写为非选择题，设问为本站原创"
          score={12}
          stem={
            <>
              母羊分娩时受到惊吓会出现应激：心跳加快、血糖升高，分娩进程变慢。牧民在母羊分娩前后哼唱熟悉的歌谣，能使母羊安静下来；母羊多次在听到歌声时被挤奶后，一听到歌声就开始排乳。
            </>
          }
          parts={[
            { text: "“一听到歌声就开始排乳”属于哪种反射？与生来就有的排乳反射相比，它的神经中枢有什么不同？", score: 3 },
            { text: "排乳与催产素有关。催产素由下丘脑合成、经垂体释放。催产素怎样到达乳腺？与神经调节相比，这种调节方式有哪些特点？（答两点）", score: 3 },
            { text: "惊吓时，交感神经兴奋使肾上腺髓质分泌肾上腺素增多，心跳加快、血糖升高。这一过程属于哪种调节方式？肾上腺素升高血糖的作用与哪种胰岛激素相协同？", score: 3 },
            { text: "应激时，下丘脑—垂体—肾上腺皮质轴使糖皮质激素增多。若给母羊注射较多糖皮质激素，血液中促肾上腺皮质激素会怎样变化？说明理由。", score: 3 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 1, text: <>条件反射。</> },
            { part: 1, pts: 2, text: <>条件反射需要大脑皮层参与（建立在非条件反射的基础上，经过学习形成）；生来就有的排乳反射是非条件反射，神经中枢在大脑皮层以下。</> },
            { part: 2, pts: 1, text: <>通过体液（血液）运输到全身，作用于乳腺细胞上的受体。</> },
            { part: 2, pts: 2, text: <>与神经调节相比：反应速度较缓慢、作用范围较广泛、作用时间比较长（任答两点）。</> },
            { part: 3, pts: 2, text: <>神经—体液调节（交感神经直接支配肾上腺髓质，肾上腺髓质分泌的激素再经体液运输起作用）。</>, why: "只答“神经调节”或“体液调节”都不全。" },
            { part: 3, pts: 1, text: <>胰高血糖素。</> },
            { part: 4, pts: 3, text: <>减少。糖皮质激素增多，通过负反馈抑制下丘脑和垂体的分泌，促肾上腺皮质激素释放激素和促肾上腺皮质激素都减少。</>, why: "与下丘脑—垂体—甲状腺轴的道理完全相同，可以用上面的模拟类比。" },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              反射弧上的时间 <Tag kind="原创" />
            </h2>
          }
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某反射弧的传入神经长 {p.d1} m、传导速度 {p.v1} m/s，传出神经长 {p.d2} m、传导速度 {p.v2} m/s（数据为示意）。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>兴奋在神经纤维上传导快，在突触处有延搁；反射弧中突触越多，反射越慢。</li>
              <li>注意 m/s 与 ms 的换算。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "把“下丘脑分泌、垂体释放”的激素（如抗利尿激素、催产素）说成由垂体合成。",
            "调节方式只写“神经调节”，漏掉后面的激素作用（应为神经—体液调节）。",
            "负反馈只说“甲状腺激素减少”，没有说清抑制的是下丘脑和垂体。",
            "条件反射与非条件反射的区别只写“后天形成”，没写神经中枢是否需要大脑皮层。",
            "答“激素调节的特点”时写成“作用迅速、准确”（那是神经调节）。",
            "通道蛋白与载体蛋白混淆：通道蛋白运输时不与物质结合，载体蛋白要与物质结合并发生构象变化。",
          ]}
        />
      </Band>

      <KeepPracticing bank="bio" topic="稳态与调节" />

      <ChapterMap course={BIO} current="gk-wentai" only={["sw-gk"]} title="生物高考大题专题" sub="每个专题：真题出处 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
