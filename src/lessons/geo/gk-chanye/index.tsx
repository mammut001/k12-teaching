"use client";

import Link from "next/link";
import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { GEO } from "@/lib/curriculum";
import { fm } from "@/lib/utils";

import { ExamProblem, KeepPracticing, Ladder, Pitfalls, ScoreSteps, Sources, Tag } from "../../gaokao/kit";
import { ChoicePractice } from "../_kit";
import { GkChanyeSim, type CyHandle } from "./sim";

/** Monthly wage w (元), monthly output per worker p (件) and freight to market f (元/件), on the coast (1) and inland (2). */
type Ex = { w1: number; p1: number; f1: number; w2: number; p2: number; f2: number };
const EX: Ex[] = [
  { w1: 7200, p1: 1200, f1: 0.5, w2: 4500, p2: 1000, f2: 1.2 },
  { w1: 8000, p1: 1600, f1: 0.4, w2: 5000, p2: 1250, f2: 1.0 },
  { w1: 6600, p1: 1100, f1: 0.6, w2: 4800, p2: 800, f2: 0.9 },
  { w1: 9000, p1: 1500, f1: 0.3, w2: 5400, p2: 1200, f2: 0.8 },
];
const c1 = (p: Ex) => p.w1 / p.p1 + p.f1;
const c2 = (p: Ex) => p.w2 / p.p2 + p.f2;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "c1",
    label: () => "沿海工厂每件产品的人工 + 运费",
    unit: "元/件",
    answer: c1,
    check: (v, w) => near(v, w, 0, 0.005),
    hints: (p) => [<>每件的人工 = 月工资 ÷ 每人每月产量 = {p.w1} ÷ {p.p1}。</>, "再加上每件运到市场的运费。"],
    solution: (p) => (
      <>
        {p.w1} ÷ {p.p1} + {p.f1} = {fm(p.w1 / p.p1)} + {p.f1} = {fm(c1(p))} 元/件。
      </>
    ),
    diagnose: (v, p) => (near(v, p.w1 / p.p1, 0, 0.005) ? "还要加上运费。" : null),
  },
  {
    key: "c2",
    label: () => "内地工厂每件产品的人工 + 运费",
    unit: "元/件",
    answer: c2,
    check: (v, w) => near(v, w, 0, 0.005),
    hints: (p) => [<>{p.w2} ÷ {p.p2}，再加运费 {p.f2}。</>],
    solution: (p) => (
      <>
        {p.w2} ÷ {p.p2} + {p.f2} = {fm(p.w2 / p.p2)} + {p.f2} = {fm(c2(p))} 元/件。
      </>
    ),
    diagnose: (v, p) => (near(v, p.w2 / p.p2, 0, 0.005) ? "内地离市场远，运费更高，别漏掉。" : near(v, p.w2 / p.p1 + p.f2, 0, 0.005) ? "内地工人的产量和沿海不同，要用内地的产量。" : null),
  },
  {
    key: "save",
    label: () => "每年 100 万件，迁到内地每年节省（更贵就填负数）",
    unit: "万元",
    answer: (p) => (c1(p) - c2(p)) * 100,
    check: (v, w) => near(v, w, 0, 0.5),
    hints: () => ["每件节省 = 沿海成本 − 内地成本。", "100 万件 × 每件节省（元）= 多少万元？"],
    solution: (p) => (
      <>
        ({fm(c1(p))} − {fm(c2(p))}) × 100 万件 = {fm((c1(p) - c2(p)) * 100)} 万元。
        {c1(p) < c2(p) && " 内地工资虽低，但产量低、运费高，算下来反而更贵：工资低不等于成本低。"}
      </>
    ),
    diagnose: (v, p) => (near(v, (p.w1 / p.p1 - p.w2 / p.p2) * 100, 0, 0.5) ? "只比了人工，没有算运费。" : near(v, -(c1(p) - c2(p)) * 100, 0, 0.5) ? "正负号反了：节省 = 沿海 − 内地。" : null),
  },
];

const ZHENTI = "https://www.eol.cn/news/yaowen/202606/t20260608_2742549.shtml";

export default function GkChanye() {
  const ref = React.useRef<CyHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="地理高考专题三：产业区位与发展道路"
        where={
          <>
            高考大题专题 · 产业类选择题组与综合题（约 14–22 分）
            <br />
            用到：<Link className="underline" href="/geo/quwei">产业区位因素</Link> · <Link className="underline" href="/geo/chanye">城市、产业与区域发展</Link> · <Link className="underline" href="/geo/quyu">区域与区域发展</Link>
          </>
        }
        lede="产业题是地理综合题的“主菜”。课本教的是一张区位因素清单；高考问的是一条链：这里为什么能发展起来、靠什么升级、为什么后来搬走一部分、给当地带来了什么。先看清“不同产业看重的东西不一样，而且会随时间变”。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年高考地理全国卷 第 1～3 题",
              what: "以河南郏县的铸铁锅产业为情境，考一个县怎样根据自身条件选择发展道路、靠技术实现升级，以及创新和参与制定标准的作用。",
              href: ZHENTI,
              site: "教育部教育考试院：2026 年高考地理全国卷试题评析",
            },
            {
              title: "2026 年高考地理全国卷 第 36 题",
              what: "以福建连城县庙前镇的棒球产业为情境，联系乡村振兴和两岸产业合作，设问层层递进：区位因素、国家战略的地理背景、产业结构的变化及原因、产业转移的影响。",
              href: ZHENTI,
              site: "教育部教育考试院：2026 年高考地理全国卷试题评析",
            },
          ]}
          note="真题原文不转载，只写出处和考点；下面的模型、数据和题目都是本站原创。"
        />
      </Band>

      <Band ruled>
        <BandTitle title="从课本到考题：三级台阶" />
        <Ladder
          rungs={[
            {
              level: "第一级 · 课本",
              kind: "原创",
              lesson: { href: "/geo/quwei", title: "产业区位因素" },
              q: <>服装加工厂最看重哪个区位因素？电解铝厂呢？</>,
              a: <>服装加工是劳动密集型，最看重廉价劳动力；电解铝耗电量极大，是动力导向型，最看重廉价能源。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "同一个产业链，不同环节分开布局；同一个地方，区位条件会随时间变化",
              q: <>某无人机企业把研发总部留在沿海大城市，却把组装工厂搬到中部县城。为什么？</>,
              a: <>研发是技术密集环节，需要人才和信息，留在大城市；组装是劳动密集环节，大城市工资、地价上涨后，迁到成本低、交通已改善的中部。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "改编",
              adds: "放进一个县的真实发展过程：起步 → 升级 → 定标准 → 带动乡村振兴",
              q: <>见下面的完整大题。</>,
              a: <>每一问都要从材料里找依据：材料写了什么条件，就答什么条件，不要背整张清单。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="区位是“加权打分”" sub="选一种产业，拖动时间，看三个地方的得分怎样此消彼长；关掉“修通高速公路和铁路”，看产业转移会推迟多久。" />
        <div className="mt-6">
          <GkChanyeSim ref={ref} />
        </div>
      </Band>

      <Band ruled>
        <ChoicePractice
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">用模型想一想</h2>}
          sub="每题都可以点“在模拟里看”。"
          items={[
            {
              q: <>按模型，第 20 年时，一家服装厂最适合布局在</>,
              options: ["沿海大城市", "中部县城", "西部能源基地", "三地都一样"],
              answer: 1,
              hint: "服装厂最看重什么？二十年后沿海这一项的得分怎样了？",
              why: <>沿海工资、地价持续上涨，劳动力和土地得分大降；中部县城劳动力仍较便宜，交通改善后与市场的联系也方便了。</>,
              show: () => ref.current?.go({ kind: "labor", year: 20, road: true }),
            },
            {
              q: <>一家电解铝厂最适合布局在</>,
              options: ["沿海大城市", "中部县城", "西部能源基地", "靠近铝土矿的任何地方"],
              answer: 2,
              hint: "电解铝成本里占比最大的是什么？",
              why: <>电解铝耗电量极大，属于动力导向型，靠近廉价、充足的能源（水电、风光电）布局。</>,
              wrong: { 3: "电解铝的原料是氧化铝，可以运输；电费才是决定性的成本。" },
              show: () => ref.current?.go({ kind: "energy", year: 10 }),
            },
            {
              q: <>即使到了第 20 年，芯片设计企业仍留在沿海大城市，主要是因为</>,
              options: ["那里工资最低", "技术和人才高度集中", "那里能源最便宜", "那里土地最多"],
              answer: 1,
              why: <>技术密集型产业的主导因素是科技和人才，大城市高校、科研机构和高技能人才集中，其他地方短期内难以替代。</>,
              show: () => ref.current?.go({ kind: "tech", year: 20 }),
            },
            {
              q: <>如果中西部的交通没有改善，劳动密集型产业向中部转移的时间会</>,
              options: ["提前", "推迟", "不变", "永远不会转移"],
              answer: 1,
              hint: "在模拟里关掉“修通高速公路和铁路”，看“最优地点变化”那一格。",
              why: <>交通差意味着运费高、与市场联系不便，中部的综合得分上升得慢，转移推迟（模型里从第 4 年推迟到第 6 年）。交通改善是承接产业转移的重要条件。</>,
              show: () => ref.current?.go({ kind: "labor", year: 6, road: false }),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="仿 2026 年高考地理全国卷第 1～3 题（县域传统产业的发展道路）与第 36 题（递进设问）的考查方向；情境与设问为本站原创"
          score={14}
          stem={
            <>
              我国江南某县（材料为虚构）有千年制陶历史，当地紫色陶土储量丰富。过去以家庭作坊烧制粗陶缸罐为主，产品附加值低，青壮年大量外出务工。近二十年来，当地引进电窑和 3D 打印制模技术，联合美术院校开发茶具、文创产品；龙头企业牵头制定了一项陶瓷茶具的团体标准；县里还把老窑址改造成陶艺研学基地，每年接待游客数十万人次。
            </>
          }
          parts={[
            { text: "分析该县制陶业最初发展起来的条件；", score: 4 },
            { text: "说明该县制陶业实现转型升级的主要途径；", score: 4 },
            { text: "说明龙头企业牵头制定标准对该县制陶业的意义；", score: 3 },
            { text: "分析制陶业的发展对该县乡村振兴的作用。", score: 3 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>当地陶土资源丰富，原料充足、成本低。</> },
            { part: 1, pts: 2, text: <>制陶历史悠久，传统技艺和熟练工人代代相传；本地市场对缸罐等日用品有需求。</>, why: "起步条件多是“资源 + 传统技艺”，材料里两样都写了。" },
            { part: 2, pts: 2, text: <>技术升级：引进电窑、3D 打印制模，提高效率和品质，减少污染。</> },
            { part: 2, pts: 2, text: <>产品升级：联合院校研发设计，由低附加值的粗陶转向茶具、文创等高附加值产品；产业融合：发展研学旅游。</> },
            { part: 3, pts: 3, text: <>掌握行业话语权，提升产品质量和品牌影响力（1 分）；规范生产，带动县内中小企业整体提升（1 分）；增强市场竞争力，扩大市场（1 分）。</> },
            { part: 4, pts: 3, text: <>提供就业岗位，吸引外出人员返乡（1 分）；增加居民收入，带动研学旅游、餐饮等服务业（1 分）；传承传统文化，提升县域知名度（1 分）。</> },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              产业转移的成本账 <Tag kind="原创" />
            </h2>
          }
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某服装企业考虑把工厂从沿海迁到内地。沿海工人月工资 {p.w1} 元、每人每月生产 {p.p1} 件，每件运到市场 {p.f1} 元；内地工人月工资 {p.w2} 元、每人每月生产 {p.p2} 件，每件运费 {p.f2} 元（数据为示意，只比较人工和运费）。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>每件人工 = 月工资 ÷ 人均月产量。</li>
              <li>工资低不等于成本低：还要看劳动效率和运费。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "背整张区位因素清单，不看材料，答了材料里根本没有的条件。",
            "只答“区位因素”，不答“对这个产业的作用”：例如写“交通便利”，不写“便于产品运往市场”。",
            "说转型升级只写“发展高新技术”，没有落到材料里的具体做法（设备、设计、品牌、标准、产业融合）。",
            "说产业转移的原因只写迁入地的优势，漏了迁出地成本上升（推力）。",
            "“影响”类问题只写好处，或者只写经济，漏了社会（就业、人口回流）和文化、环境方面。",
            "把“工资低”直接等同于“成本低”，忘了劳动效率和运费。",
          ]}
        />
      </Band>

      <KeepPracticing bank="geo" topic="产业区位" />

      <ChapterMap course={GEO} current="gk-chanye" only={["dl-gk"]} title="地理高考大题专题" sub="每个专题：考试怎么考 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
