"use client";

import * as React from "react";

import { bringIntoView } from "@/components/lesson/controls";
import { Button } from "@/components/ui/button";

export type Card = { s: string; ok: boolean; why: string; tag: string };
export const CARDS: Card[] = [
  { tag: "转基因", s: "转基因作物可能通过花粉把外源基因传给近缘物种。", ok: true, why: "这是转基因生物环境安全方面需要评估的问题之一（基因污染），所以需要设置隔离距离等措施。" },
  { tag: "转基因", s: "转基因食品一律不安全，应当全面禁止研究和应用。", ok: false, why: "要理性看待：我国对转基因技术的方针是研究上要大胆、推广上要慎重、管理上要严格，依法进行安全评价和监管。" },
  { tag: "转基因", s: "转基因生物的安全性问题主要涉及食物安全、生物安全和环境安全。", ok: true, why: "这是讨论转基因安全性的三个主要方面。" },
  { tag: "转基因", s: "我国对农业转基因生物实行标识制度。", ok: true, why: "标识保障了消费者的知情权和选择权。" },
  { tag: "克隆", s: "我国政府不赞成、不允许、不支持、不接受任何生殖性克隆人实验。", ok: true, why: "生殖性克隆人严重违反人类伦理道德，存在安全隐患。" },
  { tag: "克隆", s: "我国政府不反对治疗性克隆。", ok: true, why: "治疗性克隆是为了获得用于治疗的细胞、组织或器官，不以产生克隆人为目的，但也要严格监管。" },
  { tag: "辅助生殖", s: "设计试管婴儿和试管婴儿没有任何区别。", ok: false, why: "设计试管婴儿在胚胎移植前要进行遗传学诊断、有选择地移植胚胎，存在更多伦理争议。" },
  { tag: "基因编辑", s: "编辑人类胚胎的基因并让其出生，是被普遍接受的医疗手段。", ok: false, why: "这类操作安全性未知、可能遗传给后代，严重违背伦理和相关法规。" },
  { tag: "生物武器", s: "我国在任何情况下不发展、不生产、不储存生物武器，并反对生物武器及其技术和设备的扩散。", ok: true, why: "这是我国对生物武器的一贯立场。" },
  { tag: "转基因", s: "大面积种植抗虫棉，可能使害虫种群中抗性个体比例升高。", ok: true, why: "抗虫棉对害虫起选择作用，使抗性基因频率升高；常配合种植普通作物作为“庇护所”等措施延缓抗性产生。" },
];

export type LlHandle = { focus: (i: number) => void };

export function LunliSim({ ref }: { ref?: React.Ref<LlHandle> }) {
  const [ans, setAns] = React.useState<(boolean | null)[]>(CARDS.map(() => null));
  const [hl, setHl] = React.useState<number | null>(null);
  const refs = React.useRef<(HTMLDivElement | null)[]>([]);
  React.useImperativeHandle(ref, () => ({
    focus(i) {
      setHl(i);
      setAns((a) => a.map((v, k) => (k === i && v === null ? CARDS[i].ok : v)));
      bringIntoView(refs.current[i]);
    },
  }));
  const done = ans.filter((v) => v !== null).length;
  const right = ans.filter((v, i) => v === CARDS[i].ok).length;
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-panel px-4 py-3" aria-live="polite">
        <span className="text-[15px]">
          已判断 {done} / {CARDS.length}，答对 <b>{right}</b> 题
        </span>
        <Button variant="outline" size="sm" onClick={() => (setAns(CARDS.map(() => null)), setHl(null))} disabled={!done}>
          重来
        </Button>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {CARDS.map((c, i) => {
          const a = ans[i];
          const correct = a !== null && a === c.ok;
          return (
            <div
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              className={`scroll-mt-24 rounded-lg border p-4 ${hl === i ? "ring-2 ring-carmine" : ""} ${a === null ? "" : correct ? "border-green-600/60" : "border-carmine/70"}`}
            >
              <div className="mb-1 text-[12px] text-muted-foreground">
                {i + 1}. {c.tag}
              </div>
              <p className="text-[15px]">{c.s}</p>
              <div className="mt-3 flex gap-2">
                {[true, false].map((v) => (
                  <Button
                    key={String(v)}
                    size="sm"
                    variant={a === v ? "default" : "outline"}
                    disabled={a !== null}
                    onClick={() => setAns((x) => x.map((y, k) => (k === i ? v : y)))}
                    aria-label={`第 ${i + 1} 条：${v ? "正确" : "错误"}`}
                  >
                    {v ? "正确" : "错误"}
                  </Button>
                ))}
              </div>
              {a !== null ? (
                <p className={`mt-2 text-[14px] ${correct ? "text-green-700 dark:text-green-400" : "text-carmine"}`}>
                  <b>{correct ? "判断对了。" : `应判断为“${c.ok ? "正确" : "错误"}”。`}</b>
                  <span className="text-foreground"> {c.why}</span>
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
