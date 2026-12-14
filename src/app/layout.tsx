import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";

import { SiteFooter, SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/components/theme-provider";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

/** Baidu 站长平台的验证码；没设这个环境变量时不输出验证 meta。 */
const baiduVerification = process.env.NEXT_PUBLIC_BAIDU_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "高考互动讲义和题库：物理、化学、数学、生物、地理", template: `%s · ${SITE_NAME}` },
  description:
    "给高考生的互动讲义和题库：人教版高中物理、化学、数学、生物、地理每章一节互动课，加高考大题专题、真题拆解、原创题库和限时模拟卷，全部免费、不用登录。",
  applicationName: SITE_NAME,
  formatDetection: { telephone: false },
  ...(baiduVerification ? { verification: { other: { "baidu-site-verification": baiduVerification } } } : {}),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1217" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="flex min-h-svh flex-col antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
