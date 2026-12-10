"use client";

import * as React from "react";

import { Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, tone } from "../_kit";

export const P = 4000, // vector (bp)
  I = 1200, // insert
  B_VEC = 400, // BamHI in the vector, measured from the EcoRI junction at the right end of the insert
  B_INS = 300; // BamHI in the insert, measured from its left end (forward orientation)
export type Clone = "empty" | "fwd" | "rev";
export const CLONE_NAME: Record<Clone, string> = { empty: "空载体（自身环化）", fwd: "正向插入", rev: "反向插入" };
export type Enz = "E" | "B" | "EB";
export const ENZ_NAME: Record<Enz, string> = { E: "EcoRⅠ", B: "BamHⅠ", EB: "EcoRⅠ + BamHⅠ" };

/** Fragment sizes after cutting a circular plasmid. */
export function bands(c: Clone, e: Enz): number[] {
  const total = c === "empty" ? P : P + I;
  const sites: number[] = [];
  if (c === "empty") {
    if (e !== "B") sites.push(0);
    if (e !== "E") sites.push(B_VEC);
  } else {
    if (e !== "B") sites.push(0, I);
    if (e !== "E") sites.push(c === "fwd" ? B_INS : I - B_INS, I + B_VEC);
  }
  sites.sort((a, b) => a - b);
  if (sites.length === 1) return [total];
  return sites.map((s, i) => (i < sites.length - 1 ? sites[i + 1] - s : total - s + sites[0])).sort((a, b) => b - a);
}
const LADDER = [6000, 5000, 4000, 3000, 2000, 1500, 1000, 500, 250];

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, e: Enz, mystery: Clone | null) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const lanes: { name: string; b: number[] }[] = [
    { name: "标准", b: LADDER },
    { name: "空载体", b: bands("empty", e) },
    { name: "正接", b: bands("fwd", e) },
    { name: "反接", b: bands("rev", e) },
  ];
  if (mystery) lanes.push({ name: "待测菌落", b: bands(mystery, e) });
  const gx = 56,
    gy = 40,
    gw = W - gx - 16,
    gh = H - gy - 30;
  ctx.fillStyle = tone(C, "#1f2733", "#141a22");
  ctx.fillRect(gx, gy, gw, gh);
  const lw = gw / lanes.length;
  const Y = (bp: number) => gy + 18 + ((Math.log10(8000) - Math.log10(bp)) / (Math.log10(8000) - Math.log10(200))) * (gh - 30);
  txt(`用 ${ENZ_NAME[e]} 酶切后电泳`, gx, 16, C.ink, "left", "700 13px " + FF);
  txt("加样孔", gx + gw, 16, C.mute, "right", "11px " + FF);
  LADDER.forEach((bp) => txt(String(bp), gx - 6, Y(bp), C.mute, "right", "10px " + FF));
  lanes.forEach((ln, i) => {
    const x0 = gx + i * lw + lw * 0.18,
      w = lw * 0.64;
    ctx.fillStyle = alpha("#ffffff", 0.18);
    ctx.fillRect(x0, gy + 4, w, 6);
    txt(ln.name, x0 + w / 2, gy + gh + 14, i === 4 ? C.red : C.ink, "center", "600 11px " + FF);
    ln.b.forEach((bp) => {
      const y = Y(bp);
      const g = ctx.createLinearGradient(0, y - 3, 0, y + 3);
      g.addColorStop(0, "rgba(255,170,60,0)");
      g.addColorStop(0.5, i === 0 ? "rgba(200,200,255,0.75)" : "rgba(255,170,60,0.95)");
      g.addColorStop(1, "rgba(255,170,60,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x0, y - 3, w, 6);
      if (i > 0) {
        ctx.font = "10px " + FF;
        ctx.fillStyle = "#e8e8e8";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(String(bp), x0 + w + 2, y);
      }
    });
  });
}

const pick = (): Clone => (["empty", "fwd", "rev"] as Clone[])[Math.floor(Math.random() * 3)];

export function GkJishuSim() {
  const [e, setE] = React.useState<Enz>("B");
  const [mys, setMys] = React.useState<Clone | null>(null);
  const [guess, setGuess] = React.useState<Clone | null>(null);
  const [score, setScore] = React.useState({ right: 0, all: 0 });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, e, mys), [e, mys]);
  const answer = (g: Clone) => {
    if (!mys || guess) return;
    setGuess(g);
    setScore({ right: score.right + (g === mys ? 1 : 0), all: score.all + 1 });
  };
  const ambiguous = mys && guess === null && e !== "B" && mys !== "empty";
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[420px] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`${ENZ_NAME[e]} 酶切：空载体 ${bands("empty", e).join("、")}；正接 ${bands("fwd", e).join("、")}；反接 ${bands("rev", e).join("、")} bp`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          载体 {P} bp，目的基因 {I} bp，都用 EcoRⅠ 切割后连接（单酶切）。载体上 EcoRⅠ 切点右侧 {B_VEC} bp 处、目的基因左端起 {B_INS} bp 处各有一个 BamHⅠ 切点。片段越小，跑得越远。
        </p>
      </div>
      <div className="grid content-start gap-4">
        <Seg label="鉴定用的酶" value={e} options={(Object.keys(ENZ_NAME) as Enz[]).map((k) => ({ value: k, label: ENZ_NAME[k] }))} onChange={setE} />
        <div className="grid gap-2 rounded-lg border p-3">
          <div className="text-[14px] font-semibold">练一练：判断待测菌落</div>
          <Button onClick={() => (setMys(pick()), setGuess(null))}>{mys ? "换一个菌落" : "挑一个菌落"}</Button>
          {mys ? (
            <>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(CLONE_NAME) as Clone[]).map((k) => (
                  <Button key={k} size="sm" variant={guess === k ? "default" : "outline"} disabled={guess !== null} onClick={() => answer(k)}>
                    {CLONE_NAME[k]}
                  </Button>
                ))}
              </div>
              {guess ? (
                <p className={`text-[14px] ${guess === mys ? "text-green-700 dark:text-green-400" : "text-carmine"}`} aria-live="polite">
                  {guess === mys ? "判断正确。" : `不对，它是${CLONE_NAME[mys]}。`}
                  {e !== "B" ? " 注意：只用 EcoRⅠ 或双酶切时，正接和反接的条带完全相同，要用 BamHⅠ 单独酶切才能区分方向。" : ""}
                </p>
              ) : ambiguous ? (
                <p className="text-[13px] text-muted-foreground">提示：现在选的酶能区分正接和反接吗？对比上面三条泳道看看。</p>
              ) : null}
              <p className="text-[13px] text-muted-foreground">
                已判断 {score.all} 个，正确 {score.right} 个
              </p>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
