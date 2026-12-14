/** Canonical origin for sitemap, robots and metadataBase.
 * Preview deployments keep this production origin so the sitemap does not change per deploy.
 * Override with NEXT_PUBLIC_SITE_URL only when a real canonical host is configured. */
export const SITE_ORIGIN = (process.env.NEXT_PUBLIC_SITE_URL || "https://succeed-in-gaokao.vercel.app").replace(/\/$/, "");

/** Baidu webmaster meta content. Empty when the env var is unset, and then the tag is omitted. */
export function baiduSiteVerification(): string | undefined {
  const token = process.env.NEXT_PUBLIC_BAIDU_SITE_VERIFICATION?.trim();
  return token || undefined;
}
