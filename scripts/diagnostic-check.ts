/**
 * npm run check:diagnostic
 *
 * Checks the 数学摸底 (/gaokao/zhenduan/math) and the 复习路线 (/gaokao/luxian) with the same data
 * and functions the pages use:
 * - the paper: 25 minutes, every core 板块 ≥ 2 questions, objective questions only;
 * - three answer sheets (all right, all wrong, only 导数 and 圆锥曲线 wrong): the weak 板块 and their
 *   order, and for every weak 板块 that each link has a page and each bank filter shows questions;
 * - the 复习路线: which round is highlighted on 2026-12-20, 2027-03-15, 2027-05-20 (and the edges),
 *   and that every link has a page.
 */
import fs from "node:fs";
import path from "node:path";

import { BANKS } from "../src/lessons/gaokao/bank";
import { inBankFilter, parseBankHash } from "../src/lessons/gaokao/bank/filter";
import { autoScore, type Answer } from "../src/lessons/gaokao/bank/score";
import type { Question } from "../src/lessons/gaokao/bank/types";
import { PHASES, phaseFor, type PhaseId } from "../src/lessons/gaokao/luxian";
import { ADVICE, BLOCKS, CORE_BLOCKS, correctAnswer, DIAG_MINUTES, DIAG_PAPER } from "../src/lessons/gaokao/zhenduan/math";
import { adviceLevel, blockScores, isWeak, rankBlocks, type BlockScore } from "../src/lessons/gaokao/zhenduan/rank";
import { COURSES } from "../src/lib/curriculum";
import { isKnownPath } from "../src/lib/known-routes";

const ROOT = path.join(__dirname, "..");
const APP = path.join(ROOT, "src", "app");
let failures = 0;
let checks = 0;
function ok(cond: boolean, msg: string) {
  checks++;
  if (!cond) {
    failures++;
    console.error(`✗ ${msg}`);
  }
}

/* ───────── which URLs have a page ───────── */

const bank = BANKS.math.qs;
const bankIds = new Set(bank.map((q) => q.id));
const gaokaoHub = fs.readFileSync(path.join(APP, "gaokao", "page.tsx"), "utf8");

/** Does this href (path + optional hash) land on a real page, and does its hash point at something? */
function routeError(href: string): string | null {
  const [p, hash = ""] = href.split("#");
  if (!isKnownPath(p)) return `${p} is not a known route (src/lib/known-routes.ts)`;
  const s = p.split("/").filter(Boolean);
  if (s[0] === "gaokao") {
    if (s.length === 1) {
      if (hash && !gaokaoHub.includes(`id="${hash}"`)) return `/gaokao has no section #${hash}`;
      return null;
    }
    if (s[1] === "tiku") {
      if (s[2] !== "math" || !hash) return null;
      if (bankIds.has(hash)) return null;
      const f = parseBankHash(`#${hash}`);
      if (!f.topic && !f.level) return `${href}: the hash is neither a question id nor a filter`;
      const n = bank.filter((q) => inBankFilter(q, f)).length;
      return n > 0 ? null : `${href}: the bank filter shows no question`;
    }
    if (s[1] === "moni") return null; // isKnownPath checked the paper id and sub-page
    const file = path.join(APP, ...s, "page.tsx");
    return fs.existsSync(file) ? null : `${p} has no page file`;
  }
  const course = COURSES.find((c) => c.id === s[0]);
  if (!course) return `${p}: no such course`;
  if (s.length === 2 && !fs.existsSync(path.join(ROOT, "src", "lessons", s[0], s[1]))) return `${p}: no lesson folder src/lessons/${s[0]}/${s[1]}`;
  return null;
}
const linkOk = (href: string, where: string) => {
  const e = routeError(href);
  ok(e === null, `${where}: ${e}`);
};

/* ───────── the paper ───────── */

const all = DIAG_PAPER.sections.flatMap((s) => s.qs);
ok(DIAG_PAPER.minutes === 25 && DIAG_MINUTES === 25, `摸底 time limit is ${DIAG_PAPER.minutes} min, expected 25`);
ok(all.length >= 14 && all.length <= 16, `摸底 has ${all.length} questions, expected about 15`);
ok(all.every((q) => q.type !== "解答"), "摸底 must be auto-scored: no 解答题");
ok(new Set(all.map((q) => q.id)).size === all.length, "摸底 repeats a question");
ok(all.every((q) => bankIds.has(q.id)), "every 摸底 question is in the maths bank");
ok(DIAG_PAPER.sections.length === BLOCKS.length, "one section per 板块");
const perBlock = BLOCKS.map((b, i) => [b.id, DIAG_PAPER.sections[i].qs.length] as const);
for (const id of CORE_BLOCKS) {
  const n = perBlock.find(([b]) => b === id)?.[1] ?? 0;
  ok(n >= 2, `core 板块 ${id} has ${n} questions, expected ≥ 2`);
}
for (const b of BLOCKS) for (const q of DIAG_PAPER.sections[BLOCKS.indexOf(b)].qs) ok(b.topics.includes(q.topic), `${q.id} (${q.topic}) sits in 板块 ${b.name}, which does not list that topic`);

/* ───────── every piece of advice, whatever the result ───────── */

for (const a of ADVICE) {
  for (const l of a.lessons) linkOk(l.href, `${a.name} lesson`);
  for (const lv of ["low", "high"] as const) {
    const set = a[lv];
    linkOk(set.drill.href, `${a.name} ${lv} drill`);
    ok(set.drill.count > 0, `${a.name} ${lv} drill counts no question`);
    const f = parseBankHash(`#${set.drill.href.split("#")[1]}`);
    ok(f.level === set.drill.level && bank.filter((q) => inBankFilter(q, f)).length === set.drill.count, `${a.name} ${lv}: the drill link's filter does not show the ${set.drill.count} questions its label promises`);
    ok(set.suggest.length === 3, `${a.name} ${lv}: ${set.suggest.length} suggested questions, expected 3`);
    for (const s of set.suggest) {
      linkOk(s.href, `${a.name} suggestion ${s.id}`);
      ok(!all.some((q) => q.id === s.id), `${a.name}: suggestion ${s.id} is a 摸底 question`);
    }
  }
}

/* ───────── three answer sheets ───────── */

/** A wrong answer of the same kind as the question. */
function wrongAnswer(q: Question): Answer {
  if (q.type === "单选") return [((q.answer?.[0] ?? 0) + 1) % (q.options?.length ?? 4)];
  if (q.type === "多选") return [...Array((q.options ?? []).length).keys()].filter((i) => !(q.answer ?? []).includes(i));
  return "123456789";
}

type Case = { name: string; wrong: (q: Question, block: string) => boolean; weak: string[] };
const CASES: Case[] = [
  { name: "全对", wrong: () => false, weak: [] },
  { name: "全错", wrong: () => true, weak: BLOCKS.map((b) => b.id) },
  { name: "只错导数和圆锥曲线", wrong: (q, block) => q.topic === "导数" || block === "yuanzhui", weak: ["yuanzhui", "hanshu"] },
];

const blockOf = new Map(BLOCKS.flatMap((b, i) => DIAG_PAPER.sections[i].qs.map((q) => [q.id, b.id] as const)));
const table: string[] = [];
for (const c of CASES) {
  const answers = new Map(all.map((q) => [q.id, c.wrong(q, blockOf.get(q.id) ?? "") ? wrongAnswer(q) : correctAnswer(q)]));
  const scores: BlockScore[] = blockScores(DIAG_PAPER, BLOCKS, (q) => autoScore(q, answers.get(q.id), DIAG_PAPER));
  // the generated answers really are right or wrong
  for (const q of all) {
    const got = autoScore(q, answers.get(q.id), DIAG_PAPER);
    ok(c.wrong(q, blockOf.get(q.id) ?? "") ? got === 0 : got > 0, `${c.name}: ${q.id} scored ${got}`);
  }
  const ranked = rankBlocks(scores);
  const weak = ranked.filter(isWeak);
  ok(JSON.stringify(weak.map((s) => s.id)) === JSON.stringify(c.weak), `${c.name}: weak 板块 ${weak.map((s) => s.id).join(",") || "(none)"}, expected ${c.weak.join(",") || "(none)"}`);
  for (let i = 1; i < ranked.length; i++) ok(ranked[i - 1].got / ranked[i - 1].full <= ranked[i].got / ranked[i].full, `${c.name}: ranking not ascending at ${i}`);
  for (const s of weak) {
    const a = ADVICE.find((x) => x.block === s.id);
    ok(!!a, `${c.name}: no advice for ${s.id}`);
    if (!a) continue;
    const set = a[adviceLevel(s)];
    for (const l of a.lessons) linkOk(l.href, `${c.name} ${s.name} lesson`);
    linkOk(set.drill.href, `${c.name} ${s.name} drill`);
    for (const q of set.suggest) linkOk(q.href, `${c.name} ${s.name} suggestion`);
  }
  table.push(`${c.name}：${ranked.map((s) => `${s.name} ${s.got}/${s.full}`).join("，")}；薄弱 ${weak.map((s) => s.name).join(" > ") || "无"}`);
}

/* ───────── the 复习路线 ───────── */

const DAYS: [string, PhaseId | null][] = [
  ["2026-12-14", "yilun"],
  ["2026-12-20", "yilun"],
  ["2027-02-28", "yilun"],
  ["2027-03-01", "erlun"],
  ["2027-03-15", "erlun"],
  ["2027-04-30", "erlun"],
  ["2027-05-01", "sanlun"],
  ["2027-05-20", "sanlun"],
  ["2027-06-06", "sanlun"],
  ["2027-06-07", "gaokao"],
  ["2027-06-11", null],
];
for (const [d, want] of DAYS) ok(phaseFor(d) === want, `复习路线 on ${d}: highlighted ${phaseFor(d)}, expected ${want}`);
for (const p of PHASES) for (const s of p.steps) for (const l of s.links) linkOk(l.href, `复习路线 ${p.name}`);

/* ───────── new pages are reachable ───────── */

for (const p of ["/gaokao/zhenduan/math", "/gaokao/luxian"]) linkOk(p, "new page");
const home = fs.readFileSync(path.join(APP, "page.tsx"), "utf8");
ok(home.includes(`href="/gaokao/zhenduan/math"`), "homepage links the 摸底");

console.log(`摸底：${all.length} 题，限时 ${DIAG_PAPER.minutes} 分钟；${perBlock.map(([b, n]) => `${BLOCKS.find((x) => x.id === b)?.name} ${n}`).join("，")}`);
for (const t of table) console.log(t);
console.log(`复习路线：2026-12-20 → ${phaseFor("2026-12-20")}，2027-03-15 → ${phaseFor("2027-03-15")}，2027-05-20 → ${phaseFor("2027-05-20")}`);
if (failures) {
  console.error(`diagnostic check FAILED: ${failures} of ${checks} checks`);
  process.exit(1);
}
console.log(`diagnostic check ok: ${checks} checks`);
