"use client";

import * as React from "react";

import { bringIntoView, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, tone } from "../_kit";

export type Plan = "bam" | "double" | "hind" | "eco";
export const PLAN_NAME: Record<Plan, string> = { bam: "只用 BamHⅠ", double: "EcoRⅠ + BamHⅠ", hind: "只用 HindⅢ", eco: "只用 EcoRⅠ" };
export const ENZ = {
  EcoRI: { seq: "G↓AATTC", end: "AATT" },
  BamHI: { seq: "G↓GATCC", end: "GATC" },
  HindIII: { seq: "A↓AGCTT", end: "AGCT" },
};
/** Result of each cloning plan. */
export const RESULT: Record<Plan, { ok: boolean; text: string; amp: [boolean, boolean, boolean]; tet: [boolean, boolean, boolean]; selfLig: boolean; dir: boolean }> = {
  bam: {
    ok: true,
    text: "目的基因两侧都有 BamHⅠ 切点，可以切下并插入质粒四环素抗性基因中的 BamHⅠ 切点。但质粒两端黏性末端相同，可能自身环化；目的基因也可能反向插入。",
    amp: [true, true, false],
    tet: [false, true, false],
    selfLig: true,
    dir: false,
  },
  double: {
    ok: true,
    text: "两种酶切出的两端黏性末端不同：质粒不能自身环化，目的基因也只能按一个方向插入（定向连接）。四环素抗性基因被破坏。",
    amp: [true, false, false],
    tet: [false, false, false],
    selfLig: false,
    dir: true,
  },
  hind: {
    ok: false,
    text: "HindⅢ 的识别序列在目的基因内部，会把目的基因切断；而且会切断质粒的氨苄青霉素抗性基因。不能用。",
    amp: [false, false, false],
    tet: [false, false, false],
    selfLig: false,
    dir: false,
  },
  eco: {
    ok: false,
    text: "目的基因只有左侧一个 EcoRⅠ 切点，切不出两端都带黏性末端的完整目的基因片段。",
    amp: [false, true, false],
    tet: [false, true, false],
    selfLig: true,
    dir: false,
  },
};

const ANG = { eco: -Math.PI / 2 + 0.35, bam: -Math.PI / 2 + 1.05, hind: Math.PI / 2 + 0.7 }; // positions on the plasmid ring

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, plan: Plan) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const wide = W >= 680;
  const amp = tone(C, "#2e7d32", "#7cc47a"),
    tet = tone(C, "#1f6fb8", "#6fb2f0"),
    gene = C.red,
    cutC = tone(C, "#d35400", "#f0a050");
  const usesEco = plan === "double" || plan === "eco",
    usesBam = plan === "bam" || plan === "double",
    usesHind = plan === "hind";
  // ---- plasmid ----
  const pcx = wide ? W * 0.25 : W * 0.5,
    pcy = wide ? H * 0.45 : 170,
    pr = wide ? Math.min(W * 0.16, H * 0.3) : Math.min(W * 0.28, 100);
  txt("质粒（载体）", wide ? 12 : pcx, wide ? 16 : pcy - pr - 46, C.ink, wide ? "left" : "center", "700 13px " + FF);
  ctx.lineWidth = 10;
  ctx.strokeStyle = alpha(C.mute, 0.4);
  ctx.beginPath();
  ctx.arc(pcx, pcy, pr, 0, 7);
  ctx.stroke();
  const arc = (a0: number, a1: number, col: string, label: string) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(pcx, pcy, pr, a0, a1);
    ctx.stroke();
    const am = (a0 + a1) / 2;
    txt(label, pcx + Math.cos(am) * (pr - 40), pcy + Math.sin(am) * (pr - 30), col, "center", "600 11px " + FF);
  };
  arc(-Math.PI / 2 + 0.5, -Math.PI / 2 + 1.9, tet, "四环素抗性基因");
  arc(Math.PI / 2 + 0.2, Math.PI / 2 + 1.3, amp, "氨苄青霉素抗性基因");
  txt("复制原点", pcx + Math.cos(0.6) * (pr - 30), pcy + Math.sin(0.6) * (pr - 30), C.mute, "center", "11px " + FF);
  const site = (a: number, name: string, active: boolean) => {
    const x = pcx + Math.cos(a) * pr,
      y = pcy + Math.sin(a) * pr;
    ctx.strokeStyle = active ? cutC : C.ink;
    ctx.lineWidth = active ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(pcx + Math.cos(a) * (pr - 10), pcy + Math.sin(a) * (pr - 10));
    ctx.lineTo(pcx + Math.cos(a) * (pr + 10), pcy + Math.sin(a) * (pr + 10));
    ctx.stroke();
    txt(name + (active ? " ✂" : ""), x + Math.cos(a) * 34, y + Math.sin(a) * 20, active ? cutC : C.mute, Math.cos(a) > 0.3 ? "left" : Math.cos(a) < -0.3 ? "right" : "center", `${active ? 700 : 400} 11px ` + FF);
  };
  site(ANG.eco, "EcoRⅠ", usesEco);
  site(ANG.bam, "BamHⅠ", usesBam);
  site(ANG.hind, "HindⅢ", usesHind);

  // ---- DNA with the target gene ----
  const dx0 = wide ? W * 0.52 : 16,
    dx1 = W - 16;
  const dy = wide ? H * 0.2 : 360;
  txt("含目的基因的 DNA", dx0, dy - 28, C.ink, "left", "700 13px " + FF);
  ctx.lineWidth = 8;
  ctx.strokeStyle = alpha(C.mute, 0.5);
  ctx.beginPath();
  ctx.moveTo(dx0, dy);
  ctx.lineTo(dx1, dy);
  ctx.stroke();
  const X = (f: number) => dx0 + f * (dx1 - dx0);
  ctx.strokeStyle = gene;
  ctx.beginPath();
  ctx.moveTo(X(0.32), dy);
  ctx.lineTo(X(0.8), dy);
  ctx.stroke();
  txt("目的基因", X(0.56), dy + 18, gene, "center", "600 12px " + FF);
  const dsite = (f: number, name: string, active: boolean, up = true) => {
    ctx.strokeStyle = active ? cutC : C.ink;
    ctx.lineWidth = active ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(X(f), dy - 10);
    ctx.lineTo(X(f), dy + 10);
    ctx.stroke();
    txt(name + (active ? " ✂" : ""), X(f), up ? dy - 16 : dy + 34, active ? cutC : C.mute, "center", `${active ? 700 : 400} 11px ` + FF);
  };
  dsite(0.14, "BamHⅠ", usesBam);
  dsite(0.3, "EcoRⅠ", usesEco, false);
  dsite(0.56, "HindⅢ", usesHind);
  dsite(0.84, "BamHⅠ", usesBam);

  // ---- result ----
  const r = RESULT[plan];
  const ry = wide ? H * 0.5 : 430;
  const rx = wide ? W * 0.52 : 16;
  const rcx = wide ? rx + 90 : W / 2,
    rcy = wide ? ry + 100 : ry + 86;
  const rr = 62;
  txt(r.ok ? "重组质粒" : "无法得到正确的重组质粒", wide ? rx : W / 2, ry, r.ok ? C.ink : C.red, wide ? "left" : "center", "700 13px " + FF);
  if (r.ok) {
    ctx.lineWidth = 8;
    ctx.strokeStyle = alpha(C.mute, 0.4);
    ctx.beginPath();
    ctx.arc(rcx, rcy, rr, 0, 7);
    ctx.stroke();
    ctx.strokeStyle = tet;
    ctx.beginPath();
    ctx.arc(rcx, rcy, rr, -Math.PI / 2 + 0.5, -Math.PI / 2 + 0.85);
    ctx.stroke();
    ctx.strokeStyle = gene;
    ctx.beginPath();
    ctx.arc(rcx, rcy, rr, -Math.PI / 2 + 0.9, -Math.PI / 2 + 1.7);
    ctx.stroke();
    ctx.strokeStyle = alpha(tet, 0.5);
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(rcx, rcy, rr, -Math.PI / 2 + 1.75, -Math.PI / 2 + 2.0);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = amp;
    ctx.beginPath();
    ctx.arc(rcx, rcy, rr, Math.PI / 2 + 0.2, Math.PI / 2 + 1.3);
    ctx.stroke();
    const lines: [string, string, string][] = [
      ["目的基因已插入", gene, "600 11px "],
      ["四环素抗性基因被破坏", tet, "11px "],
      ["氨苄青霉素抗性基因完好", amp, "11px "],
    ];
    if (!r.dir) lines.push(["（目的基因可能反向插入）", C.mute, "11px "]);
    lines.forEach(([t, col, f], i) => {
      if (wide) txt(t, rcx + rr + 12, rcy - rr * 0.55 + i * 22, col, "left", f + FF);
      else txt(t, W / 2, rcy + rr + 18 + i * 17, col, "center", f + FF);
    });
  } else {
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rcx - 30, rcy - 30);
    ctx.lineTo(rcx + 30, rcy + 30);
    ctx.moveTo(rcx + 30, rcy - 30);
    ctx.lineTo(rcx - 30, rcy + 30);
    ctx.stroke();
  }
}

export type JyHandle = { set: (p: Plan) => void };

export function JiyinSim({ ref }: { ref?: React.Ref<JyHandle> }) {
  const [plan, setPlan] = React.useState<Plan>("bam");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, plan), [plan]);
  React.useImperativeHandle(ref, () => ({
    set(p) {
      setPlan(p);
      bringIntoView(rootRef.current);
    },
  }));
  const r = RESULT[plan];
  const row = (nm: string, k: 0 | 1 | 2) => (
    <tr key={nm}>
      <th className="border px-2 py-1 text-left font-normal">{nm}</th>
      <td className={`border px-2 py-1 text-center ${r.amp[k] ? "text-green-700 dark:text-green-400" : "text-muted-foreground"}`}>{r.amp[k] ? "能生长" : "不能"}</td>
      <td className={`border px-2 py-1 text-center ${r.tet[k] ? "text-green-700 dark:text-green-400" : "text-muted-foreground"}`}>{r.tet[k] ? "能生长" : "不能"}</td>
    </tr>
  );
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0">
        <div ref={wrapRef} className="relative h-[680px] overflow-hidden rounded-lg border bg-background lg:h-[440px]">
          <canvas ref={canvasRef} role="img" aria-label={`${PLAN_NAME[plan]}：${r.ok ? "能构建重组质粒" : "不能构建"}`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          识别序列：EcoRⅠ {ENZ.EcoRI.seq}，BamHⅠ {ENZ.BamHI.seq}，HindⅢ {ENZ.HindIII.seq}（↓ 为切口，切后形成黏性末端）。
        </p>
      </div>
      <div className="grid content-start gap-4">
        <Seg label="选择限制酶" value={plan} options={(Object.keys(PLAN_NAME) as Plan[]).map((p) => ({ value: p, label: PLAN_NAME[p] }))} onChange={setPlan} />
        <p className="rounded-md bg-panel px-3 py-2 text-[14px]" aria-live="polite">
          {r.text}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[13px]">
            <caption className="mb-1 text-left text-[13px] text-muted-foreground">导入大肠杆菌后，在两种培养基上能否生长</caption>
            <thead>
              <tr>
                <th className="border px-2 py-1 text-left font-normal">受体菌含有</th>
                <th className="border px-2 py-1 font-normal">含氨苄青霉素</th>
                <th className="border px-2 py-1 font-normal">含四环素</th>
              </tr>
            </thead>
            <tbody>
              {r.ok ? row("重组质粒", 0) : null}
              {r.selfLig ? row("自身环化的空质粒", 1) : null}
              {row("没有导入质粒", 2)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
