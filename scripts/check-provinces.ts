/**
 * Checks the province → paper table and the 卷型 labels and filter built on it.
 *   npm run check:provinces            prints the numbers and exits 1 on any failure
 *   npm run check:provinces -- --json  the same numbers as JSON
 */
import { BANKS, PAPERS } from "../src/lessons/gaokao/bank";
import {
  MINE,
  PROVINCES,
  SOURCES,
  fitsProvince,
  matchesPaper,
  paperOptions,
  paperTagOfPaper,
  paperTags,
} from "../src/lessons/gaokao/bank/provinces";

const fails: string[] = [];
const ok = (cond: boolean, msg: string) => {
  if (!cond) fails.push(msg);
};

/* 1. the table: 31 provinces, each once, split 11 / 17 / 3 */
const names = PROVINCES.map((p) => p.name);
const ALL31 = "北京 天津 河北 山西 内蒙古 辽宁 吉林 黑龙江 上海 江苏 浙江 安徽 福建 江西 山东 河南 湖北 湖南 广东 广西 海南 重庆 四川 贵州 云南 西藏 陕西 甘肃 青海 宁夏 新疆".split(" ");
ok(names.length === 31, `省份数 ${names.length} ≠ 31`);
ok(new Set(names).size === names.length, "有重复的省份");
for (const n of ALL31) ok(names.includes(n), `缺少 ${n}`);
const byMath = (m: string) => PROVINCES.filter((p) => p.math === m).length;
const split = { I: byMath("新课标Ⅰ卷"), II: byMath("新课标Ⅱ卷"), own: PROVINCES.filter((p) => !p.math.startsWith("新课标")).length };
ok(split.I === 11 && split.II === 17 && split.own === 3, `数学卷分组 ${JSON.stringify(split)}，应为 Ⅰ卷 11、Ⅱ卷 17、自主命题 3`);

/* 2. every row has a source that exists, and says how sure it is */
const srcIds = new Set(SOURCES.map((s) => s.id));
let rowsWithSource = 0;
for (const p of PROVINCES) {
  const good = p.sources.length > 0 && p.sources.every((id) => srcIds.has(id));
  if (good) rowsWithSource++;
  ok(good, `${p.name} 的来源缺失或编号不存在`);
  ok(!!p.mathSure && !!p.electivesSure, `${p.name} 没有标确定程度`);
  ok(p.mathSure !== "未确认" || !!p.note, `${p.name} 数学未确认却没有说明`);
  ok(p.electivesSure !== "未确认" || !!p.note, `${p.name} 选考未确认却没有说明`);
}
for (const s of SOURCES) ok(/^https?:\/\//.test(s.url), `来源 ${s.id} 地址不对`);
const unconfirmed = PROVINCES.filter((p) => p.mathSure === "未确认" || p.electivesSure === "未确认").map((p) => p.name);

/* 3. tag extraction on fixed examples */
const CASES: [string, string[]][] = [
  ["原创 · 题型参照 2026 新课标Ⅱ卷第 17 题、Ⅰ卷第 16 题", ["新课标Ⅰ卷", "新课标Ⅱ卷"]],
  ["原创 · 题型参照 2024 年新课标Ⅰ卷第 19 题的类型", ["新课标Ⅰ卷"]],
  ["原创 · 题型参照 2025 年新课标Ⅱ卷第 19 题的情境类型", ["新课标Ⅱ卷"]],
  ["改编 · 题型参照 2024 年高考江苏卷第 16 题", ["江苏卷"]],
  ["原创 · 题型参照 2024 年理综新课标卷第 8 题、甲卷第 9 题", ["新课标卷", "全国甲卷"]],
  ["原创 · 题型参照 2026 年高考化学全国卷第 13 题", ["全国卷"]],
  ["原创 · 物理模拟卷一第 1 题 · 题型：近代物理常识（新高考卷第 1 题的常见位置）", []],
  ["原创 · 常考题型：复数除法与模（新高考卷单选第 1–2 题的常见位置）", []],
  ["原创 · 模拟卷二第 3 题 · 题型参照 2025 年新课标Ⅰ卷第 6 题", ["新课标Ⅰ卷"]],
];
let casesOk = 0;
for (const [ref, want] of CASES) {
  const got = paperTags(ref).sort();
  const good = JSON.stringify(got) === JSON.stringify([...want].sort());
  if (good) casesOk++;
  ok(good, `标签提取：“${ref}” 得到 ${JSON.stringify(got)}，应为 ${JSON.stringify(want)}`);
}

/* 4. every question: a ref that names a specific year's paper must get a tag */
const allQs = [...Object.values(BANKS).flatMap((b) => b.qs), ...Object.values(PAPERS).flatMap((p) => p.sections.flatMap((s) => s.qs))];
const citesReal = (ref: string) => /20\d\d\s*年?\s*(高考)?[^，。；]{0,8}卷/.test(ref.replace(/模拟卷|本卷/g, ""));
const tagged = allQs.filter((q) => paperTags(q.ref).length > 0);
const missed = allQs.filter((q) => citesReal(q.ref) && paperTags(q.ref).length === 0);
for (const q of missed) fails.push(`${q.id} 写了真题出处却没有卷型标签：${q.ref}`);

/* 5. mock papers: every one has a label; maths papers keep the 新课标卷 structure 8 / 3 / 3 / 5 */
const paperLabels: Record<string, string> = {};
for (const p of Object.values(PAPERS)) {
  const tag = paperTagOfPaper(p);
  paperLabels[p.id] = tag;
  ok(!!tag, `${p.id} 没有卷型标签`);
  if (p.subject === "数学") {
    const qs = p.sections.flatMap((s) => s.qs);
    const n = (t: string) => qs.filter((q) => q.type === t).length;
    const shape = [n("单选"), n("多选"), n("填空"), n("解答")].join("/");
    ok(shape === "8/3/3/5", `${p.id} 题型结构 ${shape}，不是新课标卷的 8/3/3/5`);
  }
}
const labelCount = Object.values(paperLabels).reduce<Record<string, number>>((m, t) => ((m[t] = (m[t] ?? 0) + 1), m), {});

/* 6. the filter: 全部 keeps everything; each tag keeps exactly the questions carrying it; 我考的卷 = fitsProvince */
let filterChecks = 0;
const mineCounts: Record<string, Record<string, number>> = {};
for (const b of Object.values(BANKS)) {
  ok(b.qs.filter((q) => matchesPaper(q, "全部", undefined)).length === b.qs.length, `${b.id}：全部 没有保留所有题`);
  ok(b.qs.filter((q) => matchesPaper(q, MINE, undefined)).length === b.qs.length, `${b.id}：没选省份时 我考的卷 应该不过滤`);
  filterChecks += 2;
  for (const [tag, n] of paperOptions(b.qs)) {
    const got = b.qs.filter((q) => matchesPaper(q, tag, undefined));
    ok(got.length === n && got.every((q) => paperTags(q.ref).includes(tag)), `${b.id}：卷型 ${tag} 筛出 ${got.length} 题，选项写的是 ${n}`);
    filterChecks++;
  }
  for (const pr of PROVINCES) {
    const got = b.qs.filter((q) => matchesPaper(q, MINE, pr)).map((q) => q.id);
    const want = b.qs.filter((q) => fitsProvince(paperTags(q.ref), q.subject, pr)).map((q) => q.id);
    ok(JSON.stringify(got) === JSON.stringify(want), `${b.id} × ${pr.name}：我考的卷 筛选不一致`);
    filterChecks++;
    (mineCounts[b.id] ??= {})[pr.name] = got.length;
  }
}
// a 新课标Ⅰ卷 province never sees a question that only cites Ⅱ卷, and the other way round
const math = BANKS.math.qs;
const zj = PROVINCES.find((p) => p.name === "浙江")!;
const hn = PROVINCES.find((p) => p.name === "海南")!;
const bj = PROVINCES.find((p) => p.name === "北京")!;
ok(math.filter((q) => matchesPaper(q, MINE, zj)).every((q) => !(paperTags(q.ref).length === 1 && paperTags(q.ref)[0] === "新课标Ⅱ卷")), "浙江 筛出了只参照Ⅱ卷的题");
ok(math.filter((q) => matchesPaper(q, MINE, hn)).every((q) => !(paperTags(q.ref).length === 1 && paperTags(q.ref)[0] === "新课标Ⅰ卷")), "海南 筛出了只参照Ⅰ卷的题");
ok(math.filter((q) => matchesPaper(q, MINE, bj)).length === 0, "北京 不考新课标卷，数学 我考的卷 应为 0 题");

const out = {
  provinces: names.length,
  mathSplit: split,
  rowsWithSource,
  sources: SOURCES.length,
  officialSources: SOURCES.filter((s) => s.official).length,
  unconfirmed,
  tagCases: `${casesOk}/${CASES.length}`,
  questions: allQs.length,
  taggedQuestions: tagged.length,
  citesRealButUntagged: missed.length,
  paperLabels: labelCount,
  filterChecks,
  mathMineCounts: { 浙江: mineCounts.math["浙江"], 海南: mineCounts.math["海南"], 北京: mineCounts.math["北京"] },
  fails: fails.length,
};

if (process.argv.includes("--json")) console.log(JSON.stringify(out, null, 2));
else {
  console.log(`省份 ${out.provinces}（Ⅰ卷 ${split.I} · Ⅱ卷 ${split.II} · 自主命题 ${split.own}），有来源的行 ${rowsWithSource}/31`);
  console.log(`来源 ${out.sources} 个，其中官方 ${out.officialSources} 个；有未确认项的省份：${unconfirmed.join("、")}`);
  console.log(`标签提取样例 ${out.tagCases}；全部 ${out.questions} 题中 ${out.taggedQuestions} 题有卷型标签，写了真题出处却没标签 ${out.citesRealButUntagged} 题`);
  console.log(`模拟卷标签：${Object.entries(labelCount).map(([t, n]) => `${t} ${n}`).join("、")}`);
  console.log(`筛选检查 ${filterChecks} 项；数学“我考的卷”：浙江 ${out.mathMineCounts.浙江} 题、海南 ${out.mathMineCounts.海南} 题、北京 ${out.mathMineCounts.北京} 题`);
}
if (fails.length) {
  console.error(`\n${fails.length} 项不通过：\n${fails.map((f) => `  - ${f}`).join("\n")}`);
  process.exit(1);
}
if (!process.argv.includes("--json")) console.log("provinces ok");
