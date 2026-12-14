import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Band } from "@/components/lesson/band";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PAPERS } from "@/lessons/gaokao/bank";
import { PaperReview } from "@/lessons/gaokao/bank/review-paper";
import { zhentiFor } from "@/lessons/gaokao/bank/zhenti";
import { asMetadata, pageHead } from "@/lib/page-meta";

export function generateStaticParams() {
  return Object.keys(PAPERS).map((paper) => ({ paper }));
}

export async function generateMetadata({ params }: PageProps<"/gaokao/moni/[paper]/jiangping">): Promise<Metadata> {
  const head = pageHead(`/gaokao/moni/${(await params).paper}/jiangping`);
  return head ? asMetadata(head) : {};
}

export default async function PaperReviewPage({ params }: PageProps<"/gaokao/moni/[paper]/jiangping">) {
  const { paper } = await params;
  const p = PAPERS[paper];
  if (!p) notFound();
  return (
    <>
      <LessonHeader
        title={`${p.title} · 讲评`}
        where={
          <>
            高考专区 · {p.subject}
            <br />
            命题细目表 + 逐题讲解
          </>
        }
        lede="先看这张卷子考了什么、难在哪里，再逐题看答案和讲解。还没考过的话，建议先去限时作答，交卷后再来看。"
        back={{ href: `/gaokao/moni/${p.id}`, label: p.title }}
      />
      <Band className="pt-0">
        <PaperReview paper={p} zhenti={zhentiFor(p.id)} />
      </Band>
    </>
  );
}
