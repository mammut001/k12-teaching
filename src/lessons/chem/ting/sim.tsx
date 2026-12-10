"use client";

import * as React from "react";

import { bringIntoView, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { useTicker } from "../_kit";

export type Hc = "ch4" | "c2h4" | "c2h2" | "c6h6" | "tol";
export type Rg = "brw" | "brccl4" | "kmno4" | "cl2" | "br2fe" | "h2";
const HC: Record<Hc, string> = { ch4: "甲烷", c2h4: "乙烯", c2h2: "乙炔", c6h6: "苯", tol: "甲苯" };
const RG: Record<Rg, [string, [number, number, number]]> = {
  brw: ["溴水", [230, 150, 40]],
  brccl4: ["溴的 CCl₄ 溶液", [170, 60, 30]],
  kmno4: ["酸性 KMnO₄ 溶液", [130, 30, 140]],
  cl2: ["Cl₂（光照）", [190, 210, 90]],
  br2fe: ["液溴（FeBr₃ 催化）", [150, 50, 25]],
  h2: ["H₂（催化剂，加热）", [235, 235, 235]],
};
type Out = { react: boolean; kind: string; see: string; eq: string; extract?: boolean };
/** What happens for each hydrocarbon × reagent pair. */
export function outcome(h: Hc, r: Rg): Out {
  const none = (see: string): Out => ({ react: false, kind: "不反应", see, eq: "—" });
  if (r === "h2")
    return h === "ch4"
      ? none("烷烃已经饱和，不能再加氢。")
      : { react: true, kind: "加成反应", see: "无明显现象，生成饱和产物。", eq: { c2h4: "CH₂=CH₂ + H₂ → CH₃CH₃", c2h2: "CH≡CH + 2H₂ → CH₃CH₃（足量 H₂）", c6h6: "C₆H₆ + 3H₂ → C₆H₁₂（环己烷）", tol: "C₆H₅CH₃ + 3H₂ → C₆H₁₁CH₃" }[h] };
  if (r === "cl2")
    return h === "ch4"
      ? { react: true, kind: "取代反应", see: "黄绿色变浅，试管壁出现油状液滴。", eq: "CH₄ + Cl₂ →(光) CH₃Cl + HCl（还会继续取代）" }
      : h === "tol"
        ? { react: true, kind: "取代反应（侧链）", see: "黄绿色变浅。光照下取代甲基上的氢。", eq: "C₆H₅CH₃ + Cl₂ →(光) C₆H₅CH₂Cl + HCl" }
        : h === "c6h6"
          ? none("苯与氯气在光照下一般不发生取代。")
          : { react: true, kind: "加成反应", see: "黄绿色褪去。", eq: h === "c2h4" ? "CH₂=CH₂ + Cl₂ → CH₂ClCH₂Cl" : "CH≡CH + 2Cl₂ → CHCl₂CHCl₂" };
  if (r === "br2fe")
    return h === "c6h6" || h === "tol"
      ? { react: true, kind: "取代反应", see: "红棕色变浅，生成 HBr（遇水蒸气产生白雾）。", eq: h === "c6h6" ? "C₆H₆ + Br₂ →(FeBr₃) C₆H₅Br + HBr" : "甲苯苯环上的氢被取代，主要得邻、对位产物" }
      : h === "ch4"
        ? none("甲烷不与液溴在 FeBr₃ 催化下反应（需要光照）。")
        : { react: true, kind: "加成反应", see: "红棕色褪去。", eq: h === "c2h4" ? "CH₂=CH₂ + Br₂ → CH₂BrCH₂Br" : "CH≡CH + 2Br₂ → CHBr₂CHBr₂" };
  if (r === "kmno4")
    return h === "c2h4" || h === "c2h2"
      ? { react: true, kind: "氧化反应", see: "紫红色褪去。", eq: h === "c2h4" ? "乙烯被氧化，最终生成 CO₂" : "乙炔被氧化，最终生成 CO₂" }
      : h === "tol"
        ? { react: true, kind: "氧化反应（侧链）", see: "紫红色褪去：苯环使甲基变活泼。", eq: "C₆H₅CH₃ → C₆H₅COOH（苯甲酸）" }
        : none(h === "c6h6" ? "苯环很稳定，不能使酸性 KMnO₄ 褪色。" : "烷烃不能使酸性 KMnO₄ 褪色。");
  // bromine water / bromine in CCl4
  if (h === "c2h4" || h === "c2h2")
    return { react: true, kind: "加成反应", see: r === "brw" ? "溴水褪色。" : "红棕色褪去。", eq: h === "c2h4" ? "CH₂=CH₂ + Br₂ → CH₂BrCH₂Br" : "CH≡CH + 2Br₂ → CHBr₂CHBr₂" };
  if ((h === "c6h6" || h === "tol") && r === "brw")
    return { react: false, kind: "萃取（物理变化）", see: "液体分层：上层（苯层）橙红色，下层水层几乎无色。不是反应。", eq: "—", extract: true };
  return none(r === "brccl4" ? "溶液颜色不变。" : "溴水颜色不变。");
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, h: Hc, r: Rg, k: number) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const o = outcome(h, r);
  const tw = 70,
    tx = W / 2 - tw / 2,
    top = 30,
    bot = H - 50,
    ly = top + (bot - top) * 0.35;
  const [c0, c1, c2] = RG[r][1];
  const a0 = r === "h2" ? 0.05 : 0.55;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(tx, top);
  ctx.lineTo(tx, bot - tw / 2);
  ctx.arc(tx + tw / 2, bot - tw / 2, tw / 2, Math.PI, 0, true);
  ctx.lineTo(tx + tw, top);
  ctx.clip();
  if (o.extract) {
    const mid = ly + (bot - ly) * 0.35;
    ctx.fillStyle = `rgba(${c0},${c1},${c2},${0.15 + 0.5 * k})`;
    ctx.fillRect(tx, ly, tw, mid - ly);
    ctx.fillStyle = `rgba(${c0},${c1},${c2},${0.45 * (1 - k) + 0.04})`;
    ctx.fillRect(tx, mid, tw, bot - mid);
    ctx.strokeStyle = C.mute;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(tx, mid);
    ctx.lineTo(tx + tw, mid);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    const a = o.react ? a0 * (1 - k) + 0.03 : a0;
    ctx.fillStyle = `rgba(${c0},${c1},${c2},${a})`;
    ctx.fillRect(tx, ly, tw, bot - ly);
    if (o.react && r === "cl2" && k > 0.5)
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = "rgba(200,190,120,0.7)";
        ctx.beginPath();
        ctx.ellipse(tx + 6 + (i % 2) * 2, top + 30 + i * 18, 3, 5, 0, 0, 7);
        ctx.fill();
      }
  }
  ctx.restore();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tx, top);
  ctx.lineTo(tx, bot - tw / 2);
  ctx.arc(tx + tw / 2, bot - tw / 2, tw / 2, Math.PI, 0, true);
  ctx.lineTo(tx + tw, top);
  ctx.stroke();
  txt(`${HC[h]} + ${RG[r][0]}`, W / 2, bot + 24, C.ink, "center", "600 14px " + FF);
  if (k >= 1) txt(o.kind, W / 2, 14, o.react ? C.red : C.mute, "center", "700 14px " + FF);
}

export type TingHandle = { run: (h: Hc, r: Rg) => void };

export function TingSim({ ref }: { ref?: React.Ref<TingHandle> }) {
  const [h, setH] = React.useState<Hc>("c2h4");
  const [r, setR] = React.useState<Rg>("brw");
  const [k, setK] = React.useState(0);
  const [run, setRun] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  useTicker(run, (dt) => {
    const n = Math.min(1, k + dt / 1.8);
    setK(n);
    if (n >= 1) setRun(false);
  });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, h, r, k), [h, r, k]);
  React.useImperativeHandle(ref, () => ({
    run(a, b) {
      setH(a);
      setR(b);
      setK(0);
      setRun(true);
      bringIntoView(rootRef.current);
    },
  }));
  const o = outcome(h, r);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(320px,32vw,380px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="试管中烃与试剂混合后的颜色变化" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">颜色是示意：溴水橙黄、溴的 CCl₄ 溶液红棕、酸性 KMnO₄ 紫红、Cl₂ 黄绿。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg label="烃" value={h} onChange={(x) => (setH(x), setK(0), setRun(false))} options={(Object.keys(HC) as Hc[]).map((x) => ({ value: x, label: HC[x] }))} />
        <Seg label="试剂" value={r} onChange={(x) => (setR(x), setK(0), setRun(false))} options={(Object.keys(RG) as Rg[]).map((x) => ({ value: x, label: RG[x][0] }))} />
        <Button variant="fire" size="lg" onClick={() => (setK(0), setRun(true))}>
          混合并振荡
        </Button>
        <div className="rounded-lg bg-panel p-3 text-[15px]">
          {k >= 1 ? (
            <>
              <p className={o.react ? "font-semibold text-carmine" : "font-semibold"}>{o.kind}</p>
              <p className="mt-1">{o.see}</p>
              {o.eq !== "—" && <p className="mt-1 text-sm">{o.eq}</p>}
            </>
          ) : (
            <p className="text-muted-foreground">选好烃和试剂，按“混合并振荡”。</p>
          )}
        </div>
      </div>
    </div>
  );
}
