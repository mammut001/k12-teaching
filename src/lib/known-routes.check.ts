import fs from "node:fs";
import path from "node:path";

import { COURSES } from "./curriculum";
import { BANK_IDS, GAOKAO_STATIC, PAPER_IDS, STATIC_TOP } from "./known-routes";

/**
 * Build-time checks that the URL tables in `known-routes.ts` still match the real data. Each one
 * throws during `next build` / `next dev` with what to change, so a new page never ships as a 404.
 */

function sameSet(name: string, listed: readonly string[], actual: string[], where: string) {
  const l = new Set(listed);
  const a = new Set(actual);
  const missing = actual.filter((x) => !l.has(x));
  const extra = listed.filter((x) => !a.has(x));
  if (missing.length || extra.length) {
    throw new Error(
      `src/lib/known-routes.ts: ${name} is out of date with ${where}.` +
        (missing.length ? ` Add: ${missing.join(", ")}.` : "") +
        (extra.length ? ` Remove: ${extra.join(", ")}.` : "") +
        " Without this, those URLs answer 404.",
    );
  }
}

export function checkBankIds(bankIds: string[]) {
  sameSet("BANK_IDS", BANK_IDS, bankIds, "BANKS in src/lessons/gaokao/bank/index.ts");
}

export function checkPaperIds(paperIds: string[]) {
  sameSet("PAPER_IDS", PAPER_IDS, paperIds, "PAPERS in src/lessons/gaokao/bank/index.ts");
}

/** Every registered lesson needs its slug in curriculum.ts; the proxy reads lessons from there. */
export function checkLessons(lessons: Record<string, Record<string, unknown>>) {
  const missing: string[] = [];
  for (const [course, ls] of Object.entries(lessons)) {
    const c = COURSES.find((x) => x.id === course);
    const slugs = new Set(c?.books.flatMap((b) => b.chapters.map((ch) => ch.slug)) ?? []);
    for (const lesson of Object.keys(ls)) if (!slugs.has(lesson)) missing.push(`/${course}/${lesson}`);
  }
  if (missing.length) {
    throw new Error(
      `These lessons are in src/lessons/registry.ts but have no slug in src/lib/curriculum.ts, so they answer 404: ${missing.join(", ")}. Add the slug to the chapter in curriculum.ts.`,
    );
  }
}

/** Route folders under src/app and src/app/gaokao (skipped where the source tree is absent). */
export function checkStaticFolders() {
  const routeDirs = (dir: string) =>
    fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && !/^[[(@_]/.test(e.name))
      .map((e) => e.name);
  const app = path.join(process.cwd(), "src", "app");
  if (!fs.existsSync(app)) return;
  sameSet("STATIC_TOP", STATIC_TOP, routeDirs(app), "the folders in src/app");
  const gaokao = path.join(app, "gaokao");
  const withPage = routeDirs(gaokao).filter((d) => fs.existsSync(path.join(gaokao, d, "page.tsx")));
  sameSet("GAOKAO_STATIC", GAOKAO_STATIC, withPage, "the pages in src/app/gaokao");
}
