import type { Metadata } from "next";

import { Band } from "@/components/lesson/band";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PHASES } from "@/lessons/gaokao/luxian";
import { Timeline } from "@/lessons/gaokao/luxian-view";
import { metadataFor } from "@/lib/page-meta";

export const metadata: Metadata = metadataFor("/gaokao/luxian");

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
