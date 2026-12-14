/**
 * `npm run check:site`（先 `npm run build`）：检查构建产物里的页面。
 *
 * 1. 标题和描述：每个预渲染页面都有 <title> 和 description，标题互不重复，标题或描述里有“高考”。
 * 2. 第三方资源：页面和静态文件里不从别的域名加载字体、样式、脚本、图片或 iframe。
 *    只算“加载”：<script src>、<link href>（canonical 等指向本站的链接除外）、<img src>、CSS 的 url() 和 @import，
 *    以及 JS 里出现的常见 CDN 域名。普通超链接 <a href>（比如真题出处）不算。
 *    Vercel Analytics 走同域的 /_vercel/insights，不在清单里。
 *
 * 有问题时退出码为 1。`--json` 只输出 JSON。
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "..");
const APP_OUT = path.join(ROOT, ".next/server/app");
const STATIC_OUT = path.join(ROOT, ".next/static");

if (!fs.existsSync(APP_OUT)) {
  console.error("找不到 .next/server/app，先运行 npm run build。");
  process.exit(1);
}

function walk(dir: string, ext: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p, ext));
    else if (e.name.endsWith(ext)) out.push(p);
  }
  return out;
}

const decode = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");

// ---- 1. 标题和描述 ----
type PageMeta = { route: string; title: string; description: string; noindex: boolean };
const pages: PageMeta[] = walk(APP_OUT, ".html")
  .map((f) => path.relative(APP_OUT, f).replace(/\.html$/, ""))
  // 动态路由的外壳（[course].html 等）和 Next.js 自带的错误页不是网站页面。
  .filter((r) => !r.includes("[") && !r.startsWith("_"))
  .map((r) => {
    const html = fs.readFileSync(path.join(APP_OUT, `${r}.html`), "utf8");
    const title = decode(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "");
    const description = decode(/<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? "");
    const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);
    return { route: r === "index" ? "/" : `/${r}`, title, description, noindex };
  })
  .sort((a, b) => a.route.localeCompare(b.route));

const byTitle = new Map<string, string[]>();
for (const p of pages) byTitle.set(p.title, [...(byTitle.get(p.title) ?? []), p.route]);
const duplicateTitles = [...byTitle].filter(([, rs]) => rs.length > 1).map(([title, routes]) => ({ title, routes }));
const indexed = pages.filter((p) => !p.noindex);
const byDesc = new Map<string, string[]>();
for (const p of indexed) byDesc.set(p.description, [...(byDesc.get(p.description) ?? []), p.route]);
const duplicateDescriptions = [...byDesc].filter(([, rs]) => rs.length > 1).map(([description, routes]) => ({ description, routes }));
const missingTitle = pages.filter((p) => !p.title).map((p) => p.route);
const missingDescription = pages.filter((p) => !p.description).map((p) => p.route);
const withoutGaokao = indexed.filter((p) => !/高考/.test(p.title + p.description)).map((p) => p.route);

// ---- 2. 第三方资源 ----
const SITE_HOSTS = new Set(["succeed-in-gaokao.vercel.app", ...(process.env.NEXT_PUBLIC_SITE_URL ? [new URL(process.env.NEXT_PUBLIC_SITE_URL).host] : [])]);
/** Hosts that serve fonts, styles or scripts and are often slow or blocked in mainland China. */
const CDN_HOSTS = [
  "fonts.googleapis.com", "fonts.gstatic.com", "ajax.googleapis.com", "www.googletagmanager.com", "www.google-analytics.com",
  "cdn.jsdelivr.net", "fastly.jsdelivr.net", "unpkg.com", "cdnjs.cloudflare.com", "esm.sh", "cdn.skypack.dev", "polyfill.io",
  "use.typekit.net", "fonts.bunny.net", "maxcdn.bootstrapcdn.com", "stackpath.bootstrapcdn.com", "code.jquery.com",
];

type Hit = { host: string; file: string; ref: string };
const hits: Hit[] = [];
const hostOf = (u: string) => {
  try {
    return new URL(u.startsWith("//") ? `https:${u}` : u).host;
  } catch {
    return "";
  }
};
const addHit = (u: string, file: string) => {
  const host = hostOf(u);
  if (host && !SITE_HOSTS.has(host)) hits.push({ host, file: path.relative(ROOT, file), ref: u.slice(0, 120) });
};

for (const f of walk(APP_OUT, ".html")) {
  const html = fs.readFileSync(f, "utf8");
  for (const m of html.matchAll(/<(script|img|iframe|source|video|audio|embed)\b[^>]*?\ssrc="([^"]+)"/g)) if (/^(https?:)?\/\//.test(m[2])) addHit(m[2], f);
  for (const m of html.matchAll(/<link\b[^>]*>/g)) {
    const tag = m[0];
    const href = /\shref="([^"]+)"/.exec(tag)?.[1];
    const rel = /\srel="([^"]+)"/.exec(tag)?.[1] ?? "";
    if (href && /^(https?:)?\/\//.test(href) && !/\b(canonical|alternate)\b/.test(rel)) addHit(href, f);
  }
  for (const m of html.matchAll(/url\((['"]?)((?:https?:)?\/\/[^'")]+)\1\)/g)) addHit(m[2], f);
}
for (const f of walk(STATIC_OUT, ".css")) {
  const css = fs.readFileSync(f, "utf8");
  for (const m of css.matchAll(/url\((['"]?)((?:https?:)?\/\/[^'")]+)\1\)/g)) addHit(m[2], f);
  for (const m of css.matchAll(/@import\s+(?:url\()?['"]?((?:https?:)?\/\/[^'")\s;]+)/g)) addHit(m[1], f);
}
for (const f of [...walk(STATIC_OUT, ".js"), ...walk(APP_OUT, ".html")]) {
  const text = fs.readFileSync(f, "utf8");
  for (const h of CDN_HOSTS) if (text.includes(h)) hits.push({ host: h, file: path.relative(ROOT, f), ref: `（文件里出现 ${h}）` });
}
const thirdPartyHosts = [...new Set(hits.map((h) => h.host))].sort();

const result = {
  pages: pages.length,
  indexedPages: indexed.length,
  duplicateTitles,
  duplicateDescriptions,
  missingTitle,
  missingDescription,
  withoutGaokao,
  thirdPartyHosts,
  thirdPartyRefs: hits.slice(0, 50),
};
const ok =
  !duplicateTitles.length && !duplicateDescriptions.length && !missingTitle.length && !missingDescription.length && !withoutGaokao.length && !thirdPartyHosts.length;

if (process.argv.includes("--json")) console.log(JSON.stringify(result, null, 2));
else {
  console.log(`页面：${pages.length}（可收录 ${indexed.length}，noindex ${pages.length - indexed.length}）`);
  console.log(`重复标题：${duplicateTitles.length}`);
  for (const d of duplicateTitles) console.log(`  ${d.title} ← ${d.routes.join(", ")}`);
  console.log(`重复描述（可收录页面）：${duplicateDescriptions.length}`);
  for (const d of duplicateDescriptions) console.log(`  ${d.description.slice(0, 40)}… ← ${d.routes.join(", ")}`);
  console.log(`缺标题：${missingTitle.length}，缺描述：${missingDescription.length}`);
  console.log(`标题和描述都没有“高考”：${withoutGaokao.length}${withoutGaokao.length ? ` (${withoutGaokao.join(", ")})` : ""}`);
  console.log(`加载资源的第三方域名：${thirdPartyHosts.length ? thirdPartyHosts.join(", ") : "（无）"}`);
  for (const h of hits.slice(0, 20)) console.log(`  ${h.host}  ${h.file}  ${h.ref}`);
  console.log(ok ? "\ncheck:site ok" : "\ncheck:site 有问题");
}
process.exit(ok ? 0 : 1);
