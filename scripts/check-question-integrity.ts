import { assertShippedQuestions, shippedIntegrityInput } from "../src/lessons/gaokao/bank/check-integrity";

const data = shippedIntegrityInput();
assertShippedQuestions();
const questions =
  data.banks.reduce((n, bank) => n + bank.qs.length, 0) +
  data.papers.reduce((n, paper) => n + paper.sections.reduce((m, section) => m + section.qs.length, 0), 0);
console.log(`question integrity ok: ${questions} questions, ${data.banks.length} banks, ${data.papers.length} papers, ${data.zhenti.length} 真题 papers`);
