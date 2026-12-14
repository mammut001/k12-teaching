import type { Metadata } from "next";

import { COURSES, type Book, type Chapter, type Course } from "./curriculum";

/**
 * Page titles, descriptions and the site's own URL, in one place.
 *
 * Every title is unique and names the subject and the chapter or question type; the root layout's
 * title template adds “高考互动讲义”. Descriptions say who the page is for (高考) so a search engine
 * can show it to students who search for the topic.
 */

/** The address the site is served at. Set NEXT_PUBLIC_SITE_URL once a custom domain is bound. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://succeed-in-gaokao.vercel.app").replace(/\/+$/, "");

export const SITE_NAME = "高考互动讲义";

/** How each course is named in a title: subject first, edition after. */
const COURSE_LABEL: Record<Course["id"], string> = {
  rjb: "人教版高中物理",
  ial: "Edexcel IAL 物理",
  chem: "人教版高中化学",
  math: "人教A版高中数学",
  bio: "人教版高中生物",
  geo: "人教版高中地理",
};

/** The book and chapter a lesson page belongs to, read from curriculum.ts. */
export function findLesson(courseId: string, slug: string): { course: Course; book: Book; chapter: Chapter } | undefined {
  const course = COURSES.find((c) => c.id === courseId);
  if (!course) return undefined;
  for (const book of course.books)
    for (const chapter of book.chapters) if (chapter.slug === slug) return { course, book, chapter };
  return undefined;
}

const clip = (s: string, n = 150) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export function lessonMetadata(courseId: string, slug: string, lesson: { title: string; description: string }): Metadata {
  const found = findLesson(courseId, slug);
  if (!found) return { title: lesson.title, description: lesson.description };
  const { course, book, chapter } = found;
  const label = COURSE_LABEL[course.id] + (course.id === "ial" ? " " : "");
  const isGk = /高考/.test(book.title);
  // IAL chapters are English with a Chinese name in `title`; show both.
  const name = course.id === "ial" ? `${chapter.no} ${chapter.title}` : lesson.title;
  const where = isGk ? `${course.subject}高考大题${chapter.no}` : `${label}${book.title}${chapter.no}`;
  const title = isGk ? `${name}｜${course.subject}高考大题专题` : `${name}｜${label}${book.title}`;
  const audience = course.id === "ial" ? "Edexcel IAL 物理 AS 考试和高考物理都能用" : `面向${course.subject}高考复习`;
  return {
    title,
    description: clip(`${where}「${chapter.title}」互动讲义，${audience}：${lesson.description}`),
    alternates: { canonical: `/${course.id}/${slug}` },
  };
}

export function courseMetadata(course: Course): Metadata {
  return {
    title: `${course.title}互动讲义目录`,
    description: clip(`${COURSE_LABEL[course.id]}全部章节的互动讲义，${course.id === "ial" ? "中英对照" : `面向${course.subject}高考复习`}：${course.blurb}`),
    alternates: { canonical: `/${course.id}` },
  };
}

export function bankMetadata(id: string, bank: { subject: string; title: string; lede: string }): Metadata {
  return {
    title: `高考${bank.title}：按考点刷题，当场判分`,
    description: clip(`高考${bank.subject}原创题库，按新高考${bank.subject}卷的题型和考点编写。${bank.lede}`),
    alternates: { canonical: `/gaokao/tiku/${id}` },
  };
}

export function paperMetadata(id: string, paper: { subject: string; title: string; minutes: number; format: string }): Metadata {
  return {
    title: `高考${paper.title}（${paper.minutes} 分钟限时）`,
    description: clip(`高考${paper.subject}模拟卷：${paper.format}`),
    alternates: { canonical: `/gaokao/moni/${id}` },
  };
}

export function reviewMetadata(id: string, paper: { subject: string; title: string }): Metadata {
  return {
    title: `高考${paper.title}讲评：答案、解析与命题细目表`,
    description: clip(`高考${paper.title}的命题细目表、难度与考点分布，以及逐题答案、讲解和易错点。`),
    alternates: { canonical: `/gaokao/moni/${id}/jiangping` },
  };
}

/** The print copy duplicates the paper and its 讲评; keep it out of search results. */
export function printMetadata(paper: { title: string }): Metadata {
  return {
    title: `高考${paper.title}（打印版）`,
    description: `高考${paper.title}的打印版：试卷，另起一页附参考答案和评分标准。`,
    robots: { index: false, follow: true },
  };
}
