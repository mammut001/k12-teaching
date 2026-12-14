import { checkNum, type Question } from "./types";

/** One broken rule. `rule` is the stable name the build, CI, and the fixture runner match on. */
export type IntegrityProblem = { rule: string; detail: string };

export type IntegrityBank = { id: string; qs: Question[] };
export type IntegrityPaper = { id: string; sections: { qs: Question[] }[] };
export type IntegrityLink = { label: string; href: string };
export type IntegrityZhenti = { items: { ours: IntegrityLink[] }[] };

export type IntegrityData = {
  banks: IntegrityBank[];
  papers: IntegrityPaper[];
  zhenti: IntegrityZhenti[];
  /** Curriculum lesson paths, each `/course/slug`. */
  lessonHrefs: ReadonlySet<string>;
  /** Keys of the figure map (`FIGS`). */
  figKeys: ReadonlySet<string>;
};

const RULE = {
  choice: "choice-index",
  blank: "blank-anstext",
  steps: "step-points",
  fig: "unknown-fig",
  lesson: "unknown-lesson",
  dup: "duplicate-id",
  zhentiBank: "zhenti-bank",
  zhentiPaper: "zhenti-paper-length",
} as const;

/**
 * Throws when banks, papers, or 真题拆解 break an invariant. Returns normally when they do not.
 * The message names the question id and the rule (`choice-index`, `blank-anstext`, `step-points`,
 * `unknown-fig`, `unknown-lesson`, `duplicate-id`, `zhenti-bank`, `zhenti-paper-length`).
 */
export function checkQuestionIntegrity(data: IntegrityData): void {
  const problems: IntegrityProblem[] = [];
  const seen = new Map<string, string>();

  const visit = (where: string, q: Question) => {
    const id = q.id ?? "";
    if (!id || seen.has(id)) {
      problems.push({
        rule: RULE.dup,
        detail: `${where} id ${id || "(empty)"} repeats ${seen.get(id) ?? "an empty id"}`,
      });
    } else {
      seen.set(id, where);
    }
    const loc = `${where} / ${id || "(empty)"}`;

    if (q.type === "单选" || q.type === "多选") {
      const opts = q.options ?? [];
      const ans = q.answer ?? [];
      const unique = new Set(ans).size === ans.length;
      const inside = ans.every((n) => Number.isInteger(n) && n >= 0 && n < opts.length);
      const countOk = q.type === "单选" ? ans.length === 1 : ans.length >= 1;
      if (!opts.length || !countOk || !inside || !unique) {
        problems.push({
          rule: RULE.choice,
          detail: `${loc}: ${q.type} answer ${JSON.stringify(ans)} does not fit ${opts.length} options`,
        });
      }
    }

    if (q.type === "填空" && q.ansText != null && q.ansText !== "") {
      if (typeof q.ans !== "number" || !Number.isFinite(q.ans) || !checkNum(q.ansText, q.ans, q.tol, q.ansText)) {
        problems.push({
          rule: RULE.blank,
          detail: `${loc}: 填空 ansText ${JSON.stringify(q.ansText)} is not accepted by checkNum for ans ${String(q.ans)}`,
        });
      }
    }

    if (q.type === "解答") {
      const parts = q.parts ?? [];
      if (!parts.length) {
        problems.push({ rule: RULE.steps, detail: `${loc}: 解答 has no parts` });
      }
      parts.forEach((part, i) => {
        const sum = (part.steps ?? []).reduce((s, step) => s + step.pts, 0);
        if (sum !== part.pts) {
          problems.push({
            rule: RULE.steps,
            detail: `${loc} part ${i + 1}: steps sum to ${sum}, pts is ${part.pts}`,
          });
        }
      });
    }

    if (q.fig != null && q.fig !== "" && !data.figKeys.has(q.fig)) {
      problems.push({ rule: RULE.fig, detail: `${loc}: fig ${JSON.stringify(q.fig)} is not in the figure map` });
    }

    if (q.lesson) {
      const href = q.lesson.href.split(/[?#]/)[0];
      if (!data.lessonHrefs.has(href)) {
        problems.push({
          rule: RULE.lesson,
          detail: `${loc}: lesson.href ${q.lesson.href} is not a curriculum lesson`,
        });
      }
    }
  };

  for (const bank of data.banks) for (const q of bank.qs) visit(`bank ${bank.id}`, q);
  for (const paper of data.papers) {
    for (const q of paper.sections.flatMap((section) => section.qs)) visit(`paper ${paper.id}`, q);
  }

  const paperLength = new Map(data.papers.map((p) => [p.id, p.sections.reduce((n, s) => n + s.qs.length, 0)]));
  const bankQuestions = new Map(data.banks.map((b) => [b.id, new Set(b.qs.map((q) => q.id))]));

  data.zhenti.forEach((paper, pi) => {
    paper.items.forEach((item, ii) => {
      item.ours.forEach((link) => {
        const bank = /^\/gaokao\/tiku\/([^/#]+)#([^?#]+)$/.exec(link.href);
        if (bank) {
          const [, bankId, questionId] = bank;
          if (!bankQuestions.get(bankId)?.has(questionId)) {
            problems.push({
              rule: RULE.zhentiBank,
              detail: `zhenti[${pi}] item[${ii}] ${link.href} does not name a question in that bank`,
            });
          }
        }
        const moni = /^\/gaokao\/moni\/([^/#]+)/.exec(link.href);
        const nth = /第\s*(\d+)\s*题/.exec(link.label);
        if (moni && nth) {
          const paperId = moni[1];
          const n = Number(nth[1]);
          const len = paperLength.get(paperId);
          if (len == null || n < 1 || n > len) {
            problems.push({
              rule: RULE.zhentiPaper,
              detail: `zhenti[${pi}] item[${ii}] ${JSON.stringify(link.label)} asks for question ${n} of ${paperId}, which has ${len ?? 0}`,
            });
          }
        }
      });
    });
  });

  if (problems.length) {
    throw new Error(
      `question integrity failed (${problems.length}):\n` + problems.map((p) => `[${p.rule}] ${p.detail}`).join("\n"),
    );
  }
}
