import { COURSES } from "@/lib/curriculum";

import { FIGS } from "./figures";
import { checkQuestionIntegrity, type IntegrityData } from "./integrity";
import { BANKS, PAPERS } from "./index";
import { ZHENTI } from "./zhenti";

/** The banks, papers, 真题拆解, curriculum slugs, and figure keys the site actually ships. */
export function shippedIntegrityInput(): IntegrityData {
  const lessonHrefs = new Set<string>();
  for (const course of COURSES) {
    for (const book of course.books) {
      for (const chapter of book.chapters) {
        if (chapter.slug) lessonHrefs.add(`/${course.id}/${chapter.slug}`);
      }
    }
  }
  return {
    banks: Object.values(BANKS).map((bank) => ({ id: bank.id, qs: bank.qs })),
    papers: Object.values(PAPERS).map((paper) => ({ id: paper.id, sections: paper.sections })),
    zhenti: ZHENTI,
    lessonHrefs,
    figKeys: new Set(Object.keys(FIGS)),
  };
}

/** Throws during `next build` / `next dev` when the shipped questions break an invariant. */
export function assertShippedQuestions(): void {
  checkQuestionIntegrity(shippedIntegrityInput());
}
