/**
 * `npm run stats`: the numbers the site's acceptance checks are measured with.
 *
 * Prints a table, then the same data as JSON. `npm run stats -- --json` prints the JSON only, for
 * scripts and PR descriptions. Every count comes from the shipped data (BANKS, PAPERS, ZHENTI,
 * curriculum.ts) or the route files under src/app, never from a number typed by hand.
 */
import fs from "node:fs";
import path from "node:path";

import { BANKS, PAPERS } from "../src/lessons/gaokao/bank/index";
import type { Question } from "../src/lessons/gaokao/bank/types";
import { ZHENTI } from "../src/lessons/gaokao/bank/zhenti";
import { COURSES } from "../src/lib/curriculum";

const ROOT = path.resolve(__dirname, "..");
const APP = path.join(ROOT, "src/app");

type Count = Record<string, number>;
const tally = <T>(xs: T[], key: (x: T) => string): Count => {
  const out: Count = {};
  for (const x of xs) out[key(x)] = (out[key(x)] ?? 0) + 1;
  return Object.fromEntries(Object.entries(out).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh")));
};

function questionStats(qs: Question[]) {
  const level = { 1: 0, 2: 0, 3: 0 } as Record<1 | 2 | 3, number>;
  for (const q of qs) level[q.level]++;
  return {
    total: qs.length,
    level,
    level3Share: qs.length ? Math.round((level[3] / qs.length) * 1000) / 10 : 0,
    type: tally(qs, (q) => q.type),
    kind: tally(qs, (q) => q.kind),
    topic: tally(qs, (q) => q.topic),
  };
}

// ---- 题库 ----
const banks = Object.fromEntries(Object.values(BANKS).map((b) => [b.id, { subject: b.subject, ...questionStats(b.qs) }]));

/**
 * 数学六个核心板块。题库的 topic 按这张表归到板块里；新加 topic 时在这里补上，没归类的进“其他”。
 * 计数原理归到概率统计，直线与圆单列在“其他”（不算进圆锥曲线）。
 */
export const MATH_BLOCKS: Record<string, string[]> = {
  函数与导数: ["导数", "函数性质", "函数与方程", "指数与对数"],
  三角函数与解三角形: ["三角函数", "三角恒等变换", "解三角形"],
  数列: ["数列"],
  立体几何: ["立体几何"],
  圆锥曲线: ["圆锥曲线"],
  概率统计: ["概率", "概率统计", "统计", "计数原理"],
};
const blockOf = (topic: string) => Object.entries(MATH_BLOCKS).find(([, ts]) => ts.includes(topic))?.[0] ?? "其他";
const mathQs = BANKS.math.qs;
const mathBlocks = Object.fromEntries(
  [...Object.keys(MATH_BLOCKS), "其他"].map((b) => {
    const qs = mathQs.filter((q) => blockOf(q.topic) === b);
    return [b, { total: qs.length, level3: qs.filter((q) => q.level === 3).length, topics: [...new Set(qs.map((q) => q.topic))] }];
  }),
);
const mathExtra = {
  newDefinition: mathQs.filter((q) => q.topic === "新定义").length,
  solution: mathQs.filter((q) => q.type === "解答").length,
};

// ---- 模拟卷 ----
const paperList = Object.values(PAPERS);
const papers: Record<string, { papers: number; questions: number; ids: string[] }> = {};
for (const p of paperList) {
  const s = (papers[p.subject] ??= { papers: 0, questions: 0, ids: [] });
  s.papers++;
  s.questions += p.sections.reduce((n, sec) => n + sec.qs.length, 0);
  s.ids.push(p.id);
}

// ---- 课程页 ----
const lessons = Object.fromEntries(
  COURSES.map((c) => [
    c.id,
    {
      subject: c.subject,
      title: c.title,
      chapters: c.books.reduce((n, b) => n + b.chapters.length, 0),
      pages: c.books.reduce((n, b) => n + b.chapters.filter((ch) => ch.slug).length, 0),
      byBook: Object.fromEntries(c.books.map((b) => [`${b.id} ${b.title}`, b.chapters.filter((ch) => ch.slug).length])),
    },
  ]),
);

// ---- 全站可收录的页面（从 src/app 的路由文件展开，不含打印版） ----
function routeFiles(dir: string, rel = ""): string[] {
  const out: string[] = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) out.push(...routeFiles(path.join(dir, e.name), `${rel}/${e.name}`));
    else if (e.name === "page.tsx") out.push(rel || "/");
  }
  return out.sort();
}

const lessonPaths = COURSES.flatMap((c) => c.books.flatMap((b) => b.chapters.flatMap((ch) => (ch.slug ? [`/${c.id}/${ch.slug}`] : []))));
const EXPAND: Record<string, () => string[]> = {
  "/[course]": () => COURSES.map((c) => `/${c.id}`),
  "/[course]/[lesson]": () => lessonPaths,
  "/gaokao/tiku/[subject]": () => Object.keys(BANKS).map((id) => `/gaokao/tiku/${id}`),
  "/gaokao/moni/[paper]": () => Object.keys(PAPERS).map((id) => `/gaokao/moni/${id}`),
  "/gaokao/moni/[paper]/jiangping": () => Object.keys(PAPERS).map((id) => `/gaokao/moni/${id}/jiangping`),
};
/** Printable copies of pages that are already listed: not separate pages for a search engine. */
const NOT_INDEXED = new Set(["/gaokao/moni/[paper]/print"]);

const routes = routeFiles(APP);
const unknownDynamic = routes.filter((r) => r.includes("[") && !EXPAND[r] && !NOT_INDEXED.has(r));
const sitePages = routes.filter((r) => !NOT_INDEXED.has(r)).flatMap((r) => (EXPAND[r] ? EXPAND[r]() : r.includes("[") ? [] : [r]));

// ---- sitemap（阶段 1 之后才有 src/app/sitemap.ts） ----
async function sitemapPaths(): Promise<string[] | null> {
  const file = path.join(APP, "sitemap.ts");
  if (!fs.existsSync(file)) return null;
  const mod = await import(file);
  const entries: { url: string }[] = await mod.default();
  return entries.map((e) => new URL(e.url).pathname.replace(/(.)\/$/, "$1"));
}

async function main() {
  const sm = await sitemapPaths();
  const sitemapUrls = sm ? sm.length : null;
  const sitemapDiff = sm && {
    missing: sitePages.filter((p) => !sm.includes(p)),
    extra: sm.filter((p) => !sitePages.includes(p)),
    duplicates: sm.filter((p, i) => sm.indexOf(p) !== i),
  };
  const data = {
    generatedAt: new Date().toISOString(),
    banks,
    bankTotal: Object.values(banks).reduce((n, b) => n + b.total, 0),
    mathBlocks,
    mathExtra,
    papers,
    paperTotal: paperList.length,
    paperQuestionTotal: Object.values(papers).reduce((n, p) => n + p.questions, 0),
    zhenti: { papers: ZHENTI.length, items: ZHENTI.reduce((n, z) => n + z.items.length, 0) },
    lessons,
    lessonPageTotal: lessonPaths.length,
    sitePages: { total: sitePages.length, routeFiles: routes, unexpandedDynamicRoutes: unknownDynamic },
    sitemapUrls,
    sitemapDiff,
  };

  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(data, null, 2));
    return;
  }

  const rows = (title: string, head: string[], body: (string | number)[][]) => {
    console.log(`\n## ${title}`);
    console.table(body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]]))));
  };

  rows(
    "题库",
    ["题库", "学科", "题数", "L1", "L2", "L3", "L3 占比%", "原创", "改编", "单选", "多选", "填空", "解答", "考点数"],
    Object.entries(banks).map(([id, b]) => [
      id, b.subject, b.total, b.level[1], b.level[2], b.level[3], b.level3Share,
      b.kind["原创"] ?? 0, b.kind["改编"] ?? 0, b.type["单选"] ?? 0, b.type["多选"] ?? 0, b.type["填空"] ?? 0, b.type["解答"] ?? 0,
      Object.keys(b.topic).length,
    ]),
  );
  rows("模拟卷", ["学科", "套数", "总题数"], Object.entries(papers).map(([s, p]) => [s, p.papers, p.questions]));
  rows("课程页", ["课程", "学科", "章节数", "已上线页数"], Object.entries(lessons).map(([id, l]) => [id, l.subject, l.chapters, l.pages]));
  rows("数学按书", ["书", "已上线页数"], Object.entries(lessons.math.byBook).map(([b, n]) => [b, n]));
  rows(
    "数学六大板块",
    ["板块", "题数", "L3", "包含考点"],
    Object.entries(mathBlocks).map(([b, x]) => [b, x.total, x.level3, x.topics.join("、")]),
  );
  rows("数学题库其他指标", ["项", "数"], [["新定义", mathExtra.newDefinition], ["解答题", mathExtra.solution]]);
  rows("数学题库考点", ["考点", "题数"], Object.entries(banks.math.topic).map(([t, n]) => [t, n]));
  rows(
    "合计",
    ["项", "数"],
    [
      ["题库题数", data.bankTotal],
      ["模拟卷套数", data.paperTotal],
      ["模拟卷题数", data.paperQuestionTotal],
      ["真题拆解（卷 / 条）", `${data.zhenti.papers} / ${data.zhenti.items}`],
      ["课程页数", data.lessonPageTotal],
      ["全站可收录页面数（不含打印版）", data.sitePages.total],
      ["sitemap 网址数", sitemapUrls ?? "（还没有 sitemap）"],
      ["sitemap 缺的页面 / 多出的网址 / 重复", sitemapDiff ? `${sitemapDiff.missing.length} / ${sitemapDiff.extra.length} / ${sitemapDiff.duplicates.length}` : "—"],
    ],
  );
  if (unknownDynamic.length) console.warn(`\n警告：这些动态路由没有展开规则，没算进页面数：${unknownDynamic.join(", ")}`);
  console.log("\n## JSON");
  console.log(JSON.stringify(data, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
