import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b print:hidden bg-background/90 px-[max(5vw,16px)] backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap font-serif text-lg font-bold">
          <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
            <path d="M3 5c6 0 10 2 13 7s3 7 3 7" fill="none" stroke="var(--red)" strokeWidth="2" strokeDasharray="3 2.5" />
            <circle cx="19" cy="19" r="3" fill="var(--red)" />
            <path d="M3 3v18h18" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span className="hidden min-[520px]:inline">K12 互动讲义</span>
        </Link>
        <nav className="ml-auto flex items-center gap-0.5 whitespace-nowrap text-sm sm:gap-1">
          <Link href="/rjb" className="rounded-md px-2.5 py-2 hover:bg-muted sm:px-3">
            物理
          </Link>
          <Link href="/ial" className="rounded-md px-2.5 py-2 hover:bg-muted sm:px-3">
            IAL
          </Link>
          <Link href="/chem" className="rounded-md px-2.5 py-2 hover:bg-muted sm:px-3">
            化学
          </Link>
          <Link href="/math" className="rounded-md px-2.5 py-2 hover:bg-muted sm:px-3">
            数学
          </Link>
          <Link href="/bio" className="rounded-md px-2.5 py-2 hover:bg-muted sm:px-3">
            生物
          </Link>
          <Link href="/geo" className="rounded-md px-2.5 py-2 hover:bg-muted sm:px-3">
            地理
          </Link>
          <Link href="/gaokao" className="rounded-md px-2.5 py-2 font-semibold text-carmine hover:bg-muted sm:px-3">
            高考
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t px-[max(5vw,16px)] print:hidden">
      <div className="mx-auto max-w-[1240px] py-8 text-sm text-muted-foreground">
        讲解、图示和练习题均为原创。章节顺序参照人教版（2019）高中物理、高中化学、高中生物学、高中地理教材，人教 A 版（2019）高中数学教材和 Pearson Edexcel IAL Physics Student Book 1。高考题库与模拟卷的题目均为本站原创或改编，只在题型上参照历年真题，并逐题标明。
      </div>
    </footer>
  );
}
