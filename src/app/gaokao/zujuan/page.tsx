import type { Metadata } from "next";

import { Band } from "@/components/lesson/band";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { BANKS } from "@/lessons/gaokao/bank";
import { CustomTest } from "@/lessons/gaokao/bank/custom";
import { metadataFor } from "@/lib/page-meta";

export const metadata: Metadata = metadataFor("/gaokao/zujuan");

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
