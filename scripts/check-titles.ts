import { allHeads } from "../src/lib/page-meta";
import { baiduSiteVerification } from "../src/lib/site-origin";
import { sitePages } from "../src/lib/site-pages";
import sitemap from "../src/app/sitemap";

const SUBJECT = /数学|物理|化学|生物|地理/;
const SHAPE = /章节|题型|单选|多选|填空|解答/;

function missing(text: string): string[] {
  const gaps: string[] = [];
  if (!text.includes("高考")) gaps.push("高考");
  if (!SUBJECT.test(text)) gaps.push("学科");
  if (!SHAPE.test(text)) gaps.push("章节或题型");
  return gaps;
}

function dupes(values: string[]): Map<string, number> {
  const count = new Map<string, number>();
  for (const value of values) count.set(value, (count.get(value) ?? 0) + 1);
  return new Map([...count.entries()].filter(([, n]) => n > 1));
}

async function main() {
  const heads = allHeads();
  const titleDupes = dupes(heads.map((head) => head.title));
  const descriptionDupes = dupes(heads.map((head) => head.description));
  const gaps = heads.flatMap((head) => {
    const title = missing(head.title).map((gap) => `${head.path} title 缺${gap}`);
    const description = missing(head.description).map((gap) => `${head.path} description 缺${gap}`);
    return [...title, ...description];
  });

  const pages = sitePages();
  const urls = await sitemap();
  const pagePaths = new Set(pages.map((page) => page.path));
  const headPaths = new Set(heads.map((head) => head.path));
  const missingHeads = pages.filter((page) => !headPaths.has(page.path)).map((page) => page.path);
  const sitemapPaths = urls.map((item) => new URL(item.url).pathname || "/");
  const sitemapSet = new Set(sitemapPaths);
  const sitemapMismatch =
    sitemapPaths.length !== pages.length || pages.some((page) => !sitemapSet.has(page.path)) || sitemapPaths.some((path) => !pagePaths.has(path));

  const repeatedTitles = [...titleDupes.values()].reduce((sum, n) => sum + (n - 1), 0);

  console.log(`检查页面 ${heads.length}（其中 sitemap 页面 ${pages.length}，打印页 ${heads.length - pages.length}）`);
  console.log(`title 重复数 = ${repeatedTitles}`);
  console.log(`description 重复数 = ${[...descriptionDupes.values()].reduce((sum, n) => sum + (n - 1), 0)}`);
  console.log(`缺字段 ${gaps.length}`);
  console.log(`sitemap 网址数 ${urls.length}`);
  console.log(`页面总数 ${pages.length}`);
  console.log(`sitemap 与页面总数一致 ${sitemapMismatch ? "否" : "是"}`);
  console.log(`百度验证 meta：${baiduSiteVerification() ? "环境变量已设置，会输出" : "未设置环境变量，不输出"}`);

  if (titleDupes.size) {
    console.log("重复的 title：");
    for (const [title, n] of titleDupes) console.log(`  ${n} × ${title}`);
  }
  if (descriptionDupes.size) {
    console.log("重复的 description：");
    for (const [description, n] of descriptionDupes) console.log(`  ${n} × ${description}`);
  }
  for (const gap of gaps) console.log(gap);
  for (const path of missingHeads) console.log(`缺标题 ${path}`);
  if (sitemapMismatch) console.log("sitemap 路径和 sitePages() 不一致");

  if (repeatedTitles !== 0 || descriptionDupes.size || gaps.length || missingHeads.length || sitemapMismatch) {
    process.exit(1);
  }
}

void main();
