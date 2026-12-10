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
import { YuzhouSim, type YzHandle } from "./sim";

type Ex = { vp: number; vs: number; dt: number };
const EX: Ex[] = [
  { vp: 6, vs: 3.5, dt: 10 },
  { vp: 6, vs: 4, dt: 6 },
  { vp: 7, vs: 4, dt: 15 },
  { vp: 8, vs: 4.5, dt: 7 },
];
const D = (e: Ex) => (e.dt * e.vp * e.vs) / (e.vp - e.vs);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "d",
    label: () => "台站到震中的距离",
    unit: "km",
    answer: D,
    hints: (e) => [
      "两种波走的是同一段距离 D，只是速度不同。",
      `横波用时 D/${fm(e.vs)}，纵波用时 D/${fm(e.vp)}，两者之差就是记录到的时间差。`,
      `D/${fm(e.vs)} − D/${fm(e.vp)} = ${e.dt}，解出 D。`,
    ],
    solution: (e) => `D = ${e.dt} ÷ (1/${fm(e.vs)} − 1/${fm(e.vp)}) = ${fm(D(e))} km。`,
    diagnose: (x, e) => (near(x, e.dt * (e.vp - e.vs)) ? "这是用“速度差 × 时间差”算的。两种波不是同时出发、比谁快，而是走同样的距离、比谁先到。" : near(x, e.dt * e.vp) ? "这是纵波 " + e.dt + " 秒走的路程，没有用到横波。" : null),
  },
  {
    key: "tp",
    label: () => "纵波从震中传到台站用的时间",
    unit: "s",
    answer: (e) => D(e) / e.vp,
    hints: () => ["距离已经求出来了。", "时间 = 距离 ÷ 纵波速度。"],
    solution: (e) => `t = ${fm(D(e))} ÷ ${fm(e.vp)} = ${fm(D(e) / e.vp)} s。`,
  },
  {
    key: "ts",
    label: () => "横波从震中传到台站用的时间",
    unit: "s",
    answer: (e) => D(e) / e.vs,
    hints: (e) => ["也可以不用距离：横波比纵波晚到的就是那个时间差。", `纵波用时加上 ${e.dt} s。`],
    solution: (e) => `t = ${fm(D(e))} ÷ ${fm(e.vs)} = ${fm(D(e) / e.vs)} s，正好比纵波晚 ${e.dt} s。`,
  },
];

export default function YuzhouLesson() {
  const sim = React.useRef<YzHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="宇宙中的地球：地球的圈层结构"
        where={
          <>
            人教版 必修第一册 · 第一章 宇宙中的地球
            <br />
            地球的宇宙环境 · 太阳对地球的影响 · 地球的历史 · 地球的圈层结构
          </>
        }
        lede="没有人钻到过地心，我们对地球内部的了解几乎都来自地震波。纵波快、能穿过固体和液体；横波慢、只能穿过固体。拖动深度，看两种波的速度在哪里突变、横波在哪里消失，地球内部的圈层就是这样划分出来的。再切到“测算震中距”，用两种波的到达时间差算出地震离台站有多远。"
      />
      <Band className="pt-0">
        <YuzhouSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" sub="从宇宙看地球，再从地表看进地球内部。" />
        <ConceptCards
          items={[
            {
              title: "地球的宇宙环境",
              body: (
                <>
                  <p>天体之间相互吸引、相互绕转，组成天体系统。层次从小到大：地月系 → 太阳系 → 银河系 → 可观测宇宙。</p>
                  <p>地球是太阳系中一颗普通的行星，又是目前已知唯一存在生命的天体：日地距离适中，温度适宜；体积、质量适中，能吸引住大气；有液态水。</p>
                </>
              ),
            },
            {
              title: "太阳对地球的影响",
              body: (
                <>
                  <p>太阳辐射为地球提供光和热，是大气运动、水循环和生物活动的主要能量来源；煤、石油等化石能源也来自地质时期储存的太阳能。</p>
                  <p>太阳活动（黑子、耀斑、日冕物质抛射等）会扰动电离层，影响无线电短波通信；扰动地球磁场产生“磁暴”；在两极地区产生极光。</p>
                </>
              ),
            },
            {
              title: "地球的历史",
              body: (
                <>
                  <p>地层是具有时间顺序的层状岩石，一般下老上新；地层里的化石反映当时的生物和环境。</p>
                  <p>地质年代依次为前寒武纪、古生代、中生代、新生代。古生代海洋无脊椎动物、鱼类繁盛，后期出现两栖类和蕨类森林；中生代爬行动物（恐龙）繁盛、裸子植物繁茂；新生代哺乳动物和被子植物繁盛，出现人类。</p>
                </>
              ),
            },
            {
              title: "地球的圈层结构",
              body: (
                <>
                  <p>内部以莫霍面、古登堡面为界，分为地壳、地幔、地核；地核又分外核和内核。地壳和上地幔顶部（软流层以上）合称岩石圈。</p>
                  <p>外部圈层有大气圈、水圈、生物圈。生物圈占据大气圈的底部、水圈的全部和岩石圈的上部。</p>
                  <Fx>横波只能在固体中传播，纵波可以在固、液、气中传播</Fx>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再拖一拖" sub="先选一个答案，再按“在模拟里看”。" />
        <PredictQuiz
          verifyLabel="在模拟里看"
          items={[
            {
              q: "横波向下传到古登堡面以后，会怎样？",
              options: ["速度突然增大", "速度突然变慢", "完全消失", "速度不变"],
              answer: 2,
              explain: "横波不能在液体中传播，它在古登堡面以下消失，说明外核可能是液态或熔融状态。纵波速度在这里突然下降。",
              verify: () => sim.current?.go({ mode: "layers", depth: 2950 }),
            },
            {
              q: "地下 200 千米处位于哪一层？",
              options: ["地壳", "软流层", "外核", "内核"],
              answer: 1,
              explain: "软流层在上地幔上部，大约 80～400 千米处，一般认为是岩浆的发源地。地壳平均只有约 17 千米厚。",
              verify: () => sim.current?.go({ mode: "layers", depth: 200 }),
            },
            {
              q: "台站离震中越远，纵波和横波到达的时间差会怎样？",
              options: ["越大", "越小", "不变", "先大后小"],
              answer: 0,
              explain: "时间差 = D/v横 − D/v纵，与距离 D 成正比。所以从时间差能反推距离。",
              verify: () => sim.current?.go({ mode: "quake", dist: 320 }),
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
              q: "地震波向下经过莫霍面时，",
              options: ["纵波和横波的速度都明显增加", "横波消失，纵波速度下降", "纵波速度下降，横波速度增加", "两种波的速度都不变"],
              answer: 0,
              hint: "在模拟里把深度拖过 33 千米左右，看两条曲线。",
              why: "莫霍面上下，两种波的速度都突然增大，这是地壳和地幔的分界。",
              wrong: { 1: "这是古登堡面的特点，深度约 2900 千米。" },
              show: () => sim.current?.go({ mode: "layers", depth: 40 }),
            },
            {
              q: "岩石圈是指",
              options: ["地壳", "地壳和整个地幔", "地壳和上地幔顶部（软流层以上）", "软流层以上的全部地幔"],
              answer: 2,
              hint: "岩石圈由坚硬的岩石组成，软流层是熔融状态的。",
              why: "岩石圈包括地壳和上地幔顶部（软流层以上），都由坚硬的岩石组成。",
              wrong: { 0: "地壳只是岩石圈的一部分，下面还有上地幔顶部。", 1: "地幔大部分在软流层以下，不属于岩石圈。" },
            },
            {
              q: "在海上航行的船上，人们遇到海底发生的地震时会",
              options: ["先上下颠簸，后左右摇晃", "只感到上下颠簸", "只感到左右摇晃", "先左右摇晃，后上下颠簸"],
              answer: 1,
              hint: "海水是液体。哪种波能在液体里传播？",
              why: "横波不能在液体中传播，传到船上的只有纵波，所以只会上下颠簸。在陆地上则是先颠簸、后摇晃。",
              wrong: { 0: "这是陆地上的感觉。海水挡住了横波。" },
            },
            {
              q: "太阳活动增强时，可能出现的现象是",
              options: ["全球气温普遍升高 5 ℃ 以上", "无线电短波通信受到干扰甚至中断", "地球的公转速度加快", "全球各地都能看到极光"],
              answer: 1,
              hint: "太阳活动影响的是地球的高层大气（电离层）和磁场。",
              why: "耀斑等太阳活动增强时，会扰动电离层，影响无线电短波通信，还可能引起磁暴。",
              wrong: { 3: "极光出现在两极地区（高纬度），不是全球各地。" },
            },
            {
              q: "恐龙繁盛、裸子植物繁茂的地质年代是",
              options: ["前寒武纪", "古生代", "中生代", "新生代"],
              answer: 2,
              why: "中生代被称为“爬行动物的时代”，裸子植物繁茂；中生代末期恐龙灭绝。新生代是哺乳动物和被子植物的时代。",
              wrong: { 3: "新生代是哺乳动物的时代，人类也出现在新生代。" },
            },
            {
              q: "地球上存在生命，与下列哪项条件关系最密切？",
              options: ["地球是太阳系中体积最大的行星", "日地距离适中，地表温度适宜", "地球有一颗卫星", "地球自西向东自转"],
              answer: 1,
              why: "日地距离适中，使地球表面温度适宜，液态水能够存在；体积、质量适中，能吸引住大气。",
              wrong: { 0: "太阳系中体积最大的行星是木星，不是地球。" },
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：由时间差求震中距</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某次地震，纵波速度取 {fm(e.vp)} km/s，横波速度取 {fm(e.vs)} km/s。一个地震台站记录到横波比纵波晚到 {e.dt} s。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>做完一题，点“在模拟里看这道题”，上面的模拟会换成这一题的数据。</li>
              <li>波速是题目给定的近似值，真实地壳中的波速随岩石不同而变化。</li>
            </ul>
          }
          onComplete={(e) => sim.current?.go({ mode: "quake", vp: e.vp, vs: e.vs, dist: Math.round(D(e)) })}
        />
      </Band>

      <ChapterMap course={GEO} current="yuzhou" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
