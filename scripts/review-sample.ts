/**
 * Writes docs/review-sample.md: a fixed random sample for teachers to spot-check, per subject
 * 20 questions (question bank + mock papers) and 3 人教版 lesson pages.
 *
 *   npm run review-sample            regenerate the file
 *   npm run review-sample -- --check  exit 1 if the file differs from what the data gives now
 *
 * The sample is fixed by SEED: every question and lesson gets a score hash(SEED, id) and the
 * lowest scores are picked. The same data always gives the same sample, and adding questions later
 * only changes the sample where a new question scores lower than one already picked.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { BANKS, PAPERS } from "../src/lessons/gaokao/bank";
import { LEVEL, type Question, type Subject } from "../src/lessons/gaokao/bank/types";
import { COURSES } from "../src/lib/curriculum";

const SEED = "k12-review-2026-12";
const PER_SUBJECT = 20;
const LESSONS_PER_SUBJECT = 3;
const SITE = "https://succeed-in-gaokao.vercel.app";
const OUT = join(process.cwd(), "docs/review-sample.md");
const SUBJECTS: Subject[] = ["数学", "物理", "化学", "生物", "地理"];
/** 人教版 course per subject (IAL physics is not a 高考 course). */
const COURSE: Record<Subject, string> = { 数学: "math", 物理: "rjb", 化学: "chem", 生物: "bio", 地理: "geo" };

/** 32-bit FNV-1a, then a murmur-style finaliser so close ids spread out. */
function score(id: string) {
  let h = 0x811c9dc5;
  for (const ch of `${SEED}:${id}`) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}
const pick = <T,>(xs: T[], key: (x: T) => string, n: number) =>
  [...xs].sort((a, b) => score(key(a)) - score(key(b)) || key(a).localeCompare(key(b))).slice(0, n);

type Item = { q: Question; where: string; href: string };

function pool(subject: Subject): Item[] {
  const items: Item[] = [];
  for (const b of Object.values(BANKS)) {
    if (b.subject !== subject) continue;
    b.qs.forEach((q) => items.push({ q, where: `${b.title}第 ${b.qs.indexOf(q) + 1} 题`, href: `${SITE}/gaokao/tiku/${b.id}#${q.id}` }));
  }
  for (const p of Object.values(PAPERS)) {
    if (p.subject !== subject) continue;
    const all = p.sections.flatMap((s) => s.qs);
    all.forEach((q, i) => items.push({ q, where: `${p.title}第 ${i + 1} 题`, href: `${SITE}/gaokao/moni/${p.id}/jiangping#r-${q.id}` }));
  }
  return items;
}

const cell = (s: string) => s.replaceAll("|", "\\|").replaceAll("\n", " ");

function render() {
  const lines: string[] = [
    "# 质量抽查样本",
    "",
    "给老师抽查题目和课程页用。每科从题库和模拟卷里抽 20 道题，从人教版课程里抽 3 个课程页。",
    "",
    `这份文件由 \`npm run review-sample\` 生成，抽样用固定的种子（\`${SEED}\`）：同样的题目数据重跑，结果完全一样；\`npm run review-sample -- --check\` 可以确认文件和数据一致。以后加新题，只有排得更靠前的新题才会替换样本里的题。`,
    "",
    "填写方法：在“审核人”写名字，“结论”写 通过 / 小问题 / 有错，“问题”写具体哪一步、哪个数、哪句话不对。题目链接直接打开那道题（讲评页会自动展开）。",
    "",
  ];
  let qTotal = 0;
  let lTotal = 0;
  for (const subject of SUBJECTS) {
    const items = pool(subject);
    const qs = pick(items, (it) => it.q.id, PER_SUBJECT);
    const course = COURSES.find((c) => c.id === COURSE[subject])!;
    const lessons = course.books.flatMap((b) => b.chapters.filter((c) => c.slug).map((c) => ({ book: b, ch: c })));
    const ls = pick(lessons, (l) => `${course.id}/${l.ch.slug}`, LESSONS_PER_SUBJECT);
    qTotal += qs.length;
    lTotal += ls.length;

    lines.push(`## ${subject}`, "", `题目：从 ${items.length} 道中抽 ${qs.length} 道。`, "");
    lines.push("| # | 题目 | 位置 | 题型 · 考点 · 难度 | 审核人 | 结论 | 问题 |", "| --- | --- | --- | --- | --- | --- | --- |");
    qs.forEach((it, i) =>
      lines.push(`| ${i + 1} | [${cell(it.q.id)}](${it.href}) | ${cell(it.where)} | ${cell(`${it.q.type} · ${it.q.topic} · ${LEVEL[it.q.level]}`)} |  |  |  |`),
    );
    lines.push("", `课程页：从 ${course.title} 的 ${lessons.length} 页中抽 ${ls.length} 页。`, "");
    lines.push("| # | 课程页 | 所在 | 审核人 | 结论 | 问题 |", "| --- | --- | --- | --- | --- | --- |");
    ls.forEach((l, i) =>
      lines.push(`| ${i + 1} | [${cell(l.ch.title)}](${SITE}/${course.id}/${l.ch.slug}) | ${cell(`${l.book.title} ${l.ch.no}`)} |  |  |  |`),
    );
    lines.push("");
  }
  return { text: lines.join("\n"), qTotal, lTotal };
}

const { text, qTotal, lTotal } = render();
if (process.argv.includes("--check")) {
  let old = "";
  try {
    old = readFileSync(OUT, "utf8");
  } catch {}
  if (old !== text) {
    console.error("docs/review-sample.md differs from the data: run `npm run review-sample`.");
    process.exit(1);
  }
  console.log(`docs/review-sample.md is up to date: ${qTotal} questions, ${lTotal} lesson pages`);
} else {
  writeFileSync(OUT, text);
  console.log(`wrote docs/review-sample.md: ${qTotal} questions, ${lTotal} lesson pages`);
}
