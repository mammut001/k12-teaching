import * as React from "react";
import Link from "next/link";

export function LessonHeader({
  title,
  en,
  where,
  lede,
  back,
}: {
  title: React.ReactNode;
  en?: string;
  where: React.ReactNode;
  lede: React.ReactNode;
  back: { href: string; label: string };
}) {
  return (
    <header className="px-[max(5vw,16px)] pt-[clamp(20px,3vw,40px)] pb-5">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-x-6 gap-y-1.5">
        <div>
          <Link href={back.href} className="mb-2 inline-block text-sm text-muted-foreground hover:text-foreground">
            ← {back.label}
          </Link>
          <h1 className="text-[clamp(34px,5vw,50px)] font-bold tracking-[-0.01em]">
            {title}
            {en && <small className="mt-1.5 block font-sans text-lg font-medium text-muted-foreground">{en}</small>}
          </h1>
        </div>
        <p className="m-0 text-sm text-muted-foreground sm:text-right">{where}</p>
        <div className="basis-full">
          <p className="mt-1.5 max-w-[46em] text-muted-foreground">{lede}</p>
        </div>
      </div>
    </header>
  );
}
