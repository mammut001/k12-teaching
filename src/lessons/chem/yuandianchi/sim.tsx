"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, sig, tone, useTicker } from "../_kit";

export type Metal = "Zn" | "Fe" | "Cu" | "Ag" | "C";
export type Sol = "h2so4" | "cuso4" | "etoh";
const RANK: Record<Metal, number> = { Zn: 4, Fe: 3, Cu: 1, Ag: 0, C: -1 }; // H sits at 2
const ION: Record<string, [string, number, number]> = { Zn: ["Zn²⁺", 2, 65], Fe: ["Fe²⁺", 2, 56] };
const NAME: Record<Metal, string> = { Zn: "锌", Fe: "铁", Cu: "铜", Ag: "银", C: "石墨" };
const SOL: Record<Sol, string> = { h2so4: "稀硫酸", cuso4: "CuSO₄ 溶液", etoh: "酒精" };

/** Which electrode (if any) is the negative one, and the two half-reactions. */
export function cell(a: Metal, b: Metal, s: Sol) {
  if (s === "etoh") return { ok: false as const, why: "酒精是非电解质，溶液不导电，构不成闭合回路。" };
  if (a === b) return { ok: false as const, why: "两极材料相同，没有电势差，不能形成原电池。" };
  const oxid = s === "h2so4" ? 2 : 1; // the metal must rank above H (dilute acid) or above Cu (CuSO₄)
  const can = (m: Metal) => m in ION && RANK[m] > oxid;
  const neg = can(a) && (!can(b) || RANK[a] > RANK[b]) ? a : can(b) ? b : null;
  if (!neg) return { ok: false as const, why: `两种材料都不能与${SOL[s]}自发反应，没有电流。` };
  const pos = neg === a ? b : a;
  const [ion] = ION[neg];
  return {
    ok: true as const,
    neg,
    pos,
    negEq: `${neg} − 2e⁻ = ${ion}`,
    posEq: s === "h2so4" ? "2H⁺ + 2e⁻ = H₂↑" : "Cu²⁺ + 2e⁻ = Cu",
    total: s === "h2so4" ? `${neg} + 2H⁺ = ${ion} + H₂↑` : `${neg} + Cu²⁺ = ${ion} + Cu`,
  };
}

const ELCOL: Record<Metal, [string, string]> = { Zn: ["#9aa3ae", "#b8c0ca"], Fe: ["#6b6f76", "#9aa0a8"], Cu: ["#c0632b", "#e08a50"], Ag: ["#c9ccd2", "#dfe2e6"], C: ["#2b2e33", "#55595f"] };

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, a: Metal, b: Metal, s: Sol, ne: number, ph: number) {
  const { txt, seg, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const c = cell(a, b, s);
  const bw = Math.min(360, W * 0.7),
    bh = Math.min(200, H * 0.48),
    bx = W / 2 - bw / 2,
    by = H - 46 - bh,
    ly = by + 22;
  ctx.fillStyle = s === "cuso4" ? alpha("#3c8ce0", Math.max(0.08, 0.28 - ne * 8)) : alpha(C.blue, 0.08);
  ctx.fillRect(bx, ly, bw, by + bh - ly);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(bx, by + bh);
  ctx.lineTo(bx + bw, by + bh);
  ctx.lineTo(bx + bw, by);
  ctx.stroke();
  txt(SOL[s], bx + bw / 2, by + bh + 16, C.mute, "center");

  const ex = [bx + bw * 0.25, bx + bw * 0.75];
  const ms: Metal[] = [a, b];
  const ew = 26,
    eTop = by - 50,
    eBot = by + bh - 24;
  ms.forEach((m, i) => {
    let w = ew;
    if (c.ok && m === c.neg) w = Math.max(10, ew * (1 - ne * 6));
    ctx.fillStyle = tone(C, ...ELCOL[m]);
    ctx.fillRect(ex[i] - w / 2, eTop, w, eBot - eTop);
    if (c.ok && m === c.pos && s === "cuso4") {
      ctx.fillStyle = tone(C, "#c0632b", "#e08a50");
      const d = Math.min(8, ne * 900);
      ctx.fillRect(ex[i] - ew / 2 - d, ly, ew + 2 * d, eBot - ly);
    }
    txt(`${NAME[m]}（${m}）`, ex[i], eTop - 12, C.ink, "center", "600 13px " + FF);
    if (c.ok) {
      const neg = m === c.neg;
      txt(neg ? "负极" : "正极", ex[i], by + bh - 10, neg ? C.blue : C.red, "center", "700 13px " + FF);
    }
  });
  // wire + ammeter
  const wy = eTop - 34;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.8;
  seg(ex[0], eTop - 20, ex[0], wy);
  seg(ex[1], eTop - 20, ex[1], wy);
  seg(ex[0], wy, W / 2 - 22, wy);
  seg(W / 2 + 22, wy, ex[1], wy);
  ctx.beginPath();
  ctx.arc(W / 2, wy, 22, 0, 7);
  ctx.fillStyle = C.bg;
  ctx.fill();
  ctx.stroke();
  txt("A", W / 2, wy + 10, C.mute, "center", "600 11px " + FF);
  const defl = c.ok ? (c.neg === a ? -0.7 : 0.7) : 0;
  ctx.strokeStyle = C.red;
  seg(W / 2, wy + 6, W / 2 + Math.sin(defl) * 17, wy + 6 - Math.cos(defl) * 17);
  if (c.ok) {
    // electrons along the wire, negative → positive
    const from = ex[ms.indexOf(c.neg)],
      to = ex[ms.indexOf(c.pos)];
    for (let k = 0; k < 6; k++) {
      const t = (ph + k / 6) % 1;
      const x = from + (to - from) * t;
      ctx.beginPath();
      ctx.arc(x, wy, 3.6, 0, 7);
      ctx.fillStyle = C.blue;
      ctx.fill();
    }
    arrow(from + (to - from) * 0.3, wy - 14, from + (to - from) * 0.42, wy - 14, C.blue, 1.6);
    txt("e⁻", from + (to - from) * 0.36, wy - 26, C.blue, "center", "600 12px " + FF);
    // ions in solution: cations → positive, anions → negative
    const pi = ms.indexOf(c.pos);
    const posX = ex[pi],
      negX = ex[1 - pi];
    const midY = (ly + eBot) / 2;
    arrow(negX + (posX - negX) * 0.35, midY - 14, negX + (posX - negX) * 0.62, midY - 14, C.red, 1.6);
    txt("阳离子", negX + (posX - negX) * 0.5, midY - 28, C.red, "center", "12px " + FF);
    arrow(negX + (posX - negX) * 0.62, midY + 16, negX + (posX - negX) * 0.35, midY + 16, C.blue, 1.6);
    txt("阴离子 SO₄²⁻", negX + (posX - negX) * 0.5, midY + 30, C.blue, "center", "12px " + FF);
    if (s === "h2so4")
      for (let k = 0; k < 7; k++) {
        const t = (ph * 1.3 + k / 7) % 1;
        ctx.beginPath();
        ctx.arc(posX + (k % 2 ? 1 : -1) * (ew / 2 + 5), eBot - t * (eBot - ly), 3 + (k % 3), 0, 7);
        ctx.strokeStyle = alpha(C.ink, 0.6);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
  }
}

export type YdcHandle = { set: (a: Metal, b: Metal, s: Sol) => void };

export function YdcSim({ ref }: { ref?: React.Ref<YdcHandle> }) {
  const [a, setA] = React.useState<Metal>("Zn");
  const [b, setB] = React.useState<Metal>("Cu");
  const [s, setS] = React.useState<Sol>("h2so4");
  const [ne, setNe] = React.useState(0); // mol of electrons passed
  const [ph, setPh] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const c = cell(a, b, s);
  useTicker(true, (dt) => {
    setPh((p) => (p + dt * 0.45) % 1);
    if (c.ok && ne < 0.06) setNe((n) => n + dt * 0.002);
  });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, a, b, s, ne, ph), [a, b, s, ne, ph]);
  React.useImperativeHandle(ref, () => ({
    set(x, y, z) {
      setA(x);
      setB(y);
      setS(z);
      setNe(0);
      bringIntoView(rootRef.current);
    },
  }));
  const pick = (f: () => void) => {
    f();
    setNe(0);
  };
  const opts = (["Zn", "Fe", "Cu", "Ag", "C"] as Metal[]).map((m) => ({ value: m, label: m === "C" ? "石墨" : m }));
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(360px,36vw,420px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="原电池：两块电极插入电解质溶液，用导线连接电流表" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">蓝点是导线中的电子，从负极流向正极。溶液里阳离子移向正极，阴离子移向负极。模拟速度放慢，电子按每秒 0.002 mol 累计。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg label="左边电极" value={a} onChange={(x) => pick(() => setA(x))} options={opts} />
        <Seg label="右边电极" value={b} onChange={(x) => pick(() => setB(x))} options={opts} />
        <Seg
          label="电解质溶液"
          value={s}
          onChange={(x) => pick(() => setS(x))}
          options={[
            { value: "h2so4", label: "稀硫酸" },
            { value: "cuso4", label: "CuSO₄" },
            { value: "etoh", label: "酒精" },
          ]}
        />
        <Button variant="outline" size="lg" onClick={() => setNe(0)}>
          重新开始计时
        </Button>
        {c.ok ? (
          <>
            <Readout
              cols={2}
              cells={[
                { label: "转移电子", value: `${sig(ne, 3)} mol`, tone: "blue" },
                { label: `负极 ${c.neg} 减少`, value: `${sig((ne / 2) * ION[c.neg][2], 3)} g` },
                s === "h2so4"
                  ? { label: "正极放出 H₂（标况）", value: `${sig((ne / 2) * 22.4, 3)} L`, tone: "red" }
                  : { label: "正极析出 Cu", value: `${sig((ne / 2) * 64, 3)} g`, tone: "red" },
                { label: "电流表", value: "指针偏转" },
              ]}
            />
            <div className="rounded-lg bg-panel p-3 text-[15px]">
              <p>
                <b className="text-prussian">负极</b>（{NAME[c.neg]}，氧化反应）：{c.negEq}
              </p>
              <p className="mt-1">
                <b className="text-carmine">正极</b>（{NAME[c.pos]}，还原反应）：{c.posEq}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">总反应：{c.total}</p>
            </div>
          </>
        ) : (
          <p className="rounded-lg bg-panel p-3 text-[15px]">
            <b>电流表不偏转。</b>
            {c.why}
          </p>
        )}
      </div>
    </div>
  );
}
