"use client";

import * as React from "react";

import { bringIntoView, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, tone, useTicker } from "../_kit";

export type Sample = "pear" | "potato" | "peanut" | "soy" | "sucrose" | "water";
export type Reagent = "fehling" | "biuret" | "sudan" | "iodine";
export type BiuretWay = "AB" | "mix";

export const SAMPLES: Record<Sample, { name: string; has: { reducing?: boolean; starch?: boolean; fat?: boolean; protein?: boolean }; base: string }> = {
  pear: { name: "梨匀浆", has: { reducing: true }, base: "#f1ecd2" },
  potato: { name: "马铃薯匀浆", has: { starch: true }, base: "#eee8dc" },
  peanut: { name: "花生种子匀浆", has: { fat: true, protein: true }, base: "#efe5d0" },
  soy: { name: "豆浆", has: { protein: true }, base: "#f3efe4" },
  sucrose: { name: "蔗糖溶液", has: {}, base: "#f4f6f8" },
  water: { name: "蒸馏水", has: {}, base: "#eef4f8" },
};
export const REAGENTS: Record<Reagent, { name: string; how: string }> = {
  fehling: { name: "斐林试剂", how: "甲液、乙液等量混匀后加入，50～65 ℃ 水浴加热约 2 分钟" },
  biuret: { name: "双缩脲试剂", how: "先加 A 液 1 mL 摇匀，再加 B 液 4 滴摇匀，不加热" },
  sudan: { name: "苏丹Ⅲ染液", how: "染色后用体积分数 50% 的酒精洗去浮色" },
  iodine: { name: "碘液", how: "滴加后直接观察" },
};

const BLUE = "#6fa8dc",
  BRICK = "#b5452a",
  PURPLE = "#8e5fb8",
  ORANGE = "#e59a2f",
  IODINE = "#c9a25a",
  STARCH = "#2f3f8f";

export type Run = { sample: Sample; reagent: Reagent; heated: boolean; way: BiuretWay };
/** Final colour, a short name and an explanation of what happened. */
export function outcome(r: Run): { col: string; name: string; why: string; positive: boolean; ppt?: boolean } {
  const h = SAMPLES[r.sample].has;
  switch (r.reagent) {
    case "fehling":
      if (!r.heated) return { col: BLUE, name: "浅蓝色", why: "斐林试剂本身含 Cu(OH)₂，是蓝色的；没有水浴加热，还原糖不会和它反应。", positive: false };
      return h.reducing
        ? { col: BRICK, name: "砖红色沉淀", why: "还原糖在水浴加热下把 Cu(OH)₂ 还原成砖红色的 Cu₂O 沉淀。", positive: true, ppt: true }
        : { col: BLUE, name: "浅蓝色（无砖红色沉淀）", why: r.sample === "sucrose" ? "蔗糖是非还原糖，加热后也不出现砖红色沉淀。" : "样品里没有还原糖。", positive: false };
    case "biuret":
      if (r.way === "mix")
        return h.protein
          ? { col: "#6b84c9", name: "蓝色浑浊，紫色不明显", why: "A、B 液混合后先生成大量蓝色 Cu(OH)₂，遮盖了紫色。双缩脲试剂要先加 A 液、再加少量 B 液。", positive: false }
          : { col: BLUE, name: "蓝色浑浊", why: "A、B 液混合生成蓝色的 Cu(OH)₂。", positive: false };
      return h.protein
        ? { col: PURPLE, name: "紫色", why: "碱性条件下，肽键与 Cu²⁺ 形成紫色络合物。只要有两个以上肽键就显色。", positive: true }
        : { col: "#9cc3e6", name: "浅蓝色", why: "没有蛋白质，只看到少量 B 液里 Cu²⁺ 的浅蓝色。", positive: false };
    case "sudan":
      return h.fat
        ? { col: ORANGE, name: "橘黄色", why: "苏丹Ⅲ染液把脂肪染成橘黄色。用花生子叶切片时，要在显微镜下看橘黄色的脂肪颗粒。", positive: true }
        : { col: "#e8c9a0", name: "无明显橘黄色", why: "样品里没有脂肪，洗去浮色后不显橘黄色。", positive: false };
    case "iodine":
      return h.starch
        ? { col: STARCH, name: "蓝色", why: "淀粉遇碘变蓝。", positive: true }
        : { col: IODINE, name: "棕黄色（碘液本色）", why: "没有淀粉，只是碘液的颜色。", positive: false };
  }
}

function mix(a: string, b: string, t: number) {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const A = p(a),
    B = p(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
}

type State = Run & { added: boolean; heat: number };

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, s: State) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2,
    top = 40,
    tw = 46,
    th = Math.min(220, H - 110);
  const bath = s.reagent === "fehling" && s.heat > 0;
  // water bath
  if (bath) {
    const bw = 170,
      bh = th * 0.62,
      by = top + th - bh + 20;
    ctx.fillStyle = alpha(tone(C, "#6fb6e8", "#2d6ea0"), 0.25);
    ctx.fillRect(cx - bw / 2, by, bw, bh);
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - bw / 2, by - 10);
    ctx.lineTo(cx - bw / 2, by + bh);
    ctx.lineTo(cx + bw / 2, by + bh);
    ctx.lineTo(cx + bw / 2, by - 10);
    ctx.stroke();
    txt("50～65 ℃ 温水", cx + bw / 2 + 8, by + 14, C.blue, "left", "12px " + FF);
    // little bubbles
    for (let i = 0; i < 6; i++) {
      const bx = cx - bw / 2 + 18 + i * 27,
        bY = by + bh - 12 - ((s.heat * 60 + i * 17) % (bh - 20));
      ctx.strokeStyle = alpha(C.blue, 0.6);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(bx, bY, 3, 0, 7);
      ctx.stroke();
    }
  }
  // tube
  const base = SAMPLES[s.sample].base;
  const o = outcome(s);
  let col = base;
  let ppt = 0;
  if (s.added) {
    if (s.reagent === "fehling") {
      const t = Math.min(1, s.heat);
      if (o.positive) {
        col = t < 0.5 ? mix(BLUE, "#7a6a3a", t * 2) : mix("#7a6a3a", BRICK, (t - 0.5) * 2);
        ppt = Math.max(0, t - 0.4) / 0.6;
      } else col = BLUE;
    } else col = o.col;
  }
  const lvl = top + th * 0.38;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - tw / 2, top);
  ctx.lineTo(cx - tw / 2, top + th - tw / 2);
  ctx.arc(cx, top + th - tw / 2, tw / 2, Math.PI, 0, true);
  ctx.lineTo(cx + tw / 2, top);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = col.startsWith("#") ? col : col;
  ctx.fillRect(cx - tw / 2, lvl, tw, th);
  if (ppt > 0) {
    ctx.fillStyle = alpha(BRICK, Math.min(1, ppt));
    ctx.fillRect(cx - tw / 2, top + th - tw / 2 - 16 * ppt, tw, tw / 2 + 16 * ppt);
  }
  ctx.restore();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - tw / 2 - 4, top - 4);
  ctx.lineTo(cx - tw / 2, top);
  ctx.lineTo(cx - tw / 2, top + th - tw / 2);
  ctx.arc(cx, top + th - tw / 2, tw / 2, Math.PI, 0, true);
  ctx.lineTo(cx + tw / 2, top);
  ctx.lineTo(cx + tw / 2 + 4, top - 4);
  ctx.stroke();
  // meniscus line
  ctx.strokeStyle = alpha(C.ink, 0.35);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - tw / 2, lvl);
  ctx.lineTo(cx + tw / 2, lvl);
  ctx.stroke();

  txt(SAMPLES[s.sample].name, cx - tw / 2 - 14, lvl - 16, C.ink, "right", "600 14px " + FF);
  txt(s.added ? `+ ${REAGENTS[s.reagent].name}${s.reagent === "biuret" ? (s.way === "AB" ? "（先 A 后 B）" : "（A、B 混合）") : ""}` : "还没加试剂", cx + tw / 2 + 14, lvl - 16, s.added ? C.blue : C.mute, "left", "600 14px " + FF);
  if (s.added && !(s.reagent === "fehling" && s.heat > 0 && s.heat < 1)) {
    const name = s.reagent === "fehling" && s.heat === 0 ? "浅蓝色" : o.name;
    txt(name, cx, top + th + 30, o.positive && (s.reagent !== "fehling" || s.heat >= 1) ? C.red : C.ink, "center", "700 16px " + FF);
  } else if (s.added) txt("加热中……", cx, top + th + 30, C.mute, "center", "600 15px " + FF);
}

export type JcHandle = { run: (r: Partial<Run> & { sample: Sample; reagent: Reagent }) => void };
type Rec = Run & { result: string; positive: boolean };

export function JianceSim({ ref }: { ref?: React.Ref<JcHandle> }) {
  const [s, setS] = React.useState<State>({ sample: "pear", reagent: "fehling", heated: false, way: "AB", added: false, heat: 0 });
  const [log, setLog] = React.useState<Rec[]>([]);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const record = (r: Run) => {
    const o = outcome(r);
    setLog((l) => [{ ...r, result: o.name, positive: o.positive }, ...l.filter((x) => !(x.sample === r.sample && x.reagent === r.reagent && x.heated === r.heated && x.way === r.way))].slice(0, 8));
  };
  const heating = s.added && s.heated && s.heat < 1;
  useTicker(heating, (dt) => {
    const heat = Math.min(1, s.heat + dt / 2.2);
    setS({ ...s, heat });
    if (heat >= 1) record(s);
  });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, s), [s]);
  const done = s.added && (s.reagent !== "fehling" || !s.heated || s.heat >= 1);
  const add = (r: Run) => {
    setS({ ...r, added: true, heated: false, heat: 0 });
    record({ ...r, heated: false });
  };
  React.useImperativeHandle(ref, () => ({
    run(r) {
      const run: Run = { heated: false, way: "AB", ...r };
      if (run.heated) setS({ ...run, added: true, heat: 0.001 });
      else add(run);
      bringIntoView(rootRef.current);
    },
  }));
  const pick = (p: Partial<State>) => setS({ ...s, ...p, added: false, heated: false, heat: 0 });
  const o = outcome(s);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(320px,34vw,380px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`试管：${SAMPLES[s.sample].name}${s.added ? `加${REAGENTS[s.reagent].name}，${o.name}` : ""}`} className="absolute inset-0 size-full" />
        </div>
        {done && <p className="mt-2 text-[15px]">{s.reagent === "fehling" && !s.heated ? outcome({ ...s, heated: false }).why : o.why}</p>}
      </div>
      <div className="grid content-start gap-3">
        <Seg label="样品" value={s.sample} options={(Object.keys(SAMPLES) as Sample[]).map((k) => ({ value: k, label: SAMPLES[k].name }))} onChange={(sample) => pick({ sample })} />
        <Seg label="试剂" value={s.reagent} options={(Object.keys(REAGENTS) as Reagent[]).map((k) => ({ value: k, label: REAGENTS[k].name }))} onChange={(reagent) => pick({ reagent })} />
        {s.reagent === "biuret" && (
          <Seg
            label="加法"
            value={s.way}
            options={[
              { value: "AB" as BiuretWay, label: "先加 A 液，再加 B 液 4 滴" },
              { value: "mix" as BiuretWay, label: "A、B 液混合后加入" },
            ]}
            onChange={(way) => pick({ way })}
          />
        )}
        <p className="text-sm text-muted-foreground">用法：{REAGENTS[s.reagent].how}。</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => add(s)} disabled={s.added}>
            加入试剂
          </Button>
          {s.reagent === "fehling" && (
            <Button variant="outline" disabled={!s.added || s.heated} onClick={() => setS({ ...s, heated: true, heat: 0.001 })}>
              水浴加热 2 分钟
            </Button>
          )}
          <Button variant="ghost" onClick={() => pick({})}>
            换一支试管
          </Button>
        </div>
        <div className="rounded-lg bg-panel p-3">
          <div className="text-[13px] text-muted-foreground">实验记录</div>
          {log.length === 0 ? (
            <p className="mt-1 text-sm text-muted-foreground">做完一次实验，结果会记在这里。</p>
          ) : (
            <table className="mt-1 w-full text-left text-[13px]">
              <tbody>
                {log.map((r, i) => (
                  <tr key={i} className="border-t first:border-t-0">
                    <td className="py-1 pr-2">{SAMPLES[r.sample].name}</td>
                    <td className="py-1 pr-2">
                      {REAGENTS[r.reagent].name}
                      {r.reagent === "fehling" && (r.heated ? "·加热" : "·未加热")}
                      {r.reagent === "biuret" && r.way === "mix" && "·混合"}
                    </td>
                    <td className={r.positive ? "py-1 font-semibold text-carmine" : "py-1"}>{r.result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
