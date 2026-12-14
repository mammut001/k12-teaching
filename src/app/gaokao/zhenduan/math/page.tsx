import type { Metadata } from "next";
import Link from "next/link";

import { Band } from "@/components/lesson/band";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { Diagnostic } from "@/lessons/gaokao/zhenduan/diagnostic";
import { ADVICE, DIAG_MINUTES, DIAG_PAPER } from "@/lessons/gaokao/zhenduan/math";

export const metadata: Metadata = {
  title: "高考数学摸底 · 25 分钟找出薄弱板块",
  description:
    "25 分钟、15 道题的高考数学摸底，覆盖函数与导数、三角函数与解三角形、数列、立体几何、圆锥曲线、概率统计六个板块。交卷后按板块排出得分率，给出该补的课、该练的题。",
};

export default function MathDiagnosticPage() {
  const n = DIAG_PAPER.sections.reduce((s, x) => s + x.qs.length, 0);
  return (
    <>
      <LessonHeader
        title="数学摸底"
        where={
          <>
            高考专区 · 数学
            <br />
            {n} 题 · 限时 {DIAG_MINUTES} 分钟
          </>
        }
        lede={
          <>
            不知道该先补哪块？用 25 分钟做完这 {n} 道题，交卷后按板块排出得分率，从最弱的板块开始，每块给出该回去看的课、筛好的题库和建议先做的 3 道题。结果只存在这台设备的浏览器里。做完再看
            <Link href="/gaokao/luxian" className="mx-1 text-prussian underline">
              到高考的复习路线
            </Link>
            ，安排接下来几个月。
          </>
        }
        back={{ href: "/gaokao", label: "高考专区" }}
      />
      <Band className="pt-0">
        <Diagnostic paper={DIAG_PAPER} advice={ADVICE} />
      </Band>
    </>
  );
}
