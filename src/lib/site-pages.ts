import { BANKS, PAPERS } from "@/lessons/gaokao/bank";
import { COURSES } from "@/lib/curriculum";
import { GAOKAO_STATIC } from "@/lib/known-routes";

/**
 * Public URLs a student can open and that belong in the sitemap.
 * Print layouts (`/gaokao/moni/<id>/print`) stay out: they are for paper, not for discovery.
 * `npm run stats` counts this list as 页面总数. The sitemap must return the same paths.
 */
export type SitePageKind =
  | "home"
  | "catalog"
  | "lesson"
  | "gaokao"
  | "zhenti"
  | "cuoti"
  | "yicuo"
  | "zujuan"
  | "luxian"
  | "zhenduan"
  | "bank"
  | "paper"
  | "jiangping";

export type SitePage = { path: string; kind: SitePageKind };

export function sitePages(): SitePage[] {
  const pages: SitePage[] = [{ path: "/", kind: "home" }];
  for (const course of COURSES) {
    pages.push({ path: `/${course.id}`, kind: "catalog" });
    for (const book of course.books) {
      for (const chapter of book.chapters) {
        if (chapter.slug) pages.push({ path: `/${course.id}/${chapter.slug}`, kind: "lesson" });
      }
    }
  }
  pages.push({ path: "/gaokao", kind: "gaokao" });
  for (const id of GAOKAO_STATIC) {
    pages.push({ path: `/gaokao/${id}`, kind: id });
  }
  pages.push({ path: "/gaokao/zhenduan/math", kind: "zhenduan" });
  for (const id of Object.keys(BANKS)) pages.push({ path: `/gaokao/tiku/${id}`, kind: "bank" });
  for (const id of Object.keys(PAPERS)) {
    pages.push({ path: `/gaokao/moni/${id}`, kind: "paper" });
    pages.push({ path: `/gaokao/moni/${id}/jiangping`, kind: "jiangping" });
  }
  return pages;
}
