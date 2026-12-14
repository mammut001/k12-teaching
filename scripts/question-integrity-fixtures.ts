/**
 * Runs the shipped `checkQuestionIntegrity` on in-memory fixtures.
 * Bad fixtures stay here; they are not written into the question banks.
 */
import { checkQuestionIntegrity, type IntegrityData } from "../src/lessons/gaokao/bank/integrity";
import type { Question } from "../src/lessons/gaokao/bank/types";

function choice(id: string, answer: number[] = [0], type: "单选" | "多选" = "单选"): Question {
  return {
    id,
    kind: "原创",
    subject: "数学",
    type,
    topic: "函数",
    level: 1,
    ref: "fixture",
    stem: "stem",
    options: ["A", "B", "C", "D"],
    answer,
    explain: ["why"],
    lesson: { href: "/math/hanshu", title: "函数" },
    fig: "box",
  };
}

function blank(id: string, ansText = "2", ans = 2): Question {
  return {
    id,
    kind: "原创",
    subject: "数学",
    type: "填空",
    topic: "函数",
    level: 1,
    ref: "fixture",
    stem: "stem ____",
    ans,
    ansText,
    explain: ["why"],
    lesson: { href: "/math/hanshu", title: "函数" },
  };
}

function worked(id: string, pts = 3, stepPts = [1, 2]): Question {
  return {
    id,
    kind: "原创",
    subject: "数学",
    type: "解答",
    topic: "函数",
    level: 2,
    ref: "fixture",
    stem: "stem",
    parts: [{ q: "求值", pts, steps: stepPts.map((p) => ({ pts: p, text: "step" })) }],
    explain: ["why"],
    lesson: { href: "/math/hanshu", title: "函数" },
  };
}

function good(): IntegrityData {
  return {
    banks: [{ id: "math", qs: [choice("c1"), choice("c2", [0, 2], "多选"), blank("b1"), worked("w1")] }],
    papers: [{ id: "math-1", sections: [{ qs: [choice("p1", [3])] }] }],
    zhenti: [
      {
        items: [
          {
            ours: [
              { label: "题库：函数", href: "/gaokao/tiku/math#c1" },
              { label: "模拟卷一第 1 题：函数", href: "/gaokao/moni/math-1" },
            ],
          },
        ],
      },
    ],
    lessonHrefs: new Set(["/math/hanshu"]),
    figKeys: new Set(["box"]),
  };
}

function expectFail(name: string, rule: string, data: IntegrityData) {
  try {
    checkQuestionIntegrity(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!message.includes(`[${rule}]`)) {
      console.error(`FAIL ${name}: expected rule ${rule}\n${message}`);
      process.exitCode = 1;
      return;
    }
    console.log(`PASS ${name}: ${rule}\n${message.split("\n").slice(0, 3).join("\n")}\n`);
    return;
  }
  console.error(`FAIL ${name}: expected to throw ${rule}`);
  process.exitCode = 1;
}

try {
  checkQuestionIntegrity(good());
  console.log("PASS good fixture\n");
} catch (error) {
  console.error("FAIL good fixture\n", error instanceof Error ? error.message : error);
  process.exitCode = 1;
}

const badChoice = good();
badChoice.banks[0].qs[0] = choice("c1", [4]);
expectFail("bad choice index", "choice-index", badChoice);

const badBlank = good();
badBlank.banks[0].qs[2] = blank("b1", "not-a-number", 2);
expectFail("填空 ansText mismatch", "blank-anstext", badBlank);

const badSteps = good();
badSteps.banks[0].qs[3] = worked("w1", 5, [1, 2]);
expectFail("step points", "step-points", badSteps);

const badFig = good();
badFig.banks[0].qs[0] = { ...choice("c1"), fig: "no-such-figure" };
expectFail("unknown fig", "unknown-fig", badFig);

const badLesson = good();
badLesson.banks[0].qs[0] = { ...choice("c1"), lesson: { href: "/math/missing", title: "x" } };
expectFail("unknown lesson", "unknown-lesson", badLesson);

const badDup = good();
badDup.papers[0].sections[0].qs[0] = choice("c1", [1]);
expectFail("duplicate id", "duplicate-id", badDup);

const badBank = good();
badBank.zhenti[0].items[0].ours[0] = { label: "题库缺题", href: "/gaokao/tiku/math#nope" };
expectFail("真题 bank id missing", "zhenti-bank", badBank);

const badPaper = good();
badPaper.zhenti[0].items[0].ours[1] = { label: "模拟卷一第 9 题", href: "/gaokao/moni/math-1" };
expectFail("第 N 题 past paper length", "zhenti-paper-length", badPaper);

if (process.exitCode) {
  console.error("fixture run failed");
  process.exit(process.exitCode);
}
console.log("all integrity fixtures behaved");
