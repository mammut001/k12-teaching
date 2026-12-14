import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";

import { SiteFooter, SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/components/theme-provider";
import { baiduSiteVerification, SITE_ORIGIN } from "@/lib/site-origin";
import "./globals.css";

const baidu = baiduSiteVerification();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: { default: "给高考生的互动讲义和题库", template: "%s · K12 互动讲义" },
  description: "给准备高考的高中生：数学、物理、化学、生物、地理的章节讲义和题型题库。",
  ...(baidu ? { verification: { other: { "baidu-site-verification": baidu } } } : {}),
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
