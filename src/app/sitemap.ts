import type { MetadataRoute } from "next";

import { SITE_ORIGIN } from "../lib/site-origin";
import { sitePages } from "../lib/site-pages";

/** Same paths as `sitePages()` / `npm run stats` 页面总数. No `lastModified`:
 * Cache Components would prerender this on every request if it read the current time. */
export default function sitemap(): MetadataRoute.Sitemap {
  return sitePages().map((page) => ({
    url: page.path === "/" ? SITE_ORIGIN : `${SITE_ORIGIN}${page.path}`,
  }));
}
