import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LessonReport } from "@/components/report-button";
import { getCourse } from "@/lib/curriculum";
import { checkLessons, checkStaticFolders } from "@/lib/known-routes.check";
import { asMetadata, pageHead } from "@/lib/page-meta";
import { LESSONS } from "@/lessons/registry";

export function generateStaticParams() {
  checkLessons(LESSONS);
  checkStaticFolders();
  return Object.entries(LESSONS).flatMap(([course, ls]) => Object.keys(ls).map((lesson) => ({ course, lesson })));
}

export async function generateMetadata({ params }: PageProps<"/[course]/[lesson]">): Promise<Metadata> {
  const { course, lesson } = await params;
  const head = pageHead(`/${course}/${lesson}`);
  return head ? asMetadata(head) : {};
}

export default async function LessonPage({ params }: PageProps<"/[course]/[lesson]">) {
  const { course, lesson } = await params;
  const l = LESSONS[course]?.[lesson];
  if (!l) notFound();
  const { Component } = l;
  return (
    <>
      <Component />
      <LessonReport id={`lesson:${course}/${lesson}`} subject={getCourse(course)?.subject ?? course} />
    </>
  );
}
