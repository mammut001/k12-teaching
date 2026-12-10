import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { chapterCount, COURSES, readyLessons } from "@/lib/curriculum";

/** Static strobe picture: a ball thrown horizontally, drawn on graph paper. */
function HeroFigure() {
  const dots = Array.from({ length: 9 }, (_, k) => {
    const t = k * 0.2;
    return { x: 40 + 10 * t * 22, y: 50 + 0.5 * 9.8 * t * t * 22 };
  });
  const k = 5;
  const at = dots[k];
  const t = k * 0.2;
  const vx = 10 * 3,
    vy = 9.8 * t * 3;
  return (
    <svg viewBox="0 0 460 380" className="block h-auto w-full" role="img" aria-label="坐标纸上的平抛频闪图：等间隔的小球画出一条抛物线">
      <defs>
        <pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="var(--grid)" />
        </pattern>
        <pattern id="G" width="100" height="100" patternUnits="userSpaceOnUse">
          <rect width="100" height="100" fill="url(#g)" />
          <path d="M100 0H0V100" fill="none" stroke="var(--line)" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="460" height="380" rx="10" fill="var(--bg)" stroke="var(--line)" />
      <rect x="40" y="20" width="400" height="320" fill="url(#G)" />
      <rect x="6" y="57" width="34" height="283" fill="var(--panel)" stroke="var(--ink)" strokeWidth="1.5" />
      <line x1="0" y1="340" x2="460" y2="340" stroke="var(--ink)" strokeWidth="2" />
      <path
        d={`M40 50 ${dots.map((d) => `L${d.x.toFixed(1)} ${d.y.toFixed(1)}`).join(" ")}`}
        fill="none"
        stroke="var(--red)"
        strokeWidth="2"
      />
      {dots.map((d, i) => (
        <g key={i}>
          <circle cx={40} cy={d.y} r="3.5" fill="var(--blue)" />
          <circle cx={d.x} cy={50} r="3.5" fill="var(--blue)" />
          <circle cx={d.x} cy={d.y} r="7" fill="var(--bg)" stroke="var(--red)" strokeWidth="1.6" />
        </g>
      ))}
      <line x1={40} y1={50} x2={440} y2={50} stroke="var(--blue)" strokeDasharray="4 4" />
      <line x1={at.x} y1={at.y} x2={at.x + vx} y2={at.y} stroke="var(--blue)" strokeWidth="2.5" />
      <path d={`M${at.x + vx + 9} ${at.y}l-10 -5v10z`} fill="var(--blue)" />
      <line x1={at.x} y1={at.y} x2={at.x} y2={at.y + vy} stroke="var(--blue)" strokeWidth="2.5" />
      <path d={`M${at.x} ${at.y + vy + 9}l-5 -10h10z`} fill="var(--blue)" />
      <line x1={at.x} y1={at.y} x2={at.x + vx * 0.93} y2={at.y + vy * 0.93} stroke="var(--red)" strokeWidth="3" />
      <path
        d="M0 0l-12 -6v12z"
        fill="var(--red)"
        transform={`translate(${at.x + vx} ${at.y + vy}) rotate(${(Math.atan2(vy, vx) * 180) / Math.PI})`}
      />
      <circle cx={at.x} cy={at.y} r="8" fill="var(--red)" />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <Band>
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <div>
            <h1 className="text-[clamp(38px,6vw,60px)] font-bold tracking-[-0.01em]">K12 互动讲义</h1>
            <p className="mt-4 max-w-[34em] text-lg text-muted-foreground">
              高中物理（人教版 2019、Edexcel IAL）、高中化学（人教版 2019）、高中数学（人教 A 版 2019）、高中生物学和高中地理（人教版 2019），放在同一个网站里。每一节都有一个能拖、能按的模拟，先猜后验的小题，以及只给下一步提示、不直接给答案的练习。
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="fire" size="lg">
                <Link href="/rjb/pingpao">从平抛运动开始</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/ial/1a-1">IAL 1A.1 速度与加速度</Link>
              </Button>
            </div>
          </div>
          <HeroFigure />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="六套课程，一个网站" sub="物理两套，化学、数学、生物、地理各一套，同一种结构。目录里标“可以学”的章节已经上线，其余在制作中。" />
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {COURSES.map((c) => {
            const ready = readyLessons(c);
            const total = chapterCount(c);
            return (
              <Card key={c.id} className="gap-3 p-5 sm:p-6">
                <span className="text-sm font-medium text-muted-foreground">{c.subject}</span>
                <CardTitle className="-mt-2 text-2xl font-bold">{c.title}</CardTitle>
                <CardContent className="text-muted-foreground">{c.blurb}</CardContent>
                <div>
                  <div className="flex justify-between text-sm">
                    <span>进度</span>
                    <span className="tabular-nums">
                      {ready.length} / {total} 章
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-carmine" style={{ width: `${(ready.length / total) * 100}%` }} />
                  </div>
                </div>
                {ready.length === 0 && <p className="text-sm text-muted-foreground">第一节正在制作中。</p>}
                <ul className="grid gap-1">
                  {ready.map(({ book, chapter }) => (
                    <li key={chapter.slug}>
                      <Link href={`/${c.id}/${chapter.slug}`} className="-mx-2 block rounded-md px-2 py-1.5 hover:bg-muted">
                        <b className="font-semibold">{chapter.title}</b>
                        <span className="ml-2 text-sm text-muted-foreground">
                          {book.title} · {chapter.interactive}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={`/${c.id}`} className="mt-auto text-sm font-medium text-prussian hover:underline">
                  查看全部 {total} 章目录 →
                </Link>
              </Card>
            );
          })}
        </div>
      </Band>

      <Band ruled>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <BandTitle title="高考专区" sub="课本上的一步题，到考场上变成几个知识点拧在一起的综合题。这里有大题专题、真题拆解、原创题库、整卷模拟和错题本。" />
          </div>
          <Button asChild variant="fire">
            <Link href="/gaokao">进入高考专区</Link>
          </Button>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {[
            { t: "大题专题", d: "物理 6 类、数学 6 类、化学 4 类大题：真题出处、三级台阶、互动图和按得分点批改的例题。", href: "/gaokao#zhuanti", cta: "看专题" },
            { t: "真题拆解", d: "2024–2026 年真题考了什么、说明了什么，以及照着同一题型写的原创仿题。", href: "/gaokao/zhenti", cta: "看拆解" },
            { t: "题库", d: "按新高考题型写的原创题，按考点筛选，当场判分，每题有讲解和易错点。", href: "/gaokao#tiku", cta: "去刷题" },
            { t: "模拟卷", d: "整卷限时作答，自动判分，按考点给出得分率和该回去补的课；每套卷附命题细目表和逐题讲评。", href: "/gaokao#moni", cta: "去考一场" },
          ].map((c) => (
            <Link key={c.t} href={c.href} className="group flex flex-col rounded-xl border p-5 hover:bg-muted">
              <h3 className="text-xl font-bold">{c.t}</h3>
              <p className="mt-1.5 flex-1 text-[15px] text-muted-foreground">{c.d}</p>
              <span className="mt-3 text-sm font-medium text-prussian group-hover:underline">{c.cta} →</span>
            </Link>
          ))}
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="每一节都有三样东西" />
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {[
            ["一个能动手的模拟", "拖滑块、按按钮，读数区实时给出数值。频闪点、分运动、矢量箭头都可以单独打开。"],
            ["先猜，再验证", "先选答案，再让模拟替你做实验。猜错了也没关系，模拟会告诉你为什么。"],
            ["只给下一步的练习", "参数化的题目，答案用公式精确算出。每问三级提示，答错时指出错在哪一步，答对或提示用完才给解析。"],
          ].map(([t, d]) => (
            <div key={t} className="border-t-2 border-foreground pt-3">
              <h3 className="text-xl font-bold">{t}</h3>
              <p className="mt-2 text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </Band>
    </>
  );
}
