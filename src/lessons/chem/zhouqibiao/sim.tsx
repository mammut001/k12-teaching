"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { cn } from "@/lib/utils";

import { alpha } from "../_kit";

// [symbol, 中文名, 相对原子质量, 族列(1–18), 原子半径/pm (金属为金属半径、非金属为共价半径), 电负性]
type Raw = [string, string, number, number, number | null, number | null];
const RAW: Raw[] = [
  ["H", "氢", 1.008, 1, 37, 2.2], ["He", "氦", 4.003, 18, null, null],
  ["Li", "锂", 6.94, 1, 152, 0.98], ["Be", "铍", 9.012, 2, 111, 1.57], ["B", "硼", 10.81, 13, 88, 2.04], ["C", "碳", 12.01, 14, 77, 2.55],
  ["N", "氮", 14.01, 15, 70, 3.04], ["O", "氧", 16.0, 16, 66, 3.44], ["F", "氟", 19.0, 17, 64, 3.98], ["Ne", "氖", 20.18, 18, null, null],
  ["Na", "钠", 22.99, 1, 186, 0.93], ["Mg", "镁", 24.31, 2, 160, 1.31], ["Al", "铝", 26.98, 13, 143, 1.61], ["Si", "硅", 28.09, 14, 117, 1.9],
  ["P", "磷", 30.97, 15, 110, 2.19], ["S", "硫", 32.06, 16, 104, 2.58], ["Cl", "氯", 35.45, 17, 99, 3.16], ["Ar", "氩", 39.95, 18, null, null],
  ["K", "钾", 39.1, 1, 227, 0.82], ["Ca", "钙", 40.08, 2, 197, 1.0], ["Sc", "钪", 44.96, 3, 161, 1.36], ["Ti", "钛", 47.87, 4, 145, 1.54],
  ["V", "钒", 50.94, 5, 132, 1.63], ["Cr", "铬", 52.0, 6, 125, 1.66], ["Mn", "锰", 54.94, 7, 124, 1.55], ["Fe", "铁", 55.85, 8, 124, 1.83],
  ["Co", "钴", 58.93, 9, 125, 1.88], ["Ni", "镍", 58.69, 10, 125, 1.91], ["Cu", "铜", 63.55, 11, 128, 1.9], ["Zn", "锌", 65.38, 12, 133, 1.65],
  ["Ga", "镓", 69.72, 13, 122, 1.81], ["Ge", "锗", 72.63, 14, 122, 2.01], ["As", "砷", 74.92, 15, 121, 2.18], ["Se", "硒", 78.97, 16, 117, 2.55],
  ["Br", "溴", 79.9, 17, 114, 2.96], ["Kr", "氪", 83.8, 18, null, null],
];
const NONMETAL = new Set(["H", "B", "C", "N", "O", "F", "Si", "P", "S", "Cl", "As", "Se", "Br"]);
const GROUP_NAME = ["", "ⅠA", "ⅡA", "ⅢB", "ⅣB", "ⅤB", "ⅥB", "ⅦB", "Ⅷ", "Ⅷ", "Ⅷ", "ⅠB", "ⅡB", "ⅢA", "ⅣA", "ⅤA", "ⅥA", "ⅦA", "0"];

export type El = { z: number; sym: string; name: string; mass: number; col: number; period: number; r: number | null; en: number | null };
export const ELS: El[] = RAW.map(([sym, name, mass, col, r, en], i) => {
  const z = i + 1;
  return { z, sym, name, mass, col, period: z <= 2 ? 1 : z <= 10 ? 2 : z <= 18 ? 3 : 4, r, en };
});

/** Electrons per shell (K, L, M, N), with the Cr and Cu exceptions. */
export function shells(z: number): number[] {
  if (z <= 2) return [z];
  if (z <= 10) return [2, z - 2];
  if (z <= 18) return [2, 8, z - 10];
  if (z <= 20) return [2, 8, 8, z - 18];
  if (z <= 30) {
    if (z === 24) return [2, 8, 13, 1];
    if (z === 29) return [2, 8, 18, 1];
    return [2, 8, z - 12, 2];
  }
  return [2, 8, 18, z - 28];
}

const isMain = (e: El) => e.col <= 2 || e.col >= 13;
export function valence(e: El) {
  if (!isMain(e) || e.col === 18) return null;
  const n = e.col <= 2 ? e.col : e.col - 10;
  const hi = e.sym === "O" || e.sym === "F" ? null : n;
  const lo = n >= 4 && e.sym !== "H" ? n - 8 : e.sym === "H" ? -1 : null;
  return { hi, lo };
}

type Mode = "kind" | "r" | "en";

function drawAtom(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, e: El) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const sh = shells(e.z);
  const cx = W / 2,
    cy = H / 2,
    r0 = 22,
    step = Math.min((Math.min(W, H) / 2 - r0 - 10) / 4, 26);
  ctx.fillStyle = alpha(C.red, 0.15);
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r0, 0, 7);
  ctx.fill();
  ctx.stroke();
  txt(`+${e.z}`, cx, cy, C.red, "center", "700 14px " + FF);
  sh.forEach((n, i) => {
    const R = r0 + step * (i + 1);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 7);
    ctx.stroke();
    for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 + (k / n) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + R * Math.cos(a), cy + R * Math.sin(a), 3.6, 0, 7);
      ctx.fillStyle = i === sh.length - 1 ? C.blue : C.ink;
      ctx.fill();
    }
    txt(String(n), cx + R + 2, cy - 8, C.mute, "left", "11px " + FF);
  });
}

export type ZqbHandle = { show: (sym: string, mode: Mode) => void };

export function ZqbSim({ ref }: { ref?: React.Ref<ZqbHandle> }) {
  const [sel, setSel] = React.useState(11);
  const [mode, setMode] = React.useState<Mode>("kind");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const e = ELS[sel - 1];
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => drawAtom(ctx, W, H, C, e), [sel]);
  React.useImperativeHandle(ref, () => ({
    show(sym, m) {
      const f = ELS.find((x) => x.sym === sym);
      if (f) setSel(f.z);
      setMode(m);
      bringIntoView(rootRef.current);
    },
  }));

  const shade = (x: El): React.CSSProperties => {
    if (mode === "kind") {
      if (x.col === 18) return { background: "color-mix(in srgb, var(--mute) 18%, transparent)" };
      if (NONMETAL.has(x.sym)) return { background: "color-mix(in srgb, var(--blue) 20%, transparent)" };
      return { background: "color-mix(in srgb, var(--track) 45%, transparent)" };
    }
    const v = mode === "r" ? x.r : x.en;
    if (v == null) return { background: "var(--panel)" };
    const t = mode === "r" ? (v - 37) / (227 - 37) : (v - 0.82) / (3.98 - 0.82);
    const pct = Math.round(8 + t * 82);
    return { background: `color-mix(in srgb, var(${mode === "r" ? "--red" : "--blue"}) ${pct}%, transparent)`, color: t > 0.55 ? "#fff" : undefined };
  };
  const sh = shells(e.z);
  const va = valence(e);
  const kind = e.col === 18 ? "稀有气体" : NONMETAL.has(e.sym) ? "非金属" : "金属";

  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div className="overflow-x-auto rounded-lg border p-3">
          <div className="grid min-w-[620px] grid-cols-[1.4em_repeat(18,minmax(0,1fr))] gap-[3px]">
            <div />
            {Array.from({ length: 18 }, (_, i) => (
              <div key={i} className="pb-1 text-center text-[11px] text-muted-foreground">
                {GROUP_NAME[i + 1]}
              </div>
            ))}
            {[1, 2, 3, 4].map((per) => (
              <React.Fragment key={per}>
                <div className="self-center text-center text-[11px] text-muted-foreground">{per}</div>
                {Array.from({ length: 18 }, (_, c) => {
                  const x = ELS.find((q) => q.period === per && q.col === c + 1);
                  if (!x) return <div key={c} />;
                  return (
                    <button
                      key={c}
                      onClick={() => setSel(x.z)}
                      aria-pressed={sel === x.z}
                      aria-label={`${x.z} 号元素 ${x.name}`}
                      style={shade(x)}
                      className={cn(
                        "flex aspect-square cursor-pointer flex-col items-center justify-center rounded-[4px] leading-none hover:outline-2 hover:outline-foreground/60",
                        sel === x.z && "outline-[3px] outline-carmine",
                      )}
                    >
                      <span className="text-[9px] opacity-70">{x.z}</span>
                      <b className="text-[15px] font-semibold">{x.sym}</b>
                      <span className="text-[10px]">{x.name}</span>
                    </button>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {mode === "kind"
            ? "颜色：橙色金属，蓝色非金属，灰色稀有气体。点任意元素看它的原子结构。"
            : mode === "r"
              ? "颜色越深，原子半径越大（金属取金属半径，非金属取共价半径；稀有气体不比较）。"
              : "颜色越深，电负性越大、非金属性越强。电负性在选择性必修 2 学，这里用来直观比较金属性和非金属性。"}
        </p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="着色"
          value={mode}
          onChange={setMode}
          options={[
            { value: "kind", label: "金属 / 非金属" },
            { value: "r", label: "原子半径" },
            { value: "en", label: "非金属性" },
          ]}
        />
        <div className="flex items-baseline gap-3">
          <b className="font-serif text-4xl">{e.sym}</b>
          <span className="text-lg">{e.name}</span>
          <span className="text-sm text-muted-foreground">{kind}</span>
        </div>
        <div ref={wrapRef} className="relative h-[220px] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`${e.name}原子结构示意图`} className="absolute inset-0 size-full" />
        </div>
        <Readout
          cells={[
            { label: "原子序数", value: String(e.z) },
            { label: "周期", value: String(e.period) },
            { label: "族", value: GROUP_NAME[e.col] },
            { label: "相对原子质量", value: String(e.mass) },
            { label: "原子半径", value: e.r ? `${e.r} pm` : "—" },
            { label: "最外层电子", value: String(sh[sh.length - 1]), tone: "blue" },
            { label: "电子层排布", value: sh.join(", "), tone: "blue" },
            { label: "最高正价", value: va?.hi != null ? `+${va.hi}` : "—", tone: "red" },
            { label: "最低负价", value: va?.lo != null ? `−${Math.abs(va.lo)}` : "—", tone: "red" },
          ]}
        />
      </div>
    </div>
  );
}
