import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 px-[max(5vw,16px)] backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-4">
        <Link href="/" className="flex items-center gap-2 font-serif text-lg font-bold">
          <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
            <path d="M3 5c6 0 10 2 13 7s3 7 3 7" fill="none" stroke="var(--red)" strokeWidth="2" strokeDasharray="3 2.5" />
            <circle cx="19" cy="19" r="3" fill="var(--red)" />
            <path d="M3 3v18h18" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          互动物理讲义
        </Link>
        <nav className="ml-auto flex items-center gap-1 text-sm">
          <Link href="/rjb" className="rounded-md px-3 py-2 hover:bg-muted">
            人教版
          </Link>
          <Link href="/ial" className="rounded-md px-3 py-2 hover:bg-muted">
            IAL
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t px-[max(5vw,16px)]">
      <div className="mx-auto max-w-[1240px] py-8 text-sm text-muted-foreground">
        讲解、图示和练习题均为原创。章节顺序参照人教版（2019）教材和 Pearson Edexcel IAL Physics Student Book 1。
      </div>
    </footer>
  );
}
