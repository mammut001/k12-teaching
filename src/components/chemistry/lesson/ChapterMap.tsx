import Link from "next/link";

import { CHEM_BOOKS, chapterLabel, chemHref } from "@/content/chemistry/catalog";
import { cn } from "@/lib/utils";

/** The five 人教版 chemistry books as a grid. `current` highlights the chapter of the page you are on. */
export function ChapterMap({ current, tone = "deep" }: { current?: string; tone?: "deep" | "plain" }) {
  const deep = tone === "deep";
  return (
    <div className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
      {CHEM_BOOKS.map((b) => (
        <div key={b.id}>
          <h3
            className={cn(
              "border-b pb-2 text-lg",
              deep ? "border-white/35" : "border-border",
            )}
          >
            {b.name}
            {b.sub && (
              <span className={cn("ml-2 text-sm font-normal", deep ? "text-white/75" : "text-muted-foreground")}>
                {b.sub}
              </span>
            )}
          </h3>
          <ol className="mt-1.5 list-none p-0">
            {b.chapters.map((c) => {
              const here = !!c.slug && c.slug === current;
              const body = (
                <>
                  <span className={cn(here ? "text-[#0b4f8a]" : deep ? "text-white/70" : "text-muted-foreground")}>
                    {chapterLabel(c.no)}
                  </span>
                  <div>
                    {c.title}
                    <small
                      className={cn(
                        "block text-[13px]",
                        here ? "text-[#0b4f8a]" : deep ? "text-white/75" : "text-muted-foreground",
                      )}
                    >
                      {c.lab}
                      {c.slug && !here && <span className="ml-1">→ 打开</span>}
                      {here && <span className="ml-1">（本页）</span>}
                    </small>
                  </div>
                </>
              );
              const cls = cn(
                "grid grid-cols-[4.4em_minmax(0,1fr)] gap-1.5 py-1.5 text-[15px] leading-snug",
                here && "-mx-2 my-0.5 rounded-md bg-white p-2 text-[#0b4f8a]",
                !here && c.slug && (deep ? "rounded-md hover:bg-white/10" : "rounded-md hover:bg-muted"),
              );
              return (
                <li key={c.no}>
                  {c.slug && !here ? (
                    <Link href={chemHref(c.slug)} className={cn(cls, "no-underline")}>
                      {body}
                    </Link>
                  ) : (
                    <div className={cls}>{body}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </div>
  );
}
