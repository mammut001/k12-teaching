import type { Metadata } from "next";

import { BANKS, PAPERS } from "@/lessons/gaokao/bank";
import { COURSES, type Book, type Chapter, type Course } from "@/lib/curriculum";
import { sitePages } from "@/lib/site-pages";

/** Title and description shared by `generateMetadata` and `scripts/check-titles.ts`.
 * `absolute` so the root layout template does not append a second suffix.
 * The title check compares these strings with the `<title>` the browser gets. */
export type PageHead = { path: string; title: string; description: string };

const FIVE = "数学、物理、化学、生物、地理";

function edition(course: Course): string {
  if (course.id === "ial") return "Edexcel IAL";
  if (course.id === "math") return "人教 A 版";
  return "人教版";
}

function findChapter(courseId: string, slug: string): { course: Course; book: Book; chapter: Chapter } | null {
  const course = COURSES.find((item) => item.id === courseId);
  if (!course) return null;
  for (const book of course.books) {
    for (const chapter of book.chapters) {
      if (chapter.slug === slug) return { course, book, chapter };
    }
  }
  return null;
}

function paperTypes(id: string): string {
  const paper = PAPERS[id];
  if (!paper) return "题型";
  const types = [...new Set(paper.sections.flatMap((section) => section.qs.map((q) => q.type)))];
  return types.join("、");
}

export function pageHead(path: string): PageHead | null {
  if (path === "/") {
    return {
      path,
      title: "给高考生的互动讲义和题库 · 数学物理化学生物地理章节与题型",
      description: `给准备 2027 年高考的高中生：${FIVE}的章节互动讲义，以及单选、多选、填空、解答题型题库和模拟卷。`,
    };
  }

  const parts = path.split("/").filter(Boolean);
  if (parts.length === 1 && parts[0] !== "gaokao") {
    const course = COURSES.find((item) => item.id === parts[0]);
    if (!course) return null;
    return {
      path,
      title: `高考${course.subject}章节目录 · ${edition(course)} 题型讲义`,
      description: `高考${course.subject}章节目录（${course.title}）。按课本顺序打开每一章的互动讲义，再练这一章对应的高考题型。`,
    };
  }

  if (parts.length === 2 && parts[0] !== "gaokao") {
    const found = findChapter(parts[0], parts[1]);
    if (!found) return null;
    const { course, book, chapter } = found;
    return {
      path,
      title: `高考${course.subject}章节 · ${edition(course)} ${book.title} ${chapter.no} ${chapter.title}`,
      description: `高考${course.subject}「${edition(course)} ${book.title} ${chapter.no} ${chapter.title}」章节互动讲义：能拖动的模拟，加上这一章的高考题型练习。`,
    };
  }

  if (parts[0] !== "gaokao") return null;

  if (parts.length === 1) {
    return {
      path,
      title: "高考专区 · 数学物理化学生物地理章节与题型",
      description: `高考大题专题、题库、模拟卷和真题拆解，覆盖${FIVE}的章节讲义与单选、多选、填空、解答题型。`,
    };
  }

  if (parts.length === 2 && parts[1] === "zhenti") {
    return {
      path,
      title: "高考真题拆解 · 数学物理化学生物地理题型",
      description: `把近年高考${FIVE}的重点题按题型拆开：考了什么、说明了什么，并链到对应章节的原创仿题。`,
    };
  }
  if (parts.length === 2 && parts[1] === "cuoti") {
    return {
      path,
      title: "高考错题本 · 数学物理化学生物地理题型重做",
      description: `高考题库和模拟卷里做错的题，按${FIVE}的题型收在一起，重做后回到对应章节讲义。`,
    };
  }
  if (parts.length === 2 && parts[1] === "yicuo") {
    return {
      path,
      title: "高考易错点清单 · 数学物理化学生物地理题型",
      description: `从高考${FIVE}题库和模拟卷的讲解里抽出易错点，按学科、章节和题型排列，每条都能点回原题。`,
    };
  }
  if (parts.length === 2 && parts[1] === "zujuan") {
    return {
      path,
      title: "高考随机组卷 · 数学物理化学生物地理题型",
      description: `从高考${FIVE}题库按章节考点和单选、多选、填空、解答题型抽题，组成一套限时小测。`,
    };
  }

  if (parts.length === 2 && parts[1] === "luxian") {
    return {
      path,
      title: "高考复习路线 · 数学物理化学生物地理章节与题型三轮安排",
      description: `从现在到 2027 年 6 月 7 日高考的复习节奏：一轮按章节补漏到 2 月底，二轮按题型练专题（3 到 4 月），三轮整卷（5 月到考前），覆盖${FIVE}。`,
    };
  }
  if (parts.length === 3 && parts[1] === "zhenduan" && parts[2] === "math") {
    return {
      path,
      title: "高考数学摸底 · 25 分钟测出薄弱章节和题型",
      description:
        "25 分钟、15 道单选和填空的高考数学摸底，覆盖函数与导数、三角函数与解三角形、数列、立体几何、圆锥曲线、概率统计六个板块。交卷后按板块排出得分率，给出该补的章节和该练的题型。",
    };
  }

  if (parts[1] === "tiku" && parts.length === 3) {
    const bank = BANKS[parts[2]];
    if (!bank) return null;
    return {
      path,
      title: `高考${bank.subject}题库 · 单选多选填空解答题型`,
      description: `高考${bank.subject}题库，按章节考点筛选，覆盖单选、多选、填空和解答题型。`,
    };
  }

  if (parts[1] === "moni" && parts.length === 3) {
    const paper = PAPERS[parts[2]];
    if (!paper) return null;
    return {
      path,
      title: `高考${paper.title} · 限时题型练习`,
      description: `高考${paper.subject}整卷「${paper.title}」，限时 ${paper.minutes} 分钟，题型有${paperTypes(paper.id)}，交卷后按章节考点给分。`,
    };
  }

  if (parts[1] === "moni" && parts.length === 4 && parts[3] === "jiangping") {
    const paper = PAPERS[parts[2]];
    if (!paper) return null;
    return {
      path,
      title: `高考${paper.title}讲评 · 逐题题型`,
      description: `高考${paper.subject}「${paper.title}」的命题细目、答案和逐题讲解，按题型和章节考点对照。`,
    };
  }

  if (parts[1] === "moni" && parts.length === 4 && parts[3] === "print") {
    const paper = PAPERS[parts[2]];
    if (!paper) return null;
    return {
      path,
      title: `高考${paper.title}打印版 · 纸笔题型`,
      description: `高考${paper.subject}「${paper.title}」的打印版试卷，题型有${paperTypes(paper.id)}，适合按章节考点在纸上作答。`,
    };
  }

  return null;
}

export function asMetadata(head: PageHead): Metadata {
  return { title: { absolute: head.title }, description: head.description };
}

export function metadataFor(path: string): Metadata {
  const head = pageHead(path);
  if (!head) throw new Error(`没有为 ${path} 写标题`);
  return asMetadata(head);
}

/** Every public page plus print layouts. Print stays out of the sitemap. */
export function allHeads(): PageHead[] {
  const paths = [...sitePages().map((page) => page.path), ...Object.keys(PAPERS).map((id) => `/gaokao/moni/${id}/print`)];
  return paths.map((path) => {
    const head = pageHead(path);
    if (!head) throw new Error(`没有为 ${path} 写标题`);
    return head;
  });
}
