import type { Metadata } from "next";
import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { BANKS, PAPERS } from "@/lessons/gaokao/bank";
import { Tex } from "@/lessons/gaokao/bank/tex";

export const metadata: Metadata = {
  title: "高考易错点清单：按学科和考点汇总",
  description: "从高考题库和模拟卷的讲解里汇总的物理、化学、数学、生物、地理易错点，按学科和考点排好，每条都能点回原题。",
  alternates: { canonical: "/gaokao/yicuo" },
};

type Item = { text: string; href: string; from: string };

/** Keep only the pitfall part of a line: “…。易错：xxx” → “xxx”. */
const clip = (e: string) => (e.includes("易错：") ? e.slice(e.indexOf("易错：") + 3) : e);

/** Pitfall lines are the ones the explanations flag themselves (易错、陷阱、最常丢分……). */
const PITFALL = /易错|陷阱|坑|最常|容易错|丢分|混淆/;

function collect() {
  const bySubject = new Map<string, Map<string, Item[]>>();
  const add = (subject: string, topic: string, it: Item) => {
    const s = bySubject.get(subject) ?? new Map<string, Item[]>();
    const list = s.get(topic) ?? [];
    if (!list.some((x) => x.text === it.text)) list.push(it);
    s.set(topic, list);
    bySubject.set(subject, s);
  };
  for (const b of Object.values(BANKS))
    b.qs.forEach((q, i) => {
      for (const e of q.explain) if (PITFALL.test(e)) add(q.subject, q.topic, { text: clip(e), href: `/gaokao/tiku/${b.id}#${q.id}`, from: `${b.title}第 ${i + 1} 题` });
    });
  for (const p of Object.values(PAPERS)) {
    const qs = p.sections.flatMap((s) => s.qs);
    qs.forEach((q, i) => {
      for (const e of q.explain) if (PITFALL.test(e)) add(q.subject, q.topic, { text: clip(e), href: `/gaokao/moni/${p.id}/jiangping#r-${q.id}`, from: `${p.title}第 ${i + 1} 题` });
    });
  }
  return bySubject;
}

export default function PitfallPage() {
  const data = collect();
  const total = [...data.values()].reduce((s, m) => s + [...m.values()].reduce((t, l) => t + l.length, 0), 0);
  return (
    <>
      <LessonHeader
        title="易错点清单"
        where={
          <>
            高考专区
            <br />共 {total} 条
          </>
        }
        lede="从题库和模拟卷的讲解里自动汇总的易错点，按学科和考点排好。考前过一遍，每条都可以点回原题重做。"
        back={{ href: "/gaokao", label: "高考专区" }}
      />
      {[...data.entries()].map(([subject, topics]) => (
        <Band key={subject} ruled>
          <BandTitle title={subject} />
          <div className="mt-5 grid gap-6 lg:grid-cols-2">
            {[...topics.entries()].map(([topic, items]) => (
              <section key={topic}>
                <h3 className="border-b-2 border-foreground pb-1 text-lg font-bold">{topic}</h3>
                <ul className="mt-2 grid gap-2">
                  {items.map((it) => (
                    <li key={it.text} className="text-[15px]">
                      <Tex>{it.text}</Tex>
                      <Link href={it.href} className="ml-2 text-sm whitespace-nowrap text-prussian underline">
                        {it.from}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </Band>
      ))}
    </>
  );
}
