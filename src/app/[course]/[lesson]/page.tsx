import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { checkLessons, checkStaticFolders } from "@/lib/known-routes.check";
import { LESSONS } from "@/lessons/registry";
import { lessonMetadata } from "@/lib/seo";

export function generateStaticParams() {
  checkLessons(LESSONS);
  checkStaticFolders();
  return Object.entries(LESSONS).flatMap(([course, ls]) => Object.keys(ls).map((lesson) => ({ course, lesson })));
}

export async function generateMetadata({ params }: PageProps<"/[course]/[lesson]">): Promise<Metadata> {
  const { course, lesson } = await params;
  const l = LESSONS[course]?.[lesson];
  return l ? lessonMetadata(course, lesson, l) : {};
}

export default async function LessonPage({ params }: PageProps<"/[course]/[lesson]">) {
  const { course, lesson } = await params;
  const l = LESSONS[course]?.[lesson];
  if (!l) notFound();
  const { Component } = l;
  return <Component />;
}
