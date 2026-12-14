import { COURSES } from "./curriculum";

/**
 * URL tables read by `src/proxy.ts`, so that a URL with an unknown course, lesson, question bank or
 * mock paper gets a real HTTP 404.
 *
 * Why: with Cache Components the static shell of a dynamic route is sent before the page runs, so a
 * `notFound()` inside the page can only stream the not-found UI with status 200. The proxy checks the
 * URL before rendering starts.
 *
 * Keep this file free of heavy imports: the proxy bundles it on its own. Lessons come from
 * `curriculum.ts` (a lesson needs a `slug` there to be reachable anyway). The lists below are checked
 * against the real data during `next build` and `next dev` (`known-routes.check.ts`), and the build
 * fails with a message naming what to add if they drift.
 */

/** Folders directly under `src/app` that are routes of their own (not `[course]`). */
export const STATIC_TOP = ["gaokao"] as const;

/** Folders under `src/app/gaokao` that are routes of their own (`moni` and `tiku` only hold dynamic pages). */
export const GAOKAO_STATIC = ["cuoti", "luxian", "yicuo", "zhenti", "zujuan"] as const;

/** Keys of `BANKS` in `src/lessons/gaokao/bank/index.ts`: /gaokao/tiku/<id>. */
export const BANK_IDS = ["math", "chem", "physics", "bio", "geo"] as const;

/** Keys of `PAPERS` in `src/lessons/gaokao/bank/index.ts`: /gaokao/moni/<id>. */
export const PAPER_IDS = [
  "math-1", "math-2", "math-3", "math-4", "math-5", "math-6",
  "chem-1", "chem-2", "chem-3", "chem-4", "chem-5", "chem-6",
  "phys-1", "phys-2", "phys-3", "phys-4", "phys-5", "phys-6",
  "bio-1", "bio-2", "bio-3", "bio-4", "bio-5", "bio-6",
  "geo-1", "geo-2", "geo-3", "geo-4", "geo-5", "geo-6",
] as const;

/** Sub-pages of a mock paper: /gaokao/moni/<id>/<sub>. */
const PAPER_SUBPAGES = new Set(["jiangping", "print"]);

const lessonSlugs = new Map<string, Set<string>>(
  COURSES.map((c) => [c.id, new Set(c.books.flatMap((b) => b.chapters.flatMap((ch) => (ch.slug ? [ch.slug] : []))))]),
);
const staticTop = new Set<string>(STATIC_TOP);
const gaokaoStatic = new Set<string>(GAOKAO_STATIC);
const banks = new Set<string>(BANK_IDS);
const papers = new Set<string>(PAPER_IDS);

/**
 * False when the path would land on one of the dynamic pages (`[course]`, `[course]/[lesson]`,
 * `gaokao/tiku/[subject]`, `gaokao/moni/[paper]/…`) with a value that has no page. True otherwise,
 * including every path the dynamic pages do not handle: Next.js already answers those itself.
 */
export function isKnownPath(pathname: string): boolean {
  const s = pathname.split("/").filter(Boolean);
  if (s.length === 0) return true;
  const [a, b, c, d] = s;

  if (a === "gaokao") {
    if (s.length === 1) return true;
    if (s.length === 2) return gaokaoStatic.has(b);
    if (b === "tiku") return s.length === 3 ? banks.has(c) : true;
    if (b === "moni") {
      if (s.length === 3) return papers.has(c);
      if (s.length === 4) return papers.has(c) && PAPER_SUBPAGES.has(d);
      return true;
    }
    return true;
  }

  if (staticTop.has(a)) return true;
  if (s.length === 1) return lessonSlugs.has(a);
  if (s.length === 2) return lessonSlugs.get(a)?.has(b) ?? false;
  return true;
}
