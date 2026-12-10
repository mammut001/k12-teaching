"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { GEO } from "@/lib/curriculum";

import { ChoicePractice } from "../_kit";
import { FengdaiSim, type FdHandle } from "./sim";

export default function FengdaiLesson() {
  const sim = React.useRef<FdHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="大气的运动：风、气压带和风带"
        where={
          <>
            人教版 选择性必修 1 · 第三章 大气的运动
            <br />
            气压带和风带 · 气压带和风带对气候的影响
          </>
        }
        lede="风是怎么吹起来的？为什么近地面的风斜着穿过等压线，而高空的风和等压线平行？全球为什么会排出七个气压带、六个风带？它们随季节南北移动，地中海沿岸为什么就变得“夏干冬雨”？先看风的受力，再看三圈环流和气候。"
      />
      <Band className="pt-0">
        <FengdaiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "风的受力",
              body: (
                <>
                  <p>水平气压梯度力：垂直于等压线，由高压指向低压，是形成风的直接原因。等压线越密，力越大，风越大。</p>
                  <p>地转偏向力：始终与风向垂直，只改变风向、不改变风速；北半球向右偏，南半球向左偏，赤道上为零。</p>
                  <p>摩擦力：与风向相反，使风速减小。</p>
                </>
              ),
            },
            {
              title: "高空风和近地面风",
              body: (
                <>
                  <Fx>高空：气压梯度力 + 地转偏向力 → 风向与等压线平行</Fx>
                  <Fx>近地面：再加上摩擦力 → 风向与等压线斜交</Fx>
                  <p>摩擦越大（陆地比海洋大），风速越小，风向与等压线的夹角越大。</p>
                </>
              ),
            },
            {
              title: "三圈环流和七个气压带",
              body: (
                <>
                  <p>赤道受热最多，空气上升形成赤道低气压带；高空气流向两极流动，在 30° 附近堆积下沉，形成副热带高气压带；极地冷空气下沉，形成极地高气压带；在 60° 附近冷暖气流相遇抬升，形成副极地低气压带。</p>
                  <p>赤道低压和极地高压是热力原因形成的，副热带高压和副极地低压是动力原因形成的。</p>
                </>
              ),
            },
            {
              title: "六个风带和对气候的影响",
              body: (
                <>
                  <p>气压带之间是风带：0°～30° 信风带（北半球东北风、南半球东南风），30°～60° 盛行西风带，60°～90° 极地东风带。</p>
                  <p>气压带、风带随太阳直射点的移动而移动：北半球夏季北移，冬季南移。一个地方若一年中轮流受两种性质不同的气压带、风带控制，降水就会有明显的季节变化。</p>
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
              q: "北半球近地面，风向与等压线的关系是",
              options: ["垂直，从高压吹向低压", "平行", "斜交，从高压一侧斜吹向低压一侧，向右偏", "斜交，向左偏"],
              answer: 2,
              explain: "三个力共同作用：气压梯度力推着空气从高压往低压走，地转偏向力使它向右偏，摩擦力不让它偏到与等压线平行，所以斜穿等压线。",
              verify: () => sim.current?.go({ mode: "wind", alt: "low", hemi: "N", k: 0.7 }),
            },
            {
              q: "高空（不计摩擦），风最终会",
              options: ["垂直于等压线", "与等压线平行", "停下来", "绕着高压中心打转"],
              answer: 1,
              explain: "只有气压梯度力和地转偏向力。风越偏，地转偏向力越把它往回拉，最后两个力大小相等、方向相反，风向与等压线平行。",
              verify: () => sim.current?.go({ mode: "wind", alt: "high", hemi: "N" }),
            },
            {
              q: "地中海沿岸（约 35°N）夏季炎热干燥，是因为夏季受什么控制？",
              options: ["赤道低气压带", "盛行西风带", "副热带高气压带", "东北信风带"],
              answer: 2,
              explain: "北半球夏季气压带风带北移，副热带高气压带移到这里，盛行下沉气流，晴朗干燥。冬季南移后，受西风带控制，西风从海洋带来降水。",
              verify: () => sim.current?.go({ mode: "belts", season: "nsum", lat: 35 }),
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
              q: "同一幅等压线图上，等压线越密集的地方",
              options: ["气压越高", "风力越大", "风力越小", "气温越低"],
              answer: 1,
              hint: "等压线密，说明同样的距离上气压差得多。",
              why: "等压线越密，水平气压梯度越大，水平气压梯度力越大，风力越大。",
              wrong: { 0: "等压线的疏密表示气压变化的快慢，不表示气压的高低。" },
            },
            {
              q: "关于地转偏向力，下列说法正确的是",
              options: ["它使风速加快", "它的方向与风向垂直，只改变风向", "赤道上最大", "南北半球都向右偏"],
              answer: 1,
              why: "地转偏向力始终垂直于风向，只改变方向、不改变速度；赤道上为零，纬度越高越大；北半球右偏，南半球左偏。",
              wrong: { 2: "赤道上地转偏向力为零，向两极逐渐增大。", 3: "南半球向左偏。" },
              show: () => sim.current?.go({ mode: "wind", alt: "low", hemi: "S", k: 0.7 }),
            },
            {
              q: "下列气压带中，由热力原因形成的是",
              options: ["赤道低气压带", "副热带高气压带", "副极地低气压带", "三个都是动力原因形成的"],
              answer: 0,
              why: "赤道终年受热多，空气膨胀上升形成低压，是热力原因。副热带高压是高空气流堆积下沉形成的，副极地低压是冷暖气流相遇抬升形成的，都是动力原因。",
              wrong: { 1: "副热带高压是高空气流在 30° 附近堆积、下沉形成的，属于动力原因。", 2: "副极地低压是来自副高的暖气流和来自极地的冷气流相遇、暖空气被抬升形成的，属于动力原因。" },
            },
            {
              q: "南半球的信风是",
              options: ["东北风", "东南风", "西北风", "西南风"],
              answer: 1,
              hint: "气流从副热带高压吹向赤道低压，也就是向北吹。南半球向哪边偏？",
              why: "南半球的信风从副热带高压（30°S）吹向赤道，向北运动并向左偏，成为东南风。",
              wrong: { 0: "东北信风在北半球。", 2: "从高压吹向赤道，风不会从西边来。" },
              show: () => sim.current?.go({ mode: "belts", season: "eq", lat: -15 }),
            },
            {
              q: "非洲南部、南纬 10°～20° 的地区，一年中轮流受哪两种气压带、风带控制？",
              options: ["赤道低气压带和信风带", "副热带高气压带和西风带", "西风带和副极地低气压带", "信风带和极地东风带"],
              answer: 0,
              why: "这里是热带草原气候：南半球夏季（1 月前后）赤道低气压带南移到这里，形成湿季；冬季受东南信风控制，形成干季。",
              wrong: { 1: "副热带高压和西风带交替控制的是地中海气候，在 30°～40° 大陆西岸。" },
              show: () => sim.current?.go({ mode: "belts", season: "nwin", lat: -15 }),
            },
            {
              q: "西欧温带海洋性气候分布范围很广、深入内陆，主要原因是",
              options: ["终年受西风带影响，地势平坦，海洋湿润气流能深入内陆", "受季风影响", "受副热带高气压带控制", "受赤道低气压带控制"],
              answer: 0,
              why: "西欧位于 40°～60°N 大陆西岸，终年受来自大西洋的西风影响；平原广阔、海岸线曲折，湿润的西风能深入内陆，所以范围很大。",
              wrong: { 1: "季风气候主要在大陆东岸，如我国东部。" },
              show: () => sim.current?.go({ mode: "belts", season: "nwin", lat: 50 }),
            },
          ]}
        />
      </Band>

      <ChapterMap course={GEO} current="fengdai" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
