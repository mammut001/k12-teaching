"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { GEO } from "@/lib/curriculum";
import { fm } from "@/lib/utils";

import { ChoicePractice } from "../_kit";
import { DixingSim, type DxHandle } from "./sim";

/** A river delta: yearly sediment load Q (亿 t), share deposited at the mouth r, density of the deposit rho (t/m³), thickness h (m). */
type Ex = { name: string; Q: number; r: number; rho: number; h: number };
const EX: Ex[] = [
  { name: "某大河", Q: 8, r: 0.6, rho: 1.4, h: 12 },
  { name: "某河流", Q: 3, r: 0.5, rho: 1.3, h: 8 },
  { name: "某多沙河流", Q: 10, r: 0.4, rho: 1.5, h: 15 },
  { name: "某入海河流", Q: 5, r: 0.7, rho: 1.4, h: 10 },
];
const mass = (e: Ex) => e.Q * e.r; // 亿 t
const vol = (e: Ex) => mass(e) / e.rho; // 亿 m³
const area = (e: Ex) => (vol(e) * 1e8) / e.h / 1e6; // km²

const PARTS: PracticePart<Ex>[] = [
  {
    key: "m",
    label: () => "每年在河口沉积下来的泥沙",
    unit: "亿 t",
    answer: mass,
    hints: (e) => ["不是所有泥沙都留在河口，有一部分被海流带走了。", `沉积量 = 年输沙量 × 沉积比例 = ${e.Q} × ${e.r}。`],
    solution: (e) => `${e.Q} × ${e.r} = ${fm(mass(e))} 亿 t。`,
    diagnose: (x, e) => (near(x, e.Q) ? "这是全部输沙量，还要乘以沉积在河口的比例。" : null),
  },
  {
    key: "v",
    label: () => "这些泥沙沉积后的体积",
    unit: "亿 m³",
    answer: vol,
    hints: (e) => ["体积 = 质量 ÷ 密度。", `密度是每立方米 ${e.rho} 吨，所以 1 亿 t 泥沙约占 1 ÷ ${e.rho} 亿 m³。`],
    solution: (e) => `${fm(mass(e))} ÷ ${e.rho} ≈ ${fm(vol(e))} 亿 m³。`,
    diagnose: (x, e) => (near(x, mass(e) * e.rho) ? "质量要除以密度，不是乘。" : null),
  },
  {
    key: "a",
    label: () => "每年大约新增多少陆地面积",
    unit: "km²",
    answer: area,
    hints: (e) => ["把沉积物看成一块厚度均匀的“板”：面积 = 体积 ÷ 厚度。", `先换单位：${fm(vol(e))} 亿 m³ = ${fm(vol(e))}×10⁸ m³。`, "1 km² = 10⁶ m²。"],
    solution: (e) => `${fm(vol(e))}×10⁸ m³ ÷ ${e.h} m ≈ ${fm(area(e))}×10⁶ m²，即约 ${fm(area(e))} km²。`,
    diagnose: (x, e) => (near(x, area(e) * 100) || near(x, area(e) / 100) ? "单位换算差了 100 倍：1 亿 = 10⁸，1 km² = 10⁶ m²。" : near(x, vol(e) * e.h) ? "面积 = 体积 ÷ 厚度。" : null),
  },
];

export default function DixingLesson() {
  const sim = React.useRef<DxHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="地表形态的塑造：内力、外力与河流地貌"
        where={
          <>
            人教版 选择性必修 1 · 第二章 地表形态的塑造
            <br />
            塑造地表形态的力量 · 构造地貌的形成 · 河流地貌的发育
          </>
        }
        lede="山为什么有的是“拱起来的”，有的是“断出来的”？先用内力把水平岩层挤成褶皱、拉出断层，再让外力慢慢侵蚀，看背斜怎么从山岭变成谷地；然后看一条河怎样越流越弯；最后看三大类岩石怎样相互转化。"
      />
      <Band className="pt-0">
        <DixingSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "内力作用和外力作用",
              body: (
                <>
                  <p>内力作用：能量来自地球内部（主要是放射性元素衰变产生的热能），表现为地壳运动、岩浆活动、变质作用、地震，总趋势是使地表变得高低不平。</p>
                  <p>外力作用：能量主要来自太阳辐射，表现为风化、侵蚀、搬运、堆积，总趋势是削高填低，使地表趋于平坦。</p>
                </>
              ),
            },
            {
              title: "岩石圈物质循环",
              body: (
                <>
                  <Fx>岩浆 → 冷却凝固 → 岩浆岩</Fx>
                  <Fx>已有岩石 → 外力作用 → 沉积岩；→ 变质作用 → 变质岩</Fx>
                  <p>各类岩石在地下深处又可以重熔再生为岩浆。只有岩浆岩由岩浆直接形成；沉积岩有层理，常含化石。</p>
                </>
              ),
            },
            {
              title: "褶皱和断层",
              body: (
                <>
                  <p>褶皱：岩层受挤压发生弯曲。背斜岩层向上拱起，中间老、两翼新；向斜岩层向下弯曲，中间新、两翼老。判断背斜、向斜要看岩层的新老，不能只看地形。</p>
                  <p>断层：岩层断裂并沿断裂面发生明显位移。岩块相对上升形成地垒（块状山），相对下降形成地堑（谷地、低地）。</p>
                </>
              ),
            },
            {
              title: "河流地貌",
              body: (
                <>
                  <p>侵蚀地貌：上游以下切和溯源侵蚀为主，形成 V 形谷；中下游以侧蚀为主，凹岸侵蚀、凸岸堆积，河道变弯。</p>
                  <p>堆积地貌：河流出山口形成冲积扇；中下游形成河漫滩平原；入海口形成三角洲。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看" sub="先选一个答案，再按“在模拟里看”。" />
        <PredictQuiz
          verifyLabel="在模拟里看"
          items={[
            {
              q: "一个背斜刚形成时是山岭。经过很长时间的侵蚀，它可能变成",
              options: ["更高的山岭", "谷地", "平原，和向斜一样高", "高原"],
              answer: 1,
              explain: "背斜顶部受张力作用，岩石裂隙多、比较破碎，容易被侵蚀成谷地；向斜槽部受挤压，岩性坚硬，反而成山。这就是“地形倒置”。",
              verify: () => sim.current?.go({ mode: "fold", comp: 0.85, ero: 1 }),
            },
            {
              q: "河流弯道处，哪一岸被冲刷得更厉害？",
              options: ["凹岸（弯道外侧）", "凸岸（弯道内侧）", "两岸一样", "看是南岸还是北岸"],
              answer: 0,
              explain: "水流在惯性作用下冲向弯道外侧的凹岸，凹岸被侵蚀、水深；内侧凸岸水流慢，泥沙堆积成沙洲。",
              verify: () => sim.current?.go({ mode: "river", bend: 0.8 }),
            },
            {
              q: "石灰岩在高温高压下变成大理岩，这是",
              options: ["冷却凝固", "外力作用", "变质作用", "重熔再生"],
              answer: 2,
              explain: "已有的岩石在高温、高压下成分和结构发生变化，形成变质岩，这是变质作用。大理岩就是石灰岩变质形成的。",
              verify: () => sim.current?.go({ mode: "cycle", proc: "meta" }),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <ChoicePractice
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">判断题练习</h2>}
          sub="选错了会告诉你错在哪，可以再选；也可以先看提示。"
          items={[
            {
              q: "野外考察时发现，某处岩层中间新、两侧老，地表是一座山。这里的地质构造是",
              options: ["背斜", "向斜", "断层", "无法判断"],
              answer: 1,
              hint: "判断背斜和向斜，看的是岩层新老，不是地形。",
              why: "中间新、两翼老是向斜。向斜成山说明发生了地形倒置：槽部岩性坚硬，不易被侵蚀。",
              wrong: { 0: "背斜是中间老、两翼新。地形是山不能说明它是背斜。" },
              show: () => sim.current?.go({ mode: "fold", comp: 0.85, ero: 1 }),
            },
            {
              q: "在褶皱山区修建一条穿山隧道，一般最好选在",
              options: ["背斜", "向斜", "断层", "背斜和向斜之间的翼部"],
              answer: 0,
              why: "背斜岩层呈拱形，结构稳定，天然像一座拱桥，且不易储水，隧道不易渗水。",
              wrong: { 1: "向斜是储水构造，隧道顶部易渗水，甚至变成地下水渠道。", 2: "断层处岩石破碎，容易引起塌方、渗水，修隧道要避开。" },
              show: () => sim.current?.go({ mode: "fold", comp: 0.85, ero: 0 }),
            },
            {
              q: "石油、天然气通常储存在",
              options: ["背斜顶部", "向斜槽部", "断层裂隙", "岩浆岩中"],
              answer: 0,
              hint: "油气比水轻，会往哪里聚集？",
              why: "油气密度小，沿岩层向上运移，在背斜顶部聚集，上面的不透水岩层把它们封住，形成储油气构造。",
              wrong: { 1: "向斜槽部是地下水汇集的地方，是储水构造。" },
            },
            {
              q: "渭河平原、汾河谷地的形成，主要与哪种构造有关？",
              options: ["背斜", "向斜", "断层，岩块相对下降（地堑）", "断层，岩块相对上升（地垒）"],
              answer: 2,
              why: "两侧断层之间的岩块相对下降，形成谷地或低地，再被河流带来的泥沙填平成为平原。华山则是岩块相对上升形成的块状山。",
              wrong: { 3: "岩块相对上升形成的是块状山地，如华山、泰山。" },
              show: () => sim.current?.go({ mode: "fault", fault: "graben", thr: 0.8 }),
            },
            {
              q: "冲积扇一般分布在",
              options: ["河流的入海口", "河流出山口", "河流弯道的凹岸", "河流的源头"],
              answer: 1,
              why: "河流从山区流出，地势突然变缓、河道变宽，流速减慢，泥沙在山口外堆积成扇形，就是冲积扇。",
              wrong: { 0: "河流入海口处堆积形成的是三角洲。", 2: "凹岸以侵蚀为主，不是堆积。" },
            },
            {
              q: "在一条弯曲的河流上建港口，应该选在",
              options: ["凸岸，因为泥沙多", "凹岸，因为水深", "凸岸，因为水流急", "哪一岸都一样"],
              answer: 1,
              why: "凹岸受侵蚀，水深、靠岸方便，适合建港口；凸岸泥沙堆积、水浅，适合发展农业或建聚落。",
              wrong: { 0: "泥沙多恰恰是建港的不利条件：航道和码头会淤塞。", 2: "凸岸水流慢，所以才发生堆积。" },
              show: () => sim.current?.go({ mode: "river", bend: 0.7 }),
            },
            {
              q: "下列岩石中，最有可能找到古生物化石的是",
              options: ["花岗岩", "玄武岩", "石灰岩", "大理岩"],
              answer: 2,
              why: "化石保存在沉积岩里。石灰岩是沉积岩；花岗岩、玄武岩是岩浆岩，大理岩是变质岩。",
              wrong: { 3: "大理岩是石灰岩在高温高压下变质形成的，原来的化石一般被破坏了。" },
              show: () => sim.current?.go({ mode: "cycle", proc: "ext" }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：三角洲一年长多大</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{e.name}多年平均每年输送到河口的泥沙为 {e.Q} 亿吨，其中约 {Math.round(e.r * 100)}% 沉积在河口附近，其余被海流带走。沉积后的泥沙每立方米约 {e.rho} 吨，新增陆地处的沉积厚度平均约 {e.h} 米。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>这是一个估算模型：把一年的沉积物看成厚度均匀的一层。</li>
              <li>上游修水库、做好水土保持以后，输沙量减少，三角洲的增长会变慢，甚至被海浪侵蚀后退。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="dixing" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
