import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";

const NAV = [
  { href: "/rjb", label: "物理" },
  { href: "/ial", label: "IAL" },
  { href: "/chem", label: "化学" },
  { href: "/math", label: "数学" },
  { href: "/bio", label: "生物" },
  { href: "/geo", label: "地理" },
  { href: "/gaokao", label: "高考" },
] as const;

function NavLinks({ stacked }: { stacked?: boolean }) {
  return (
    <>
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={
            stacked
              ? `block rounded-md px-3 py-2 hover:bg-muted ${item.href === "/gaokao" ? "font-semibold text-carmine" : ""}`
              : `rounded-md px-2.5 py-2 hover:bg-muted lg:px-3 ${item.href === "/gaokao" ? "font-semibold text-carmine" : ""}`
          }
        >
          {item.label}
        </Link>
      ))}
    </>
  );
}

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
        <nav className="ml-auto hidden items-center gap-1 whitespace-nowrap text-sm lg:flex">
          <NavLinks />
        </nav>
        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <details className="relative lg:hidden">
            <summary className="cursor-pointer list-none rounded-md px-3 py-2 text-sm hover:bg-muted [&::-webkit-details-marker]:hidden">
              菜单
            </summary>
            <nav className="absolute right-0 z-40 mt-1 w-36 rounded-md border bg-background p-1 text-sm shadow-md">
              <NavLinks stacked />
            </nav>
          </details>
          <ThemeToggle />
        </div>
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
