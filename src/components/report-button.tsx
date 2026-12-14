"use client";

import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

/**
 * Address of the error-report form. Set NEXT_PUBLIC_FEEDBACK_URL on Vercel to a form that people in
 * mainland China can fill in without signing in. Unset (or empty) means no 报错 buttons anywhere.
 * It is inlined at build time, so a change needs a new deployment.
 */
export const FEEDBACK_URL = (process.env.NEXT_PUBLIC_FEEDBACK_URL ?? "").trim();

export type ReportInfo = { id: string; subject: string; page: string };

/**
 * The prefilled form link. If the form address contains `{id}`, `{page}` or `{subject}`, those are
 * replaced (for forms that take prefill values under their own field names); otherwise `id`, `page`
 * and `subject` are added as query parameters.
 */
export function feedbackHref(base: string, info: ReportInfo): string {
  const enc = (s: string) => encodeURIComponent(s);
  if (/\{(id|page|subject)\}/.test(base)) {
    return base.replaceAll("{id}", enc(info.id)).replaceAll("{page}", enc(info.page)).replaceAll("{subject}", enc(info.subject));
  }
  try {
    const u = new URL(base);
    u.searchParams.set("id", info.id);
    u.searchParams.set("page", info.page);
    u.searchParams.set("subject", info.subject);
    return u.toString();
  } catch {
    return base;
  }
}

/** “报错” link for one question or one lesson page. Renders nothing when no form is configured. */
export function ReportButton({ id, subject, className }: { id: string; subject: string; className?: string }) {
  const path = usePathname();
  if (!FEEDBACK_URL) return null;
  return (
    <a
      href={feedbackHref(FEEDBACK_URL, { id, subject, page: path })}
      // the full address (with the #anchor the student is looking at) is only known in the browser
      onClick={(e) => {
        e.currentTarget.href = feedbackHref(FEEDBACK_URL, { id, subject, page: window.location.href });
      }}
      target="_blank"
      rel="noopener noreferrer"
      data-report-id={id}
      title="题目或讲解有错？告诉我们"
      className={cn("shrink-0 text-[13px] text-muted-foreground underline-offset-2 hover:text-carmine hover:underline print:hidden", className)}
    >
      报错
    </a>
  );
}

/** Line at the foot of a lesson page: report a mistake in the lesson itself. */
export function LessonReport({ id, subject }: { id: string; subject: string }) {
  if (!FEEDBACK_URL) return null;
  return (
    <section className="border-t px-[max(5vw,16px)] py-5 print:hidden">
      <p className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
        这一课的讲解、模拟或练习有错，或者看不懂？
        <ReportButton id={id} subject={subject} className="text-sm text-prussian underline" />
      </p>
    </section>
  );
}
