"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, tone, useTicker } from "../_kit";

const B = "UCAG";
/** Standard genetic code, first base → second base → third base. */
const AA: Record<string, string> = {};
(() => {
  const rows: Record<string, string[]> = {
    U: ["苯丙氨酸", "苯丙氨酸", "亮氨酸", "亮氨酸", "丝氨酸", "丝氨酸", "丝氨酸", "丝氨酸", "酪氨酸", "酪氨酸", "终止", "终止", "半胱氨酸", "半胱氨酸", "终止", "色氨酸"],
    C: ["亮氨酸", "亮氨酸", "亮氨酸", "亮氨酸", "脯氨酸", "脯氨酸", "脯氨酸", "脯氨酸", "组氨酸", "组氨酸", "谷氨酰胺", "谷氨酰胺", "精氨酸", "精氨酸", "精氨酸", "精氨酸"],
    A: ["异亮氨酸", "异亮氨酸", "异亮氨酸", "甲硫氨酸", "苏氨酸", "苏氨酸", "苏氨酸", "苏氨酸", "天冬酰胺", "天冬酰胺", "赖氨酸", "赖氨酸", "丝氨酸", "丝氨酸", "精氨酸", "精氨酸"],
    G: ["缬氨酸", "缬氨酸", "缬氨酸", "缬氨酸", "丙氨酸", "丙氨酸", "丙氨酸", "丙氨酸", "天冬氨酸", "天冬氨酸", "谷氨酸", "谷氨酸", "甘氨酸", "甘氨酸", "甘氨酸", "甘氨酸"],
  };
  for (const a of B) rows[a].forEach((aa, i) => (AA[a + B[Math.floor(i / 4)] + B[i % 4]] = aa));
})();
export const aminoOf = (codon: string) => AA[codon];

export const PRESETS = [
  { key: "a", dna: "ATGGCTTTCAAATAA" },
  { key: "b", dna: "ATGTGGCACGATTGA" },
  { key: "c", dna: "ATGCCGAGTTACTAG" },
] as const;
const COMP: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
const TO_RNA: Record<string, string> = { A: "U", T: "A", G: "C", C: "G" }; // template base → mRNA base
const PAIR: Record<string, string> = { A: "U", U: "A", G: "C", C: "G" };
const BASE_COL: Record<string, string> = { A: "#e05a4f", T: "#e39a2d", U: "#9b59b6", G: "#3fa35b", C: "#3b7fd4" };

export function express(dna: string) {
  const template = [...dna].map((b) => COMP[b]).join("");
  const mrna = [...template].map((b) => TO_RNA[b]).join("");
  const codons = mrna.match(/.{3}/g) ?? [];
  const aas: string[] = [];
  for (const c of codons) {
    const a = AA[c];
    if (a === "终止") break;
    aas.push(a);
  }
  return { template, mrna, codons, aas };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, dna: string, step: number) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { template, mrna, codons } = express(dna);
  const N = dna.length;
  const bw = Math.min(40, (W - 24) / N);
  const x0 = (W - bw * N) / 2;
  const bx = (i: number) => x0 + i * bw;
  const tx = Math.min(step, N); // transcribed bases
  const tl = Math.max(0, step - N); // codons translated
  const bh = Math.min(24, bw * 0.95);
  const font = `700 ${Math.max(11, Math.min(15, bw * 0.48))}px ` + FF;
  const box = (ch: string, x: number, y: number, dim = false) => {
    ctx.fillStyle = alpha(BASE_COL[ch], dim ? 0.12 : 0.22);
    ctx.fillRect(x + 1, y - bh / 2, bw - 2, bh);
    ctx.strokeStyle = alpha(BASE_COL[ch], dim ? 0.4 : 0.9);
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 1, y - bh / 2, bw - 2, bh);
    txt(ch, x + bw / 2, y, dim ? alpha(C.ink, 0.45) : C.ink, "center", font);
  };

  // ---- nucleus: DNA ----
  const yC = 58,
    yT = yC + bh + 6;
  txt("细胞核", 10, 16, C.mute, "left", "600 12px " + FF);
  txt("DNA 编码链（非模板链）5′ → 3′", x0, yC - bh / 2 - 10, C.mute, "left", "11px " + FF);
  for (let i = 0; i < N; i++) box(dna[i], bx(i), yC, step < N);
  for (let i = 0; i < N; i++) box(template[i], bx(i), yT, false);
  txt("DNA 模板链 3′ → 5′", x0, yT + bh / 2 + 11, C.mute, "left", "11px " + FF);
  if (step < N) {
    // RNA polymerase over the base being read
    const x = bx(tx) + bw / 2;
    ctx.fillStyle = alpha(C.red, 0.15);
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - bw * 1.4, yC - bh, bw * 2.8, yT - yC + bh * 2, 10);
    ctx.fill();
    ctx.stroke();
    txt("RNA 聚合酶", x, yT + bh + 16, C.red, "center", "600 12px " + FF);
  }
  // nuclear envelope
  const yN = yT + bh + 40;
  ctx.strokeStyle = alpha(tone(C, "#8e6fc1", "#a98fe0"), 0.8);
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 6]);
  ctx.beginPath();
  ctx.moveTo(0, yN);
  ctx.lineTo(W, yN);
  ctx.stroke();
  ctx.setLineDash([]);
  txt("核膜", W - 10, yN - 9, tone(C, "#7a5aae", "#a98fe0"), "right", "11px " + FF);
  txt("细胞质", 10, yN + 14, C.mute, "left", "600 12px " + FF);

  // ---- cytoplasm: mRNA + ribosome ----
  const yM = H - 46;
  const doneAt = step >= N + 1 && AA[codons[Math.min(step - N - 1, codons.length - 1)]] === "终止";
  if (step >= N && !doneAt) {
    // ribosome sits behind the mRNA and the tRNA
    const site = Math.max(0, step - N - 1);
    const rx = bx(site * 3) + bw * 1.5;
    {
      ctx.fillStyle = alpha(tone(C, "#c8a27a", "#7a5e40"), 0.35);
      ctx.strokeStyle = tone(C, "#9a7550", "#c8a27a");
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(rx + bw * 1.5, yM - bh * 1.6, bw * 3.4, bh * 1.6, 0, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(rx + bw * 1.5, yM + bh * 0.9, bw * 3.1, bh * 0.75, 0, 0, 7);
      ctx.fill();
      ctx.stroke();
    }
  }
  txt("mRNA 5′ → 3′", x0, yM + bh / 2 + 12, C.mute, "left", "11px " + FF);
  for (let c = 0; c < codons.length; c++) {
    if (c * 3 >= tx) break;
    ctx.fillStyle = alpha(C.blue, c % 2 ? 0.05 : 0.11);
    ctx.fillRect(bx(c * 3), yM - bh / 2 - 4, bw * 3, bh + 8);
  }
  for (let i = 0; i < tx; i++) box(mrna[i], bx(i), yM);
  if (step < N && tx > 0) {
    // dashed link: the newest mRNA base was copied from the template strand
    ctx.strokeStyle = alpha(C.red, 0.6);
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx(tx - 1) + bw / 2, yT + bh / 2);
    ctx.lineTo(bx(tx - 1) + bw / 2, yM - bh / 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (step >= N) {
    const done = tl >= 1 && AA[codons[Math.min(tl - 1, codons.length - 1)]] === "终止";
    const ended = done || tl > codons.length;
    // amino-acid chain
    const yA = yM - bh * 4.6;
    const rB = Math.min(bw * 1.35, 26);
    const n = Math.min(tl, codons.length);
    let last = -1;
    for (let c = 0; c < n; c++) {
      const aa = AA[codons[c]];
      if (aa === "终止") break;
      const x = bx(c * 3) + bw * 1.5;
      if (last >= 0) {
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx(last * 3) + bw * 1.5 + rB, yA);
        ctx.lineTo(x - rB, yA);
        ctx.stroke();
      }
      ctx.fillStyle = tone(C, "#fff4d6", "#3a3220");
      ctx.strokeStyle = tone(C, "#b48d12", "#e0c060");
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(x, yA, rB, rB * 0.62, 0, 0, 7);
      ctx.fill();
      ctx.stroke();
      txt(aa, x, yA, C.ink, "center", `600 ${rB < 22 ? 10 : 12}px ` + FF);
      last = c;
    }
    if (last >= 1) txt("肽键", (bx((last - 1) * 3) + bx(last * 3)) / 2 + bw * 1.5, yA - rB * 0.62 - 8, C.mute, "center", "11px " + FF);
    // the tRNA that just delivered its amino acid
    if (!ended && tl >= 1) {
      const c = tl - 1;
      const codon = codons[c];
      const anti = [...codon].map((b) => PAIR[b]).join("");
      const x = bx(c * 3);
      const yt = yM - bh / 2 - 4;
      ctx.strokeStyle = tone(C, "#2c7a6e", "#5cc0b0");
      ctx.fillStyle = alpha(tone(C, "#2c7a6e", "#5cc0b0"), 0.12);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 2, yt - bh * 1.15);
      ctx.lineTo(x + bw * 3 - 2, yt - bh * 1.15);
      ctx.lineTo(x + bw * 2.2, yA + rB * 0.62 + 6);
      ctx.lineTo(x + bw * 0.8, yA + rB * 0.62 + 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = alpha(BASE_COL[anti[k]], 0.25);
        ctx.fillRect(x + k * bw + 1, yt - bh * 1.15, bw - 2, bh);
        txt(anti[k], x + k * bw + bw / 2, yt - bh * 0.65, C.ink, "center", font);
      }
      txt(`密码子 ${codon} ↔ 反密码子 ${anti}（tRNA）→ ${AA[codon]}`, W / 2, yN + 30, tone(C, "#2c7a6e", "#5cc0b0"), "center", "600 12px " + FF);
    }
    if (ended) txt("遇到终止密码子，翻译结束，多肽链释放", W / 2, yN + 30, C.red, "center", "600 12px " + FF);
    if (tl === 0) txt("mRNA 经核孔进入细胞质，与核糖体结合", W / 2, yN + 30, C.mute, "center", "600 12px " + FF);
  } else txt("以模板链为模板，按碱基互补配对合成 mRNA", W / 2, yN + 30, C.mute, "center", "600 12px " + FF);
  const stage = step < N ? `转录：已合成 ${tx} 个核糖核苷酸` : step === N ? "转录完成，mRNA 进入细胞质" : `翻译：核糖体读到第 ${Math.min(tl, codons.length)} 个密码子`;
  txt(stage, W - 10, 16, C.ink, "right", "700 13px " + FF);
}

export type BdHandle = { set: (s: { preset?: number; step?: number }) => void };

export function BiaodaSim({ ref }: { ref?: React.Ref<BdHandle> }) {
  const [pi, setPi] = React.useState(0);
  const [step, setStep] = React.useState(0);
  const [play, setPlay] = React.useState(false);
  const acc = React.useRef(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const dna = PRESETS[pi].dna;
  const { mrna, codons, aas } = express(dna);
  const N = dna.length;
  const maxStep = N + codons.length;
  useTicker(play, (dt) => {
    acc.current += dt;
    const need = step < N ? 0.28 : 1.1;
    if (acc.current >= need) {
      acc.current = 0;
      if (step >= maxStep) setPlay(false);
      else setStep(step + 1);
    }
  });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, dna, step), [dna, step]);
  React.useImperativeHandle(ref, () => ({
    set(s) {
      if (s.preset !== undefined) setPi(s.preset);
      setStep(s.step ?? 0);
      setPlay(false);
      bringIntoView(rootRef.current);
    },
  }));
  const tl = Math.max(0, step - N);
  const curCodon = step > N ? codons[Math.min(tl, codons.length) - 1] : null;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0">
        <div ref={wrapRef} className="relative h-[380px] overflow-hidden rounded-lg border bg-background">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`基因表达：DNA 编码链 ${dna}，mRNA ${mrna.slice(0, Math.min(step, N))}，已连接的氨基酸 ${aas.slice(0, Math.max(0, Math.min(tl, aas.length))).join("、") || "无"}`}
            className="absolute inset-0 size-full"
          />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">红框是 RNA 聚合酶，棕色椭圆是核糖体，绿色梯形是 tRNA（底部三个碱基是反密码子），黄色椭圆是氨基酸。</p>
        <CodonTable current={curCodon} />
      </div>
      <div className="grid content-start gap-4">
        <Seg
          label="选一段基因"
          value={pi}
          options={PRESETS.map((p, i) => ({ value: i, label: `基因 ${i + 1}` }))}
          onChange={(v) => (setPi(v), setStep(0), setPlay(false))}
        />
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => (step >= maxStep ? (setStep(0), setPlay(true)) : setPlay(!play))}>{play ? "暂停" : step >= maxStep ? "重放" : "播放"}</Button>
          <Button variant="outline" onClick={() => (setPlay(false), setStep(Math.min(maxStep, step + 1)))} disabled={step >= maxStep}>
            下一步
          </Button>
          <Button variant="outline" onClick={() => (setPlay(false), setStep(N))}>
            跳到转录完成
          </Button>
          <Button variant="ghost" onClick={() => (setPlay(false), setStep(0))}>
            从头开始
          </Button>
        </div>
        <Readout
          cells={[
            { label: "DNA 碱基对", value: String(N) },
            { label: "mRNA 碱基", value: String(Math.min(step, N)) },
            { label: "氨基酸", value: String(Math.min(tl, aas.length)), tone: "red" },
          ]}
          cols={3}
        />
        <p className="text-[13px] text-muted-foreground">
          最后一个密码子 {codons[codons.length - 1]} 是终止密码子，不决定氨基酸，所以 {N} 个碱基对只编码 {aas.length} 个氨基酸。
        </p>
      </div>
    </div>
  );
}

function CodonTable({ current }: { current: string | null }) {
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-[12px]">
        <caption className="mb-1 text-left text-[13px] text-muted-foreground">密码子表（第一个碱基 × 第二个碱基，格内按第三个碱基 U、C、A、G 排列）。正在翻译的密码子高亮。</caption>
        <thead>
          <tr>
            <th className="border px-1 py-1">第一</th>
            {[...B].map((b) => (
              <th key={b} className="border px-1 py-1">
                {b}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...B].map((a) => (
            <tr key={a}>
              <th className="border px-1 py-1">{a}</th>
              {[...B].map((b) => (
                <td key={b} className="border px-1 py-0.5 align-top">
                  {[...B].map((c) => {
                    const cd = a + b + c;
                    const on = cd === current;
                    return (
                      <div key={c} className={on ? "rounded bg-carmine px-1 font-semibold text-white" : "px-1"}>
                        {cd} {AA[cd]}
                        {cd === "AUG" ? "（起始）" : ""}
                      </div>
                    );
                  })}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
