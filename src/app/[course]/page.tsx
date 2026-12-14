import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { chapterCount, COURSES, getCourse, readyLessons } from "@/lib/curriculum";
import { asMetadata, pageHead } from "@/lib/page-meta";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return COURSES.map((c) => ({ course: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/[course]">): Promise<Metadata> {
  const head = pageHead(`/${(await params).course}`);
  return head ? asMetadata(head) : {};
}

export default async function CoursePage({ params }: PageProps<"/[course]">) {
  const course = getCourse((await params).course);
  if (!course) notFound();
  const ready = readyLessons(course).length;
  return (
    <div className="px-[max(5vw,16px)] py-[clamp(24px,4vw,48px)]">
      <div className="mx-auto max-w-[1240px]">
        <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
          ← 全部课程
        </Link>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h1 className="text-[clamp(32px,5vw,48px)] font-bold">{course.title}</h1>
          <p className="text-sm text-muted-foreground">
            已上线 {ready} / {chapterCount(course)} 章
          </p>
        </div>
        <p className="mt-2 max-w-[46em] text-muted-foreground">{course.blurb}</p>

        <div className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-2 xl:grid-cols-3">
          {course.books.map((b) => (
            <section key={b.id}>
              <h2 className="border-b pb-2 text-xl font-bold">
                {b.title}
                {b.en && <span className="ml-2 font-sans text-sm font-normal text-muted-foreground">{b.en}</span>}
              </h2>
              <ol className="mt-1">
                {b.chapters.map((c) => {
                  const body = (
                    <>
                      <span className="text-muted-foreground">{c.no}</span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          {c.title}
                          {c.slug ? <Badge variant="ready">可以学</Badge> : <Badge variant="secondary">制作中</Badge>}
                        </div>
                        {c.en && <span className="block text-[13px] text-muted-foreground">{c.en}</span>}
                        <small className="block text-[13px] text-muted-foreground">{c.interactive}</small>
                      </div>
                    </>
                  );
                  const cls = "grid grid-cols-[4.4em_minmax(0,1fr)] gap-2 py-2 text-[15px] leading-snug";
                  return (
                    <li key={c.no + c.title}>
                      {c.slug ? (
                        <Link href={`/${course.id}/${c.slug}`} className={cn(cls, "-mx-2 rounded-md px-2 hover:bg-muted")}>
                          {body}
                        </Link>
                      ) : (
                        <div className={cn(cls, "opacity-80")}>{body}</div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
