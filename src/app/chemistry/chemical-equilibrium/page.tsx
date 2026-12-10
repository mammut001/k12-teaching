import type { Metadata } from "next";
import Link from "next/link";

import { EquilibriumLesson } from "@/components/chemistry/equilibrium/EquilibriumLesson";
import { ChapterMap } from "@/components/chemistry/lesson/ChapterMap";

export const metadata: Metadata = {
  title: "化学平衡的移动",
  description:
    "人教版选择性必修 1 第二章：在注射器里改变 NO₂ ⇌ N₂O₄ 的温度、体积和浓度，同步看浓度–时间图和速率–时间图，用 Q 与 K 判断平衡移动方向。",
};

const q = (s: string) => <i className="q">{s}</i>;

function Rules() {
  const cards = [
    {
      h: "判据：比较 Q 和 K",
      body: (
        <>
          <p>
            {q("K")} = c(N₂O₄) / c²(NO₂)。浓度商 {q("Q")} 的写法一样，只是代入任意时刻的浓度。
          </p>
          <div className="mt-2.5 text-lg">
            {q("Q")} &lt; {q("K")}：正向　{q("Q")} = {q("K")}：平衡　{q("Q")} &gt; {q("K")}：逆向
          </div>
          <p>{q("K")} 只随温度变化。浓度、压强、催化剂都改变不了 {q("K")}。</p>
        </>
      ),
    },
    {
      h: "浓度",
      body: (
        <p>
          增大反应物浓度或减小生成物浓度，平衡正向移动。加入 NO₂ 的瞬间 {q("v")}正 突然变大，{q("v")}逆 还没变，速率图上一条线跳、一条线连续。
        </p>
      ),
    },
    {
      h: "压强（体积）",
      body: (
        <p>
          缩小体积增大压强，平衡向气体分子数少的方向移动，这里是正向。两边气体分子数相等的反应，比如 H₂ + I₂ ⇌ 2HI，改变压强平衡不移动。恒容充入稀有气体，各物质浓度不变，平衡不移动；恒压充入，体积变大，相当于减压。
        </p>
      ),
    },
    {
      h: "温度",
      body: (
        <p>
          升温，平衡向吸热方向移动。这里正反应放热（Δ{q("H")} &lt; 0），所以升温逆向移动，{q("K")} 变小，颜色变深。{q("v")}正 和 {q("v")}逆
          都变大，吸热方向的 {q("v")}逆 变大得更多。
        </p>
      ),
    },
    {
      h: "催化剂",
      body: (
        <p>
          同等程度地加快 {q("v")}正 和 {q("v")}逆，平衡不移动，{q("K")} 不变，只是更快达到平衡。速率图上两条线一起往上跳，跳完仍然重合。
        </p>
      ),
    },
  ];
  return (
    <section className="band border-t border-border">
      <div className="wrap">
        <h2>平衡往哪边移</h2>
        <p className="mt-2 max-w-[46em] text-muted-foreground">
          勒夏特列原理：改变影响平衡的一个条件，平衡就向能够减弱这种改变的方向移动。只能减弱，不能抵消。
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => (
            <div key={c.h} className="rounded-[10px] border border-border px-[18px] py-4 [&_p]:mt-2 [&_p]:mb-0 [&_p]:text-[15px]">
              <h3 className="text-[19px]">{c.h}</h3>
              {c.body}
            </div>
          ))}
          <div className="rounded-[10px] bg-muted px-[18px] py-4 text-[15px]">
            <h3 className="text-[19px]">颜色看浓度，不看物质的量</h3>
            <p className="mt-2 mb-0">
              压缩以后平衡正向移动，NO₂ 的物质的量其实变少了；但体积减半，c(NO₂) 比原来大，所以颜色更深。注射器里的小点代表物质的量，背景颜色代表浓度，可以对照着看。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Page() {
  return (
    <div>
      <header className="band pb-[18px]!">
        <div className="wrap flex flex-wrap items-end justify-between gap-x-6 gap-y-1.5">
          <div>
            <p className="m-0 mb-2 text-sm">
              <Link href="/chemistry" className="text-muted-foreground underline-offset-4 hover:underline">
                ← 高中化学目录
              </Link>
            </p>
            <h1 className="text-[clamp(36px,5vw,50px)]">化学平衡的移动</h1>
          </div>
          <p className="m-0 text-right text-sm text-muted-foreground max-sm:text-left">
            人教版 选择性必修 1 · 第二章 化学反应速率与化学平衡
            <br />
            第二节 化学平衡 · 影响化学平衡的因素
          </p>
          <div className="basis-full">
            <p className="mt-3 mb-0 text-[clamp(20px,2.4vw,26px)]">
              2NO₂(g) <span className="text-[var(--c-gas)]">红棕色</span> ⇌ N₂O₄(g) <span className="text-muted-foreground">无色</span>
              <span className="ml-4 text-muted-foreground">Δ{q("H")} &lt; 0</span>
            </p>
            <p className="mt-2 mb-0 max-w-[44em] text-muted-foreground">
              注射器里是 NO₂ 和 N₂O₄ 的平衡混合气。改变温度、拉动活塞、加入物质，看颜色和两张图怎样变化，再用 {q("Q")} 和 {q("K")} 解释原因。
            </p>
          </div>
        </div>
      </header>

      <EquilibriumLesson
        rules={<Rules />}
        labCaption={
          <>
            {q("K")} 和 Δ{q("H")} 按真实数据取值（25 ℃ 时 {q("K")} ≈ 167）。真实反应极快就能达到平衡，这里把速率放慢了，时间轴只表示先后。
          </>
        }
      />

      <section className="band bg-[var(--c-deep)] text-white">
        <div className="wrap">
          <h2>整套化学讲义：每章一个能动手的实验</h2>
          <p className="mt-2 max-w-[44em] text-white/80">章节按人教版（2019）五册教材排。每章配一个像上面这样的模拟，加先猜后验和分步提示例题。</p>
          <ChapterMap current="chemical-equilibrium" />
          <p className="mt-7 mb-0 text-[13px] text-white/70">目前只有“化学反应速率与化学平衡”可以交互，其他章节的互动名称是规划。</p>
        </div>
      </section>
    </div>
  );
}
