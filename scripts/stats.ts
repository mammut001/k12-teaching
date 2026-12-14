import { existsSync } from "node:fs";
import path from "node:path";

import { BANKS, PAPERS } from "../src/lessons/gaokao/bank";
import type { Question } from "../src/lessons/gaokao/bank/types";
import { COURSES } from "../src/lib/curriculum";
import { sitePages } from "../src/lib/site-pages";

type Count = Record<string, number>;

function bump(map: Count, key: string) {
  map[key] = (map[key] ?? 0) + 1;
}

function byCount(map: Count): Count {
  return Object.fromEntries(Object.entries(map).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh")));
}

function tally(qs: Question[]) {
  const level: Count = { "1": 0, "2": 0, "3": 0 };
  const topic: Count = {};
  const type: Count = { 单选: 0, 多选: 0, 填空: 0, 解答: 0 };
  const kind: Count = { 原创: 0, 改编: 0 };
  for (const q of qs) {
    bump(level, String(q.level));
    bump(topic, q.topic);
    bump(type, q.type);
    bump(kind, q.kind);
  }
  return { questions: qs.length, kind, level, type, topic: byCount(topic) };
}

function paperQuestions(subject: string) {
  return Object.values(PAPERS)
    .filter((paper) => paper.subject === subject)
    .reduce((n, paper) => n + paper.sections.reduce((m, section) => m + section.qs.length, 0), 0);
}

async function sitemapCount(): Promise<{ urls: number | null; source: string | null }> {
  const file = path.resolve("src/app/sitemap.ts");
  if (!existsSync(file)) return { urls: null, source: null };
  const mod = (await import(file)) as { default?: () => Promise<{ url: string }[]> | { url: string }[] };
  if (typeof mod.default !== "function") return { urls: null, source: "src/app/sitemap.ts" };
  const urls = await mod.default();
  return { urls: urls.length, source: "src/app/sitemap.ts" };
}

const banks = Object.fromEntries(Object.values(BANKS).map((bank) => [bank.id, { subject: bank.subject, ...tally(bank.qs) }]));
const subjects = [...new Set(Object.values(BANKS).map((bank) => bank.subject))];
const papers = Object.fromEntries(
  subjects.map((subject) => {
    const list = Object.values(PAPERS).filter((paper) => paper.subject === subject);
    return [subject, { papers: list.length, questions: paperQuestions(subject) }];
  }),
);
const lessonsByCourse = Object.fromEntries(
  COURSES.map((course) => [
    course.id,
    {
      subject: course.subject,
      title: course.title,
      pages: course.books.reduce((n, book) => n + book.chapters.filter((chapter) => chapter.slug).length, 0),
    },
  ]),
);
const math = COURSES.find((course) => course.id === "math");
const mathByBook = (math?.books ?? []).map((book) => ({
  id: book.id,
  title: book.title,
  pages: book.chapters.filter((chapter) => chapter.slug).length,
}));
const pages = sitePages();
const pageCounts = pages.reduce<Count>((map, page) => {
  bump(map, page.kind);
  return map;
}, {});

function cell(value: string | number, width: number) {
  const text = String(value);
  const wide = [...text].reduce((n, ch) => n + (ch.charCodeAt(0) > 255 ? 2 : 1), 0);
  return text + " ".repeat(Math.max(1, width - wide));
}

function row(cols: (string | number)[], widths: number[]) {
  return cols.map((col, i) => cell(col, widths[i])).join("");
}

function table(report: {
  bankTotal: number;
  paperTotal: { papers: number; questions: number };
  lessons: { total: number };
  pages: { total: number };
  sitemap: { urls: number | null };
}) {
  const lines: string[] = ["题库"];
  const bankWidths = [8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6];
  lines.push(row(["学科", "题数", "原创", "改编", "L1", "L2", "L3", "单选", "多选", "填空", "解答"], bankWidths));
  for (const bank of Object.values(BANKS)) {
    const t = banks[bank.id];
    lines.push(
      row(
        [bank.subject, t.questions, t.kind.原创, t.kind.改编, t.level["1"], t.level["2"], t.level["3"], t.type.单选, t.type.多选, t.type.填空, t.type.解答],
        bankWidths,
      ),
    );
  }
  lines.push(`合计 ${report.bankTotal}`, "");
  for (const bank of Object.values(BANKS)) {
    lines.push(`${bank.subject}考点`);
    for (const [topic, n] of Object.entries(banks[bank.id].topic)) lines.push(`  ${topic}  ${n}`);
    lines.push("");
  }
  lines.push("模拟卷", row(["学科", "套数", "题数"], [8, 6, 6]));
  for (const subject of subjects) {
    const paper = papers[subject];
    lines.push(row([subject, paper.papers, paper.questions], [8, 6, 6]));
  }
  lines.push(`合计 ${report.paperTotal.papers} 套，${report.paperTotal.questions} 题`, "");
  lines.push("课程页（curriculum.ts 里有 slug）", row(["课程", "页数"], [8, 6]));
  for (const course of COURSES) {
    const label = course.id === "ial" ? "IAL" : course.subject;
    lines.push(row([label, lessonsByCourse[course.id].pages], [8, 6]));
  }
  lines.push(`合计 ${report.lessons.total}`, "数学按书");
  for (const book of mathByBook) lines.push(`  ${book.title}  ${book.pages}`);
  lines.push("", `页面总数 ${report.pages.total}`, `sitemap 网址数 ${report.sitemap.urls === null ? "（尚未生成）" : report.sitemap.urls}`);
  return lines.join("\n");
}

async function main() {
  const report = {
    banks,
    bankTotal: Object.values(BANKS).reduce((n, bank) => n + bank.qs.length, 0),
    papers,
    paperTotal: {
      papers: Object.keys(PAPERS).length,
      questions: Object.values(PAPERS).reduce((n, paper) => n + paper.sections.reduce((m, section) => m + section.qs.length, 0), 0),
    },
    lessons: {
      byCourse: lessonsByCourse,
      mathByBook,
      total: Object.values(lessonsByCourse).reduce((n, course) => n + course.pages, 0),
    },
    pages: {
      byKind: pageCounts,
      total: pages.length,
      note: "页面总数是 sitemap 应列出的网址：首页、课程目录、有 slug 的课、高考总览、真题拆解、错题本、易错点、组卷、题库、模拟卷和讲评。不含打印页。",
    },
    sitemap: await sitemapCount(),
  };
  console.log(JSON.stringify(report, null, 2));
  if (!process.argv.includes("--json")) {
    console.log("");
    console.log(table(report));
  }
}

main();
