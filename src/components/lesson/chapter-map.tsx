import Link from "next/link";

import type { Course } from "@/lib/curriculum";
import { cn } from "@/lib/utils";

/** The deep-blue band listing every chapter of a course; built ones are links. */
export function ChapterMap({
  course,
  current,
  title,
  sub,
  only,
}: {
  course: Course;
  current?: string;
  title: string;
  sub?: string;
  only?: string[];
}) {
  const books = only ? course.books.filter((b) => only.includes(b.id)) : course.books;
  return (
    <section className="bg-deep px-[max(5vw,16px)] py-[clamp(28px,4vw,56px)] text-white">
      <div className="mx-auto max-w-[1240px]">
        <h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">{title}</h2>
        {sub && <p className="mt-2 max-w-[46em] text-white/80">{sub}</p>}
        {books.length === 1 ? (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {books[0].chapters.map((c) => {
              const here = c.slug && c.slug === current;
              const inner = (
                <>
                  <b className="block text-base">
                    {c.no} {c.title}
                  </b>
                  {c.en && <span className={cn("block text-[13px] text-white/75", here && "text-[#0b4f8a]")}>{c.en}</span>}
                  <small className={cn("mt-1.5 block text-[13px] text-white/90", here && "text-[#0b4f8a]")}>
                    {c.interactive}
                    {here ? "（本页）" : c.slug ? " →" : ""}
                  </small>
                </>
              );
              const cls = cn(
                "block rounded-md border border-white/30 px-3.5 py-3",
                here && "border-white bg-white text-[#0b4f8a]",
              );
              return c.slug && !here ? (
                <Link key={c.no} href={`/${course.id}/${c.slug}`} className={cn(cls, "hover:bg-white/10")}>
                  {inner}
                </Link>
              ) : (
                <div key={c.no} className={cls}>
                  {inner}
                </div>
              );
            })}
          </div>
        ) : (
        <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((b) => (
            <div key={b.id}>
              <h3 className="border-b border-white/35 pb-2 text-lg font-semibold">
                {b.title}
                {b.en && <span className="ml-2 font-sans text-sm font-normal text-white/70">{b.en}</span>}
              </h3>
              <ol className="mt-1.5">
                {b.chapters.map((c) => {
                  const here = c.slug && c.slug === current;
                  const body = (
                    <>
                      <span className={cn("text-white/70", here && "text-[#0b4f8a]")}>{c.no}</span>
                      <div>
                        {c.title}
                        {c.en && <span className={cn("block text-[13px] text-white/70", here && "text-[#0b4f8a]")}>{c.en}</span>}
                        <small className={cn("block text-[13px] text-white/75", here && "text-[#0b4f8a]")}>
                          {c.interactive}
                          {c.slug && !here && " →"}
                        </small>
                      </div>
                    </>
                  );
                  const cls = cn(
                    "grid grid-cols-[4.4em_minmax(0,1fr)] gap-1.5 py-1.5 text-[15px] leading-snug",
                    here && "-mx-2 my-0.5 rounded-md bg-white px-2 py-2 text-[#0b4f8a]",
                  );
                  return (
                    <li key={c.no + c.title}>
                      {c.slug && !here ? (
                        <Link href={`/${course.id}/${c.slug}`} className={cn(cls, "-mx-2 rounded-md px-2 hover:bg-white/10")}>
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
        )}
      </div>
    </section>
  );
}
