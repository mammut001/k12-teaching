import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Band } from "@/components/lesson/band";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { BANKS, relatedInPapers, typeCount } from "@/lessons/gaokao/bank";
import { assertShippedQuestions } from "@/lessons/gaokao/bank/check-integrity";
import { QuestionBank } from "@/lessons/gaokao/bank/practice";
import { checkBankIds } from "@/lib/known-routes.check";
import { asMetadata, pageHead } from "@/lib/page-meta";

export function generateStaticParams() {
  checkBankIds(Object.keys(BANKS));
  assertShippedQuestions();
  return Object.keys(BANKS).map((subject) => ({ subject }));
}

export async function generateMetadata({ params }: PageProps<"/gaokao/tiku/[subject]">): Promise<Metadata> {
  const head = pageHead(`/gaokao/tiku/${(await params).subject}`);
  return head ? asMetadata(head) : {};
}

export default async function BankPage({ params }: PageProps<"/gaokao/tiku/[subject]">) {
  const { subject } = await params;
  const b = BANKS[subject];
  if (!b) notFound();
  return (
    <>
      <LessonHeader
        title={`${b.subject}题库`}
        where={
          <>
            高考专区 · {b.qs.length} 题
            <br />
            {typeCount(b.qs)}
          </>
        }
        lede={
          <>
            {b.lede} 题目全部标了来源：<b>原创</b>题只在题型上参照近年真题，不转载真题原文。做题记录只存在你自己的浏览器里。
            {" "}
            <Link href="/gaokao/cuoti" className="text-prussian underline">
              错题本
            </Link>
          </>
        }
        back={{ href: "/gaokao", label: "高考专区" }}
      />
      <Band className="pt-0">
        <QuestionBank bankId={b.id} questions={b.qs} related={relatedInPapers(b.qs)} />
      </Band>
    </>
  );
}
