import type { MetadataRoute } from "next";

import { BANKS, PAPERS } from "@/lessons/gaokao/bank";
import { COURSES } from "@/lib/curriculum";
import { GAOKAO_STATIC } from "@/lib/known-routes";
import { SITE_URL } from "@/lib/seo";

/**
 * /sitemap.xml：首页、各课程目录和全部课程页、高考专区各页、题库、模拟卷和讲评页。
 * 打印版不列（和模拟卷、讲评重复，页面上也设了 noindex）。
 * `npm run stats` 会把这里的网址数和从 src/app 路由文件算出的页面数对比。
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly" = "weekly") => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  });
  return [
    page("/", 1),
    page("/gaokao", 0.9),
    ...GAOKAO_STATIC.map((p) => page(`/gaokao/${p}`, 0.7)),
    ...Object.keys(BANKS).map((id) => page(`/gaokao/tiku/${id}`, 0.9)),
    ...Object.keys(PAPERS).map((id) => page(`/gaokao/moni/${id}`, 0.8)),
    ...Object.keys(PAPERS).map((id) => page(`/gaokao/moni/${id}/jiangping`, 0.7)),
    ...COURSES.map((c) => page(`/${c.id}`, 0.8)),
    ...COURSES.flatMap((c) => c.books.flatMap((b) => b.chapters.flatMap((ch) => (ch.slug ? [page(`/${c.id}/${ch.slug}`, 0.7, "monthly")] : [])))),
  ];
}
