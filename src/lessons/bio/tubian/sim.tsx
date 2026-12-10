"use client";

import * as React from "react";

import { bringIntoView, Seg } from "@/components/lesson/controls";
import { Button } from "@/components/ui/button";

import { aminoOf } from "../biaoda/sim";

export type Op = "sub" | "ins" | "del";
export type Mut = { op: Op; pos: number; base?: string };
export const PRESETS = [
  { name: "示例基因", dna: "ATGTTCAAAGGTTACCAGTGGGATTAA", note: "" },
  {
    name: "β 珠蛋白基因片段",
    dna: "ATGGTGCACCTGACTCCTGAGGAGAAG",
    note: "人 β 珠蛋白基因开头的一段。成熟的 β 链去掉了起始的甲硫氨酸，所以这里第 7 个氨基酸就是 β 链的第 6 位。教材图中把这个密码子写作 GAA→GUA，结果同样是谷氨酸 → 缬氨酸。",
  },
] as const;
/** Sickle-cell mutation: the middle base of codon 7 (GAG → GTG). */
export const SICKLE: Mut = { op: "sub", pos: 19, base: "T" };

const RNA: Record<string, string> = { A: "A", T: "U", G: "G", C: "C" };
export function translate(dna: string) {
  const mrna = [...dna].map((b) => RNA[b]).join("");
  const aas: string[] = [];
  let stopped = false;
  for (let i = 0; i + 3 <= mrna.length; i += 3) {
    const a = aminoOf(mrna.slice(i, i + 3));
    if (a === "终止") {
      stopped = true;
      break;
    }
    aas.push(a);
  }
  return { mrna, aas, stopped };
}
export function apply(dna: string, m: Mut) {
  if (m.op === "sub") return dna.slice(0, m.pos) + m.base + dna.slice(m.pos + 1);
  if (m.op === "ins") return dna.slice(0, m.pos) + m.base + dna.slice(m.pos);
  return dna.slice(0, m.pos) + dna.slice(m.pos + 1);
}

/** Describe how the protein changed. */
export function verdict(a: string[], aStop: boolean, b: string[], bStop: boolean, lenChange: number) {
  const n = Math.min(a.length, b.length);
  let first = -1;
  for (let i = 0; i < n; i++)
    if (a[i] !== b[i]) {
      first = i;
      break;
    }
  const diff = a.reduce((s, x, i) => s + (b[i] !== undefined && b[i] !== x ? 1 : 0), 0);
  if (first < 0 && a.length === b.length && aStop === bStop) return { kind: "同义", text: lenChange === 0 ? "氨基酸序列没有改变（同义突变）。密码子的简并性起了作用。" : "氨基酸序列没有改变。" };
  if (lenChange % 3 !== 0) return { kind: "移码", text: `碱基数目改变了 ${Math.abs(lenChange)} 个（不是 3 的倍数），读码框移位：从第 ${first < 0 ? n + 1 : first + 1} 个氨基酸起几乎全部改变${bStop ? "" : "，而且一直读不到终止密码子"}。` };
  if (b.length < a.length && first < 0 && bStop) return { kind: "提前终止", text: `第 ${b.length + 1} 个密码子变成了终止密码子，肽链提前终止，只剩 ${b.length} 个氨基酸。` };
  if (lenChange !== 0) return { kind: "增减", text: `增减了 ${Math.abs(lenChange)} 个碱基（3 的倍数），肽链${lenChange > 0 ? "多" : "少"}了 ${Math.abs(lenChange) / 3} 个氨基酸，其余基本不变。` };
  if (diff === 1 && a.length === b.length) return { kind: "错义", text: `只有第 ${first + 1} 个氨基酸改变：${a[first]} → ${b[first]}。` };
  if (!bStop && aStop) return { kind: "延长", text: "原来的终止密码子没有了，肽链会延长。" };
  return { kind: "其他", text: `从第 ${first + 1} 个氨基酸起发生了改变。` };
}

const BASE_COL: Record<string, string> = { A: "#e05a4f", T: "#e39a2d", U: "#9b59b6", G: "#3fa35b", C: "#3b7fd4" };

function Codons({ seq, marks, gaps, onPick, label }: { seq: string; marks?: Set<number>; gaps?: Set<number>; onPick?: (i: number) => void; label: string }) {
  const groups: number[][] = [];
  for (let i = 0; i < seq.length; i += 3) groups.push([i, i + 1, i + 2].filter((k) => k < seq.length));
  return (
    <div className="grid gap-1">
      <div className="text-[12px] text-muted-foreground">{label}</div>
      <div className="flex flex-wrap gap-1.5" role={onPick ? "group" : undefined} aria-label={label}>
        {groups.map((g, gi) => (
          <div key={gi} className="flex rounded border bg-background">
            {g.map((i) => {
              const ch = seq[i];
              const style = { color: BASE_COL[ch], background: marks?.has(i) ? "rgba(220,50,50,0.18)" : undefined, boxShadow: gaps?.has(i) ? "inset 3px 0 0 #c0392b" : undefined };
              return onPick ? (
                <button key={i} type="button" onClick={() => onPick(i)} aria-label={`第 ${i + 1} 个碱基 ${ch}`} className="min-h-9 w-7 cursor-pointer font-mono text-[16px] font-bold hover:bg-muted" style={style}>
                  {ch}
                </button>
              ) : (
                <span key={i} className="inline-flex min-h-8 w-7 items-center justify-center font-mono text-[16px] font-bold" style={style}>
                  {ch}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function Protein({ aas, stopped, ref0, label }: { aas: string[]; stopped: boolean; ref0?: string[]; label: string }) {
  return (
    <div className="grid gap-1">
      <div className="text-[12px] text-muted-foreground">{label}</div>
      <div className="flex flex-wrap items-center gap-1">
        {aas.map((a, i) => {
          const changed = ref0 && ref0[i] !== a;
          return (
            <span key={i} className={`rounded-full border px-2 py-0.5 text-[13px] ${changed ? "border-carmine bg-carmine/10 font-semibold text-carmine" : "bg-background"}`}>
              {a}
            </span>
          );
        })}
        <span className="text-[13px] text-muted-foreground">{stopped ? "（终止）" : "…（片段到此，没有读到终止密码子）"}</span>
      </div>
    </div>
  );
}

export type TbHandle = { set: (s: { preset?: number; muts?: Mut[] }) => void };

export function TubianSim({ ref }: { ref?: React.Ref<TbHandle> }) {
  const [pi, setPi] = React.useState(0);
  const [muts, setMuts] = React.useState<Mut[]>([]);
  const [op, setOp] = React.useState<Op>("sub");
  const [base, setBase] = React.useState("A");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const orig = PRESETS[pi].dna;
  const mut = muts.reduce(apply, orig);
  // follow each base through the mutations so changed bases and deletion points can be marked
  type Cell = { b: string; ch: boolean; gap: boolean };
  const cells = muts.reduce<Cell[]>(
    (cs, m) => {
      const c = cs.map((x) => ({ ...x }));
      if (m.op === "sub") c[m.pos] = { b: m.base!, ch: true, gap: false };
      else if (m.op === "ins") c.splice(m.pos, 0, { b: m.base!, ch: true, gap: false });
      else {
        c.splice(m.pos, 1);
        if (m.pos < c.length) c[m.pos].gap = true;
      }
      return c;
    },
    [...orig].map((b) => ({ b, ch: false, gap: false })),
  );
  const marks = new Set(cells.flatMap((c, i) => (c.ch ? [i] : [])));
  const gaps = new Set(cells.flatMap((c, i) => (c.gap ? [i] : [])));
  const A = translate(orig),
    Bm = translate(mut);
  const v = verdict(A.aas, A.stopped, Bm.aas, Bm.stopped, mut.length - orig.length);
  React.useImperativeHandle(ref, () => ({
    set(s) {
      if (s.preset !== undefined) setPi(s.preset);
      setMuts(s.muts ?? []);
      bringIntoView(rootRef.current);
    },
  }));
  const pick = (i: number) => {
    if (op === "sub" && mut[i] === base) return;
    if (op === "del" && mut.length <= 3) return;
    setMuts([...muts, { op, pos: i, base }]);
  };
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="grid min-w-0 content-start gap-4 rounded-lg border p-4">
        <Codons seq={orig} label="原来的基因（DNA 编码链，每 3 个一组对应一个密码子）" />
        <Protein aas={A.aas} stopped={A.stopped} label="原来的多肽链" />
        <hr />
        <Codons seq={mut} marks={marks} gaps={gaps} onPick={pick} label={`突变后的基因：点一个碱基来${op === "sub" ? `把它替换成 ${base}` : op === "ins" ? `在它前面增添 ${base}` : "把它删掉"}`} />
        <Codons seq={Bm.mrna} marks={marks} gaps={gaps} label="突变后的 mRNA（与编码链相同，T 换成 U）" />
        <Protein aas={Bm.aas} stopped={Bm.stopped} ref0={A.aas} label="突变后的多肽链（红色是改变了的氨基酸）" />
        <div className={`rounded-md px-3 py-2 text-[15px] ${muts.length ? "bg-panel" : "text-muted-foreground"}`} aria-live="polite">
          {muts.length ? <><b>{v.kind}：</b>{v.text}</> : "还没有突变。选好右边的方式，再点上面一行里的一个碱基。"}
        </div>
        {PRESETS[pi].note ? <p className="text-[13px] text-muted-foreground">{PRESETS[pi].note}</p> : null}
      </div>
      <div className="grid content-start gap-4">
        <Seg label="基因" value={pi} options={PRESETS.map((p, i) => ({ value: i, label: p.name }))} onChange={(i) => (setPi(i), setMuts([]))} />
        <Seg
          label="突变方式"
          value={op}
          options={[
            { value: "sub" as Op, label: "替换" },
            { value: "ins" as Op, label: "增添" },
            { value: "del" as Op, label: "缺失" },
          ]}
          onChange={setOp}
        />
        {op !== "del" ? <Seg label={op === "sub" ? "换成" : "增添的碱基"} value={base} options={["A", "T", "G", "C"].map((b) => ({ value: b, label: b }))} onChange={setBase} /> : null}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setMuts(muts.slice(0, -1))} disabled={!muts.length}>
            撤销一步
          </Button>
          <Button variant="ghost" onClick={() => setMuts([])} disabled={!muts.length}>
            复原
          </Button>
          {pi === 1 ? (
            <Button onClick={() => setMuts([SICKLE])}>镰状细胞贫血的突变</Button>
          ) : null}
        </div>
        <p className="text-[13px] text-muted-foreground">突变可以叠加：比如连续删掉相邻的 3 个碱基，看看和只删 1 个有什么不同。</p>
      </div>
    </div>
  );
}
