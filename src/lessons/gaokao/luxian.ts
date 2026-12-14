/**
 * 复习路线 (/gaokao/luxian): three rounds from now to the 2027 高考, and where on this site each
 * round's work is. Pure data and date logic, so `scripts/diagnostic-check.ts` can test which round a
 * date falls in and that every link has a page.
 */

export const GAOKAO_DATE = "2027-06-07";

export type PhaseId = "yilun" | "erlun" | "sanlun" | "gaokao";
export type Step = { text: string; links: { href: string; title: string }[] };
export type Phase = {
  id: PhaseId;
  name: string;
  when: string;
  /** first and last day, YYYY-MM-DD; `from: null` means “until `to`” */
  from: string | null;
  to: string;
  goal: string;
  steps: Step[];
};

export const PHASES: Phase[] = [
  {
    id: "yilun",
    name: "一轮：补漏",
    when: "现在到 2027 年 2 月底",
    from: null,
    to: "2027-02-28",
    goal: "把每科课本上的概念和基本题型过一遍，找到漏洞就补上。",
    steps: [
      { text: "先做 25 分钟数学摸底，按报告从最弱的板块补起。", links: [{ href: "/gaokao/zhenduan/math", title: "数学摸底" }] },
      {
        text: "每周按教材顺序过 2 到 3 章：在课程页上拖一拖模拟，做完分步提示练习。",
        links: [
          { href: "/math", title: "数学" },
          { href: "/rjb", title: "物理" },
          { href: "/chem", title: "化学" },
          { href: "/bio", title: "生物" },
          { href: "/geo", title: "地理" },
        ],
      },
      { text: "每学完一章，去题库按这一章的考点做基础和中档题，做错的题自动进错题本。", links: [{ href: "/gaokao#tiku", title: "题库" }] },
      { text: "每个周末把错题本清一遍，重做到对为止。", links: [{ href: "/gaokao/cuoti", title: "错题本" }] },
    ],
  },
  {
    id: "erlun",
    name: "二轮：专题",
    when: "2027 年 3 月到 4 月",
    from: "2027-03-01",
    to: "2027-04-30",
    goal: "按高考大题的题型练综合题，从课本例题一级级爬到高考难度。",
    steps: [
      { text: "3 月初再做一次数学摸底，和第一次比一比，看哪块还没补上。", links: [{ href: "/gaokao/zhenduan/math", title: "数学摸底" }] },
      { text: "每周攻 1 到 2 个大题专题：先看近年真题考了什么，再爬三级台阶。", links: [{ href: "/gaokao#zhuanti", title: "大题专题" }] },
      { text: "配着真题拆解做同题型的仿题。", links: [{ href: "/gaokao/zhenti", title: "真题拆解" }] },
      { text: "用随机组卷按考点做限时小测，练速度。", links: [{ href: "/gaokao/zujuan", title: "随机组卷" }] },
      { text: "每周把易错点清单过一遍。", links: [{ href: "/gaokao/yicuo", title: "易错点清单" }] },
    ],
  },
  {
    id: "sanlun",
    name: "三轮：整卷",
    when: "2027 年 5 月 1 日到 6 月 6 日",
    from: "2027-05-01",
    to: "2027-06-06",
    goal: "整卷限时做，练时间分配和考场节奏。",
    steps: [
      {
        text: "每周每科做 1 到 2 套模拟卷，严格限时；交卷后看讲评和按考点的得分率。",
        links: [
          { href: "/gaokao#moni", title: "模拟卷" },
          { href: "/gaokao/moni/math-1", title: "数学模拟卷一" },
        ],
      },
      { text: "想用纸笔练，就打印纸质版，做完对照另起一页的答案和评分标准。", links: [{ href: "/gaokao/moni/math-1/print", title: "打印版示例" }] },
      { text: "整卷里丢分的题进错题本，下一套卷之前重做。", links: [{ href: "/gaokao/cuoti", title: "错题本" }] },
      { text: "最后一周不再开新难题，只回看错题本和易错点清单，把作息调到考试时间。", links: [{ href: "/gaokao/yicuo", title: "易错点清单" }] },
    ],
  },
  {
    id: "gaokao",
    name: "高考",
    when: "2027 年 6 月 7 日起",
    from: "2027-06-07",
    to: "2027-06-10",
    goal: "按准考证上的时间和考点去考试。",
    steps: [],
  },
];

/** The round a calendar day (YYYY-MM-DD) falls in; null after the exam. */
export function phaseFor(day: string): PhaseId | null {
  for (const p of PHASES) if ((p.from === null || day >= p.from) && day <= p.to) return p.id;
  return null;
}

/** Whole days from `day` to `target` (both YYYY-MM-DD). */
export function daysBetween(day: string, target: string) {
  const t = (s: string) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  return Math.round((t(target) - t(day)) / 86_400_000);
}

/** A local Date as YYYY-MM-DD. */
export function ymd(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
