import type { Metadata } from "next";

import { Band } from "@/components/lesson/band";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { BANKS } from "@/lessons/gaokao/bank";
import { CustomTest } from "@/lessons/gaokao/bank/custom";

export const metadata: Metadata = {
  title: "高考随机组卷：按考点抽题限时小测",
  description: "从高考物理、化学、数学、生物、地理题库里按考点和题量随机抽题，组成一套限时小测，交卷自动判分。",
  alternates: { canonical: "/gaokao/zujuan" },
};

export default function CustomPage() {
  return (
    <>
      <LessonHeader
        title="随机组卷"
        where="高考专区"
        lede="选学科、考点和题量，从题库里随机抽题组成一套限时小测。交卷后和模拟卷一样自动判分、给出考点报告，做错的题进错题本。"
        back={{ href: "/gaokao", label: "高考专区" }}
      />
      <Band className="pt-0">
        <CustomTest banks={Object.values(BANKS)} />
      </Band>
    </>
  );
}
