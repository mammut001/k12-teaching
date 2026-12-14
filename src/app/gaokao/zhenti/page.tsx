import type { Metadata } from "next";
import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { Tex } from "@/lessons/gaokao/bank/tex";
import { BANKS, PAPERS } from "@/lessons/gaokao/bank";
import { METHOD, ZHENTI } from "@/lessons/gaokao/bank/zhenti";
import { Tag } from "@/lessons/gaokao/kit";

export const metadata: Metadata = {
  title: "高考真题拆解与仿题（2024–2026）",
  description: "把 2024–2026 年高考数学、物理、化学、生物和地理的重点题拆开：考了什么、说明了什么，再照着题型写原创仿题。",
  alternates: { canonical: "/gaokao/zhenti" },
};

/** “题库 22：xxx” labels are written by hand; show the question's real number in its bank instead. */
function linkLabel(href: string, label: string) {
  const m = /^\/gaokao\/tiku\/([^#]+)#(.+)$/.exec(href);
  if (!m) return label;
  const bank = BANKS[m[1]];
  const i = bank ? bank.qs.findIndex((q) => q.id === m[2]) : -1;
  const text = label.replace(/^题库(\s*[a-z]?\d+)?：/, "");
  return i >= 0 ? `${bank.title}第 ${i + 1} 题：${text}` : text;
}

/** “模拟卷三第 17 题” links go straight to that question on the paper's 讲评 page (opened there). */
function linkHref(href: string, label: string) {
  const m = /^\/gaokao\/moni\/([^/#]+)$/.exec(href);
  const n = /第\s*(\d+)\s*题/.exec(label);
  if (!m || !n || !PAPERS[m[1]]) return href;
  const q = PAPERS[m[1]].sections.flatMap((s) => s.qs)[Number(n[1]) - 1];
  return q ? `/gaokao/moni/${m[1]}/jiangping#r-${q.id}` : href;
}

export default function ZhentiPage() {
  return (
    <>
      <LessonHeader
        title="真题拆解与仿题"
        where={
          <>
            高考专区
            <br />
            2024–2026 · 数理化生地
          </>
        }
        lede="先学真题，再自己出题。每道真题只写出处、考点和设问结构（用我们自己的话转述，不转载原题），然后列出本站照着这个题型写的原创仿题，点进去就能做、看讲解。"
        back={{ href: "/gaokao", label: "高考专区" }}
      />
      <Band className="pt-0">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {METHOD.map((m, i) => (
            <li key={m.t} className="flex gap-3 rounded-xl border p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-carmine font-serif text-lg font-bold text-white">{m.t}</span>
              <p className="text-[15px]">
                <b className="mr-1">第 {i + 1} 步</b>
                <span className="text-muted-foreground">{m.d}</span>
              </p>
            </li>
          ))}
        </ol>
      </Band>

      {ZHENTI.map((p, i) => (
        <Band ruled key={p.paper} id={`zt-${i}`} className="scroll-mt-14">
          <span className="text-sm font-medium text-muted-foreground">{p.subject}</span>
          <BandTitle title={p.paper} />
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {p.sources.map((s) => (
              <a key={s.href} href={s.href} target="_blank" rel="noreferrer" className="text-prussian underline">
                {s.site} ↗
              </a>
            ))}
          </p>
          <div className="mt-5 grid gap-4">
            {p.items.map((it) => (
              <article key={it.no} className="grid gap-4 rounded-xl border p-4 sm:p-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Tag kind="真题" />
                    <b className="text-lg">{it.no}</b>
                    <span className="text-muted-foreground">
                      <Tex>{it.topic}</Tex>
                    </span>
                  </div>
                  <p className="mt-2 text-[16px]">
                    <span className="mr-1 text-sm font-semibold text-muted-foreground">考了什么</span>
                    <Tex>{it.asks}</Tex>
                  </p>
                  <p className="mt-1.5 text-[16px]">
                    <span className="mr-1 text-sm font-semibold text-carmine">说明了什么</span>
                    <Tex>{it.lesson}</Tex>
                  </p>
                </div>
                <div className="rounded-lg bg-panel p-3.5">
                  <div className="flex items-center gap-2">
                    <Tag kind={it.ours.some((o) => o.label.includes("改编")) ? "改编" : "原创"} />
                    <b>本站仿题</b>
                  </div>
                  <p className="mt-1.5 text-[15px] text-muted-foreground">
                    <Tex>{it.keep}</Tex>
                  </p>
                  <ul className="mt-2 grid gap-1">
                    {it.ours.map((o) => (
                      <li key={o.href + o.label}>
                        <Link href={linkHref(o.href, o.label)} className="text-[15px] text-prussian underline">
                          <Tex>{linkLabel(o.href, o.label)}</Tex>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </Band>
      ))}

      <Band ruled>
        <p className="max-w-[46em] text-[15px] text-muted-foreground">
          真题的考点与设问结构依据上面链接的公开评析与解析转述；原题请到原卷或链接页面查看。仿题全部为本站原创，数据与情境均已改写，答案经程序复算。
        </p>
      </Band>
    </>
  );
}
