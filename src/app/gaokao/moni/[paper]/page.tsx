import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Band } from "@/components/lesson/band";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PAPERS } from "@/lessons/gaokao/bank";
import { MockExam } from "@/lessons/gaokao/bank/exam";

export function generateStaticParams() {
  return Object.keys(PAPERS).map((paper) => ({ paper }));
}

export async function generateMetadata({ params }: PageProps<"/gaokao/moni/[paper]">): Promise<Metadata> {
  const { paper } = await params;
  const p = PAPERS[paper];
  return p ? { title: p.title, description: p.format } : {};
}

export default async function PaperPage({ params }: PageProps<"/gaokao/moni/[paper]">) {
  const { paper } = await params;
  const p = PAPERS[paper];
  if (!p) notFound();
  const n = p.sections.reduce((s, x) => s + x.qs.length, 0);
  return (
    <>
      <LessonHeader
        title={p.title}
        where={
          <>
            高考专区 · {p.subject}
            <br />
            {n} 题 · 限时 {p.minutes} 分钟
          </>
        }
        lede="限时整卷，交卷后自动判客观题、按评分标准自评解答题，再按考点给出得分率和该回去补的课。题目全部原创。"
        back={{ href: "/gaokao", label: "高考专区" }}
      />
      <Band className="pt-0">
        <MockExam paper={p} />
      </Band>
    </>
  );
}
