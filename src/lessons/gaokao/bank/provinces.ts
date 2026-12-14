/**
 * Which 高考 papers each province sits, and how that maps onto this site's questions and mock papers.
 * Pure data and functions (no React), so scripts/check-provinces.ts can test them.
 *
 * Facts are the 2026 arrangement, the latest confirmed when this was written (2026-12-14); 2027 only
 * changes 新疆 and 西藏, which start 3+1+2 in 2027. 教育部教育考试院 publishes no province-by-paper
 * list, so the 数学 split rests on education sites that all agree; each row says how sure it is and
 * cites its sources. Update this file when 2027 papers are announced.
 */
import type { Paper, Subject } from "./types";

export type Source = { id: number; title: string; url: string; date: string; official: boolean };

export const SOURCES: Source[] = [
  { id: 1, title: "新华社：2025 年高考 29 个省份实行新高考，8 省份首次落地", url: "https://www.news.cn/edu/20250607/7ea85a213c5747eca24d6699220f43fe/c.html", date: "2025-06-07", official: true },
  { id: 2, title: "教育部教育考试院：2026 年高考命题与组考总体情况（北京日报转载）", url: "https://xinwen.bjd.com.cn/content/s6a25003ee4b03fa51a7f7495.html", date: "2026-06-07", official: true },
  { id: 3, title: "中国教育在线：2026 高考试题（全国一卷、全国二卷适用地区）", url: "https://www.eol.cn/e_html/gk/gkst/", date: "2026-06", official: false },
  { id: 4, title: "新华网：8 省市公布高考综合改革方案（3+1+2，2021 年首考）", url: "http://www.xinhuanet.com/politics/2019-04/24/c_1124406948.htm", date: "2019-04-24", official: true },
  { id: 5, title: "光明日报（新华网转载）：7 省份 2024 年新高考首考", url: "http://www.xinhuanet.com/politics/20240625/fa93461dca8b4792b5a2df4a0fd0ef31/c.html", date: "2024-06-25", official: true },
  { id: 6, title: "教育部：2020 年普通高校招生工作通知（北京、天津、山东、海南新高考落地）", url: "https://www.gov.cn/zhengce/zhengceku/2020-01/10/content_5468056.htm", date: "2019-12-30", official: true },
  { id: 7, title: "新华网：浙江、上海 2017 年新高考首考", url: "http://www.xinhuanet.com/politics/2017-05/25/c_1121030605.htm", date: "2017-05-25", official: true },
  { id: 8, title: "新疆维吾尔自治区教育考试院：2027 年起实行“3+1+2”", url: "https://www.xinjiang.gov.cn/xinjiang/tzgg/202503/aa5a00d3547e44ba9bc6d0c772cbd22f.shtml", date: "2025-03-13", official: true },
  { id: 9, title: "新疆维吾尔自治区教育考试院答问（中国教育在线转载）：选考科目全区统一命题", url: "https://gaokao.eol.cn/xin_jiang/dongtai/202512/t20251215_2709362.shtml", date: "2025-12-15", official: true },
  { id: 10, title: "澎湃政务：西藏 2027 年首次实行“3+1+2”", url: "https://www.thepaper.cn/newsDetail_forward_34387912", date: "2026-11-02", official: false },
  { id: 12, title: "贵州省招生考试院 2026 年招生规定（中国教育在线转载）：选择性考试科目由我省自主命题", url: "https://gaokao.eol.cn/gui_zhou/dongtai/202606/t20260607_2742089.shtml", date: "2026-06-07", official: true },
  { id: 13, title: "陕西省 2026 年招生规定（转载）：选择性考试由省教育考试院命制", url: "https://www.sohu.com/a/1033151128_121443915", date: "2026-06-06", official: false },
  { id: 15, title: "山东教育（网易号）：2026 年高考各地试卷使用情况", url: "https://www.163.com/dy/article/KV2L574U0516BMPB.html", date: "2026-06-10", official: false },
  { id: 16, title: "搜狐（地理教研工作室）：2026 年各省地理卷分组", url: "https://www.sohu.com/a/1035557435_100941", date: "2026-06-12", official: false },
  { id: 17, title: "搜狐：选考科目联合命题（黑吉辽蒙、陕晋青宁）与 2027 年预测", url: "https://www.sohu.com/a/1094712962_120160479", date: "2026-10-30", official: false },
];

/** The 数学 paper (语文、英语 follow the same split). */
export type MathPaper = "新课标Ⅰ卷" | "新课标Ⅱ卷" | "北京卷" | "天津卷" | "上海卷";
/** Who sets 物理、化学、生物、地理. */
export type ElectivePaper = "本省命题" | "本市命题" | "本区命题" | "黑吉辽蒙同卷" | "陕晋青宁同卷";
/** 官方: an official text says so. 多源一致: several education sites agree, no official list found. 未确认: sources disagree or only one weak one. */
export type Sure = "官方" | "多源一致" | "未确认";

export type Province = {
  name: string;
  math: MathPaper;
  mathSure: Sure;
  electives: ElectivePaper;
  electivesSure: Sure;
  model: "3+3" | "3+1+2";
  /** first year of the 新高考 */
  since: number;
  note?: string;
  sources: number[];
};

const I = "新课标Ⅰ卷";
const II = "新课标Ⅱ卷";
const p = (name: string, math: MathPaper, electives: ElectivePaper, model: Province["model"], since: number, sources: number[], extra: Partial<Province> = {}): Province => ({
  name,
  math,
  mathSure: "多源一致",
  electives,
  electivesSure: "多源一致",
  model,
  since,
  sources,
  ...extra,
});

export const PROVINCES: Province[] = [
  p("北京", "北京卷", "本市命题", "3+3", 2020, [6, 3, 15]),
  p("天津", "天津卷", "本市命题", "3+3", 2020, [6, 3, 15]),
  p("上海", "上海卷", "本市命题", "3+3", 2017, [7, 3, 15]),
  p("浙江", I, "本省命题", "3+3", 2017, [7, 3, 15], { note: "选考 7 选 3，含技术。" }),
  p("山东", I, "本省命题", "3+3", 2020, [6, 3, 15]),
  p("海南", II, "本省命题", "3+3", 2020, [6, 3, 16]),
  p("河北", I, "本省命题", "3+1+2", 2021, [4, 3, 16]),
  p("江苏", I, "本省命题", "3+1+2", 2021, [4, 3, 16]),
  p("福建", I, "本省命题", "3+1+2", 2021, [4, 3, 16]),
  p("湖北", I, "本省命题", "3+1+2", 2021, [4, 3, 16]),
  p("湖南", I, "本省命题", "3+1+2", 2021, [4, 3, 16]),
  p("广东", I, "本省命题", "3+1+2", 2021, [4, 3, 16]),
  p("辽宁", II, "黑吉辽蒙同卷", "3+1+2", 2021, [4, 3, 16, 17], { electivesSure: "未确认", note: "选考科目据教育网站为黑吉辽蒙四省区同卷，未见官方说明。" }),
  p("重庆", II, "本省命题", "3+1+2", 2021, [4, 3, 16]),
  p("安徽", I, "本省命题", "3+1+2", 2024, [5, 3, 16]),
  p("江西", I, "本省命题", "3+1+2", 2024, [5, 3, 16]),
  p("黑龙江", II, "黑吉辽蒙同卷", "3+1+2", 2024, [5, 3, 16, 17], { electivesSure: "未确认", note: "选考科目据教育网站为黑吉辽蒙四省区同卷，未见官方说明。" }),
  p("吉林", II, "黑吉辽蒙同卷", "3+1+2", 2024, [5, 3, 16, 17], { electivesSure: "未确认", note: "选考科目据教育网站为黑吉辽蒙四省区同卷，未见官方说明。" }),
  p("广西", II, "本省命题", "3+1+2", 2024, [5, 3, 16]),
  p("甘肃", II, "本省命题", "3+1+2", 2024, [5, 3, 16]),
  p("贵州", II, "本省命题", "3+1+2", 2024, [5, 12, 3], { electivesSure: "官方" }),
  p("河南", I, "本省命题", "3+1+2", 2025, [1, 3, 16]),
  p("内蒙古", II, "黑吉辽蒙同卷", "3+1+2", 2025, [1, 3, 16, 17], { electivesSure: "未确认", note: "选考科目据教育网站为黑吉辽蒙四省区同卷，未见官方说明。" }),
  p("陕西", II, "陕晋青宁同卷", "3+1+2", 2025, [1, 13, 3, 16, 17], { note: "陕西的招生规定写明选考科目由省教育考试院命制；与山西、青海、宁夏同卷据教育网站，未见官方说明。" }),
  p("山西", II, "陕晋青宁同卷", "3+1+2", 2025, [1, 3, 16, 17], { electivesSure: "未确认", note: "选考科目据教育网站为陕晋青宁四省区同卷，未见官方说明。" }),
  p("青海", II, "陕晋青宁同卷", "3+1+2", 2025, [1, 3, 16, 17], { electivesSure: "未确认", note: "选考科目据教育网站为陕晋青宁四省区同卷，未见官方说明。" }),
  p("宁夏", II, "陕晋青宁同卷", "3+1+2", 2025, [1, 3, 16, 17], { electivesSure: "未确认", note: "选考科目据教育网站为陕晋青宁四省区同卷，未见官方说明。" }),
  p("四川", II, "本省命题", "3+1+2", 2025, [1, 3, 16], { electivesSure: "未确认", note: "选考科目由谁命题，教育网站说法不一，四川的招生规定没有写明。" }),
  p("云南", II, "本省命题", "3+1+2", 2025, [1, 3, 16], { electivesSure: "未确认", note: "选考科目由谁命题，教育网站说法不一。" }),
  p("新疆", II, "本区命题", "3+1+2", 2027, [2, 8, 9, 3], {
    mathSure: "未确认",
    electivesSure: "官方",
    note: "2027 年首次实行新高考（3+1+2），选考科目全区统一命题。2026 年数学用新课标Ⅱ卷，2027 年用哪套卷还没有官方公布。",
  }),
  p("西藏", II, "本区命题", "3+1+2", 2027, [2, 10, 3], {
    mathSure: "未确认",
    electivesSure: "未确认",
    note: "2027 年首次实行新高考（3+1+2）。2026 年数学用新课标Ⅱ卷，2027 年数学用哪套卷、选考科目由谁命题都还没有官方公布。",
  }),
];

export const provinceByName = (name: string) => PROVINCES.find((x) => x.name === name);

/* ───────── what a question or a mock paper refers to ───────── */

/** Real papers a question's `ref` cites, normalised (“2026 新高考二卷” → 新课标Ⅱ卷). */
export type PaperTag = string;

const OWN = ["北京", "天津", "上海", "浙江", "江苏", "山东", "广东", "湖南", "湖北", "福建", "河北", "海南", "重庆", "辽宁", "安徽", "江西"];

export function paperTags(ref: string): PaperTag[] {
  const s = ref.replace(/模拟卷|本卷|试卷/g, "");
  const out = new Set<PaperTag>();
  if (/(新课标|新高考|全国)\s*(Ⅰ|一|I(?!I))\s*卷|[、和与及]\s*Ⅰ\s*卷/.test(s)) out.add("新课标Ⅰ卷");
  if (/(新课标|新高考|全国)\s*(Ⅱ|二|II)\s*卷|(^|[^新课标高考全国Ⅰ一])二卷|[、和与及]\s*Ⅱ\s*卷/.test(s)) out.add("新课标Ⅱ卷");
  if (/新课标卷/.test(s) && !out.size) out.add("新课标卷");
  if (/甲卷/.test(s)) out.add("全国甲卷");
  if (/乙卷/.test(s)) out.add("全国乙卷");
  for (const name of OWN) if (new RegExp(`${name}卷`).test(s)) out.add(`${name}卷`);
  if (/全国卷/.test(s) && !out.size) out.add("全国卷");
  return [...out];
}

/** What a mock paper is built on, from its `format`. */
export function paperTagOfPaper(paper: Pick<Paper, "subject" | "format">): PaperTag {
  const tags = paperTags(paper.format).filter((t) => t === "新课标Ⅰ卷" || t === "新课标Ⅱ卷");
  if (paper.subject === "数学") return tags.length === 1 ? tags[0] : "新课标卷结构";
  return "新高考单科卷通用结构";
}

/** The paper this province sits in `subject`, as a sentence-friendly name. */
export function provincePaper(pr: Province, subject: Subject): string {
  if (subject === "数学") return pr.math;
  return pr.electives;
}

export type Fit = "match" | "same" | "different" | "general";

/** How well a mock paper fits a student from `pr`. */
export function paperFit(paperTag: PaperTag, subject: Subject, pr: Province): Fit {
  if (subject !== "数学") return "general";
  const onNational = pr.math === "新课标Ⅰ卷" || pr.math === "新课标Ⅱ卷";
  if (!onNational) return "different";
  return paperTag === pr.math ? "match" : "same";
}

export const FIT_TEXT: Record<Fit, string> = {
  match: "按你考的卷命制",
  same: "和你考的卷结构相同",
  different: "结构和你考的卷不同",
  general: "各省卷通用题型",
};

/** Question-bank filter: does this question cite a paper the student from `pr` sits? */
export function fitsProvince(tags: PaperTag[], subject: Subject, pr: Province): boolean {
  if (subject === "数学") return tags.includes(pr.math) || (tags.includes("新课标卷") && (pr.math === "新课标Ⅰ卷" || pr.math === "新课标Ⅱ卷"));
  return tags.includes(`${pr.name}卷`);
}

/** One-line summary of a province for the picker. */
export function provinceSummary(pr: Province) {
  const elect =
    pr.electives === "黑吉辽蒙同卷" || pr.electives === "陕晋青宁同卷"
      ? `物理、化学、生物、地理据教育网站为${pr.electives.replace("同卷", "")}四省区同一套卷`
      : `物理、化学、生物、地理由${pr.electives === "本市命题" ? "本市" : pr.electives === "本区命题" ? "本区" : "本省"}自己出卷`;
  return `数学考${pr.math}；${elect}；${pr.model === "3+3" ? "3+3 模式" : "3+1+2 模式（物理、历史选一，再从化学、生物、政治、地理中选二）"}。`;
}

/* ───────── question-bank filter ───────── */

/** The filter value that means “only questions that cite the paper I sit”. */
export const MINE = "我考的卷";
export type PaperSel = "全部" | typeof MINE | PaperTag;

type Q = { ref: string; subject: Subject };

/** Each cited paper in `qs` with how many questions cite it, most first. */
export function paperOptions(qs: Q[]): [PaperTag, number][] {
  const c = new Map<PaperTag, number>();
  for (const q of qs) for (const t of paperTags(q.ref)) c.set(t, (c.get(t) ?? 0) + 1);
  return [...c].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh"));
}

/** Does `q` pass the 卷型 filter? `MINE` with no province set lets everything through. */
export function matchesPaper(q: Q, sel: PaperSel, pr: Province | undefined): boolean {
  if (sel === "全部") return true;
  if (sel === MINE) return pr ? fitsProvince(paperTags(q.ref), q.subject, pr) : true;
  return paperTags(q.ref).includes(sel);
}
