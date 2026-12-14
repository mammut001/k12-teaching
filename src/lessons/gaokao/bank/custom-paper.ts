/* The 随机组卷 paper built from a selection of bank question ids. No React here, so the
   share-link check script can import it. */
import type { Bank } from "./index";
import type { Paper, QType, Question } from "./types";

export type CustomSel = { bank: string; ids: string[]; minutes: number } | null;
export const CUSTOM_ID = "custom";

const SCHEME = { 数学: { single: 5, multi: 6, blank: 5 }, 化学: { single: 3, multi: 6, blank: 3 }, 物理: { single: 4, multi: 6, blank: 4 }, 生物: { single: 2, multi: 4, blank: 3 }, 地理: { single: 3, multi: 4, blank: 3 } } as const;
export const ORDER: QType[] = ["单选", "多选", "填空", "解答"];
const SECTION: Record<QType, string> = { 单选: "单项选择题", 多选: "多项选择题", 填空: "填空题", 解答: "解答题" };
const CN = ["一", "二", "三", "四"];

/** Turn a stored selection back into a paper (shared with the 错题本). */
export function buildCustom(banks: Bank[], sel: CustomSel): Paper | null {
  if (!sel) return null;
  const bank = banks.find((b) => b.id === sel.bank);
  if (!bank) return null;
  const qs = sel.ids.map((id) => bank.qs.find((q) => q.id === id)).filter((q): q is Question => !!q);
  if (!qs.length) return null;
  const types = ORDER.filter((t) => qs.some((q) => q.type === t));
  return {
    id: CUSTOM_ID,
    subject: bank.subject,
    title: `随机组卷 · ${bank.subject} ${qs.length} 题`,
    minutes: sel.minutes,
    format: `从${bank.title}中按你选的考点和题量随机抽题组成，题目全部原创。`,
    scheme: SCHEME[bank.subject],
    sections: types.map((t, i) => ({ title: `${CN[i]}、${SECTION[t]}`, note: `共 ${qs.filter((q) => q.type === t).length} 题。`, qs: qs.filter((q) => q.type === t) })),
  };
}
