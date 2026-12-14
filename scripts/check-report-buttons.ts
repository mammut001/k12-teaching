/**
 * Counts the 报错 buttons in the prerendered pages of the last `next build`.
 *
 *   NEXT_PUBLIC_FEEDBACK_URL=https://example.com/form npm run build && npm run check:report
 *   npm run build && npm run check:report -- --expect-none     (variable unset: no buttons at all)
 *
 * With the variable set it checks that every bank question (/gaokao/tiku/<id>), every mock-paper
 * question (/gaokao/moni/<id>/jiangping) and every lesson page (/<course>/<slug>) carries exactly one
 * button, and that each button's link carries the question id, the page and the subject.
 * The 错题本 renders its cards in the browser from local records, so it is not in the prerendered
 * HTML; it uses the same card (`Meta` in bank/ui.tsx) as the question bank.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { BANKS, PAPERS } from "../src/lessons/gaokao/bank";
import { COURSES } from "../src/lib/curriculum";

const APP = join(process.cwd(), ".next/server/app");
const expectNone = process.argv.includes("--expect-none");

if (!existsSync(APP)) {
  console.error("No .next/server/app: run `npm run build` first.");
  process.exit(1);
}

type Button = { id: string; href: string };
const unescape = (s: string) => s.replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">");

function buttons(file: string): Button[] {
  const html = readFileSync(join(APP, file), "utf8");
  const out: Button[] = [];
  for (const m of html.matchAll(/<a\b[^>]*\bdata-report-id="([^"]*)"[^>]*>/g)) {
    const href = /\bhref="([^"]*)"/.exec(m[0])?.[1] ?? "";
    out.push({ id: unescape(m[1]), href: unescape(href) });
  }
  return out;
}

function allHtml(dir = APP, prefix = ""): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? allHtml(join(dir, d.name), `${prefix}${d.name}/`) : d.name.endsWith(".html") ? [`${prefix}${d.name}`] : [],
  );
}

const problems: string[] = [];

if (expectNone) {
  const files = allHtml();
  const n = files.reduce((s, f) => s + buttons(f).length, 0);
  console.log(`pages scanned: ${files.length}, 报错 buttons: ${n}`);
  if (n !== 0) problems.push(`expected no buttons without NEXT_PUBLIC_FEEDBACK_URL, found ${n}`);
} else {
  /** The page's buttons must be exactly `want`, once each, with a prefilled link. */
  const check = (file: string, want: string[], subject: string) => {
    if (!existsSync(join(APP, file))) {
      problems.push(`${file}: not prerendered`);
      return 0;
    }
    const got = buttons(file);
    const ids = got.map((b) => b.id);
    const missing = want.filter((id) => !ids.includes(id));
    const extra = ids.filter((id) => !want.includes(id));
    const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
    if (missing.length) problems.push(`${file}: no button for ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? ` (+${missing.length - 5})` : ""}`);
    if (extra.length) problems.push(`${file}: unexpected buttons ${extra.slice(0, 5).join(", ")}`);
    if (dup.length) problems.push(`${file}: duplicate buttons ${dup.slice(0, 5).join(", ")}`);
    for (const b of got) {
      const enc = encodeURIComponent;
      const ok = (b.href.includes(`id=${enc(b.id)}`) || b.href.includes(enc(b.id))) && b.href.includes(enc(subject)) && /page=|%2F/.test(b.href);
      if (!ok) problems.push(`${file}: link for ${b.id} is not prefilled (${b.href})`);
    }
    return want.filter((id) => ids.includes(id)).length;
  };

  let bankQs = 0;
  let bankWith = 0;
  for (const b of Object.values(BANKS)) {
    bankQs += b.qs.length;
    bankWith += check(`gaokao/tiku/${b.id}.html`, b.qs.map((q) => q.id), b.subject);
  }
  let paperQs = 0;
  let paperWith = 0;
  for (const p of Object.values(PAPERS)) {
    const ids = p.sections.flatMap((s) => s.qs.map((q) => q.id));
    paperQs += ids.length;
    paperWith += check(`gaokao/moni/${p.id}/jiangping.html`, ids, p.subject);
  }
  let lessons = 0;
  let lessonsWith = 0;
  for (const c of COURSES)
    for (const book of c.books)
      for (const ch of book.chapters) {
        if (!ch.slug) continue;
        lessons++;
        lessonsWith += check(`${c.id}/${ch.slug}.html`, [`lesson:${c.id}/${ch.slug}`], c.subject);
      }

  console.table({
    题库: { 题数或页数: bankQs, 有报错按钮: bankWith },
    模拟卷: { 题数或页数: paperQs, 有报错按钮: paperWith },
    课程页: { 题数或页数: lessons, 有报错按钮: lessonsWith },
  });
  console.log(`有报错按钮的题数 ${bankWith + paperWith} = 题库题数 ${bankQs} + 模拟卷题数 ${paperQs}：${bankWith + paperWith === bankQs + paperQs ? "相等" : "不相等"}`);
  console.log(`有报错按钮的课程页 ${lessonsWith} / 课程页 ${lessons}`);
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n- ${problems.slice(0, 40).join("\n- ")}`);
  process.exit(1);
}
console.log("report buttons ok");
