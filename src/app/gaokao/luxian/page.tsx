import type { Metadata } from "next";

import { Band } from "@/components/lesson/band";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PHASES } from "@/lessons/gaokao/luxian";
import { Timeline } from "@/lessons/gaokao/luxian-view";

export const metadata: Metadata = {
  title: "2027 高考复习路线：一轮补漏、二轮专题、三轮整卷",
  description: "从现在到 2027 年 6 月 7 日高考的复习节奏：一轮补漏到 2 月底，二轮专题 3 到 4 月，三轮整卷 5 月到考前，每个阶段在本站具体做什么。",
};

export default function RoutePage() {
  return (
    <>
      <LessonHeader
        title="复习路线"
        where="高考专区 · 2027 年高考"
        lede="从现在到 2027 年 6 月 7 日分三轮走：先补漏，再练专题，最后练整卷。每一轮写清楚在本站去哪、做什么；今天所在的阶段会标出来。"
        back={{ href: "/gaokao", label: "高考专区" }}
      />
      <Band className="pt-0">
        <Timeline phases={PHASES} />
      </Band>
    </>
  );
}
