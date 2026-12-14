import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import * as React from "react";

import { Band } from "@/components/lesson/band";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PAPERS } from "@/lessons/gaokao/bank";
import { assertShippedQuestions } from "@/lessons/gaokao/bank/check-integrity";
import { MockExam } from "@/lessons/gaokao/bank/exam";
import { zhentiFor } from "@/lessons/gaokao/bank/zhenti";
import { checkPaperIds } from "@/lib/known-routes.check";
import { asMetadata, pageHead } from "@/lib/page-meta";

export function generateStaticParams() {
  checkPaperIds(Object.keys(PAPERS));
  assertShippedQuestions();
  return Object.keys(PAPERS).map((paper) => ({ paper }));
}

export async function generateMetadata({ params }: PageProps<"/gaokao/moni/[paper]">): Promise<Metadata> {
  const head = pageHead(`/gaokao/moni/${(await params).paper}`);
  return head ? asMetadata(head) : {};
}

export default async function PaperPage({ params }: PageProps<"/gaokao/moni/[paper]">) {
  const { paper } = await params;
  const p = PAPERS[paper];
  if (!p) notFound();
  const n = p.sections.reduce((s, x) => s + x.qs.length, 0);
  const zt = zhentiFor(p.id);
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
        lede={
          <>
            限时整卷，交卷后自动判客观题、按评分标准自评解答题，再按考点给出得分率和该回去补的课。题目全部原创。
            {zt.length > 0 && (
              <>
                {" "}对照的真题拆解：
                {zt.map((z, i) => (
                  <React.Fragment key={z.href}>
                    {i > 0 && "、"}
                    <Link href={z.href} className="text-prussian underline">
                      {z.label}
                    </Link>
                  </React.Fragment>
                ))}
                。
              </>
            )}
          </>
        }
        back={{ href: "/gaokao", label: "高考专区" }}
      />
      <Band className="pt-0">
        <MockExam paper={p} />
      </Band>
    </>
  );
}
