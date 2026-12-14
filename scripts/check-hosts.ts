/**
 * Lists third-party hosts the built site would load for fonts, styles or scripts.
 * Scans HTML `<script src>` and `<link rel="stylesheet|preconnect|preload|font">`,
 * plus CSS `url()` / `@import`. Article links in the page body are not loads.
 * The same-origin Vercel analytics script (`/_vercel/insights/script.js`) is not a third-party host.
 *
 * Also fails if a mainland-blocked CDN host appears anywhere in the built JS, CSS or HTML.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(".next");
const BLOCKED = ["fonts.googleapis.com", "fonts.gstatic.com", "cdn.jsdelivr.net", "unpkg.com", "cdnjs.cloudflare.com", "ajax.googleapis.com", "esm.sh"];
const OWN = new Set(["succeed-in-gaokao.vercel.app", "localhost", "127.0.0.1"]);

function walk(dir: string, acc: string[]) {
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of names) {
    if (name === "cache" || name === "trace") continue;
    const file = path.join(dir, name);
    const info = statSync(file);
    if (info.isDirectory()) walk(file, acc);
    else if (/\.(html|css|js)$/.test(name)) acc.push(file);
  }
}

function hostOf(raw: string): string | null {
  if (!/^https?:\/\//i.test(raw)) return null;
  try {
    return new URL(raw).host.toLowerCase();
  } catch {
    return null;
  }
}

function addHost(hosts: Set<string>, raw: string | undefined) {
  if (!raw) return;
  const host = hostOf(raw);
  if (host && !OWN.has(host)) hosts.add(host);
}

function resourceHosts(file: string, text: string, hosts: Set<string>) {
  if (file.endsWith(".css")) {
    for (const match of text.matchAll(/url\(\s*['"]?(https?:\/\/[^)'"\s]+)/gi)) addHost(hosts, match[1]);
    for (const match of text.matchAll(/@import\s+['"](https?:\/\/[^'"]+)/gi)) addHost(hosts, match[1]);
    return;
  }
  if (!file.endsWith(".html")) return;
  const tags = text.match(/<(?:script|link)\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const rel = /rel=["']([^"']+)["']/i.exec(tag)?.[1] ?? "";
    const url = /(?:src|href)=["']([^"']+)["']/i.exec(tag)?.[1];
    const isScript = /^<script/i.test(tag);
    const isAsset = /stylesheet|preconnect|preload|font|modulepreload/i.test(rel);
    if (isScript || isAsset) addHost(hosts, url);
  }
}

function main() {
  if (!existsSync(ROOT)) {
    console.error("没有 .next，先运行 npm run build");
    process.exit(1);
  }
  const files: string[] = [];
  walk(ROOT, files);
  const hosts = new Set<string>();
  const blockedHits: string[] = [];
  let insights = 0;
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    resourceHosts(file, text, hosts);
    if (text.includes("/_vercel/insights/script.js")) insights += 1;
    for (const host of BLOCKED) {
      if (text.includes(host)) blockedHits.push(`${host}  ${path.relative(ROOT, file)}`);
    }
  }

  const list = [...hosts].sort();
  console.log("第三方资源域名清单：");
  if (list.length === 0) console.log("（空）");
  else for (const host of list) console.log(host);
  console.log(`阻断 CDN 命中 ${blockedHits.length}`);
  for (const hit of blockedHits.slice(0, 20)) console.log(hit);
  console.log(`同域 Vercel 分析脚本 /_vercel/insights/script.js 出现在 ${insights} 个构建文件中`);
  console.log(list.length === 0 && blockedHits.length === 0 ? "清单为空" : "清单不为空");
  if (list.length || blockedHits.length) process.exit(1);
}

main();
