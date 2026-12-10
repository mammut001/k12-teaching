import type { Metadata } from "next";
import Link from "next/link";

import { ChapterMap } from "@/components/chemistry/lesson/ChapterMap";
import { CHEM_BOOKS, chemHref } from "@/content/chemistry/catalog";

export const metadata: Metadata = {
  title: { absolute: "高中化学 互动讲义" },
};

export default function ChemistryHome() {
  const ready = CHEM_BOOKS.flatMap((b) => b.chapters.filter((c) => c.slug).map((c) => ({ ...c, book: b })));
  return (
    <div>
      <header className="band">
        <div className="wrap">
          <h1 className="text-[clamp(36px,5vw,50px)]">高中化学 互动讲义</h1>
          <p className="mt-3 mb-0 max-w-[44em] text-muted-foreground">
            按人教版（2019）五册教材编排。每章一个能动手的模拟：先猜结果，再让模拟替你做实验；例题每问三级提示，答错会指出错在哪一步。
          </p>
          {ready.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-3">
              {ready.map((c) => (
                <Link
                  key={c.slug}
                  href={chemHref(c.slug!)}
                  className="inline-flex min-h-12 items-center gap-3 rounded-lg bg-[var(--c-btn)] px-5 font-semibold text-white no-underline hover:opacity-90"
                >
                  开始：{c.lab}
                  <span className="text-sm font-normal text-white/85">
                    {c.book.name} · {c.title}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </header>
      <section className="band bg-[var(--c-deep)] text-white">
        <div className="wrap">
          <h2>章节地图</h2>
          <p className="mt-2 max-w-[44em] text-white/80">带“打开”的章节已经可以用，其余是计划中的互动。</p>
          <ChapterMap />
        </div>
      </section>
    </div>
  );
}
