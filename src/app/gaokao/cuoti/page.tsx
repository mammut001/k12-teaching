import type { Metadata } from "next";

import { Band } from "@/components/lesson/band";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { BANKS, PAPERS } from "@/lessons/gaokao/bank";
import { MistakeBook } from "@/lessons/gaokao/bank/review";

export const metadata: Metadata = {
  title: "高考错题本：错题和失分题重做到对",
  description: "高考物理、化学、数学、生物、地理题库里做错的题和模拟卷里失分的题，自动收集在一起，重做并看讲解，可打印。",
  alternates: { canonical: "/gaokao/cuoti" },
};

export default function MistakePage() {
  return (
    <>
      <LessonHeader
        title="错题本"
        where="高考专区"
        lede="题库里做错、只做对一部分的题，和模拟卷里失分的题，会自动收到这里。重做一遍、看讲解、点回对应的课，直到做对为止。"
        back={{ href: "/gaokao", label: "高考专区" }}
      />
      <Band className="pt-0">
        <MistakeBook banks={Object.values(BANKS)} papers={Object.values(PAPERS)} />
      </Band>
    </>
  );
}
