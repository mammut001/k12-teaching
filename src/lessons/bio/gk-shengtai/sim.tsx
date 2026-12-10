"use client";

import * as React from "react";

import { LabeledSlider, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, tone } from "../_kit";

export type Cfg = { E1: number; t1: number; r2: number; t2: number };
/** Energy budget of three trophic levels (kJ·m⁻²·a⁻¹). Faeces of a consumer belong to the level it ate. */
export function budget(c: Cfg) {
  const A1 = c.E1;
  const A2 = A1 * c.t1;
  const A3 = A2 * c.t2;
  const R1 = A1 * 0.5,
    R2 = A2 * c.r2,
    R3 = A3 * 0.65;
  const feces2 = A2 * 0.35,
    feces3 = A3 * 0.25;
  const lv = [
    { name: "生产者", A: A1, R: R1, next: A2, eaten: A2 + feces2 },
    { name: "初级消费者", A: A2, R: R2, next: A3, eaten: A3 + feces3, intake: A2 + feces2, feces: feces2 },
    { name: "次级消费者", A: A3, R: R3, next: 0, eaten: 0, intake: A3 + feces3, feces: feces3 },
  ];
  return lv.map((l) => {
    const grow = l.A - l.R; // used for growth, development and reproduction
    const rest = Math.max(0, grow - l.eaten); // not eaten by the next level: to decomposers or unused
    return { ...l, grow, decomp: rest * 0.6, unused: rest * 0.4 };
  });
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: Cfg) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const b = budget(c);
  const cols = {
    R: tone(C, "#d35400", "#f0a050"),
    next: tone(C, "#2e7d32", "#7cc47a"),
    feces: tone(C, "#8d6e4f", "#c8a27a"),
    decomp: tone(C, "#7a6a2a", "#d6c27a"),
    unused: alpha(C.mute, 0.6),
  };
  const L = 96,
    R = W - 16;
  const rowH = (H - 70) / 3;
  const scale = (R - L) / b[0].A;
  txt("每个营养级同化量的去向（kJ·m⁻²·a⁻¹，条形长度按比例）", 10, 14, C.ink, "left", "700 12px " + FF);
  b.forEach((l, i) => {
    const y = 34 + i * rowH;
    const h = Math.min(30, rowH * 0.42);
    txt(l.name, 10, y + h / 2, C.ink, "left", "700 12px " + FF);
    // the bar is drawn at its own scale so the small levels stay visible
    const s = i === 0 ? scale : (R - L) / Math.max(l.A + (l.feces ?? 0), 1);
    let x = L;
    const seg = (v: number, col: string, label: string) => {
      const w = v * s;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, Math.max(0, w - 1), h);
      if (w > 54) {
        ctx.font = "600 11px " + FF;
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, x + w / 2, y + h / 2);
      }
      x += w;
    };
    seg(l.R, cols.R, "呼吸散失");
    if (i < 2) seg(l.eaten - (b[i + 1].feces ?? 0), cols.next, "下一级同化");
    if (i < 2) seg(b[i + 1].feces ?? 0, cols.feces, "下一级粪便");
    seg(l.decomp, cols.decomp, "分解者");
    seg(l.unused, cols.unused, "未利用");
    if (l.feces) {
      ctx.strokeStyle = cols.feces;
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 1, y + 1, l.feces * s - 2, h - 2);
      ctx.setLineDash([]);
      txt("粪便（不属于本级同化）", x + l.feces * s + 4 < R - 60 ? x + 4 : x - 4, y + h + 12, cols.feces, x + l.feces * s + 4 < R - 60 ? "left" : "right", "11px " + FF);
    }
    const eff = i > 0 ? (l.A / b[i - 1].A) * 100 : null;
    txt(
      `同化 ${Math.round(l.A)}　用于生长发育繁殖 ${Math.round(l.grow)}${eff !== null ? `　传递效率 ${eff.toFixed(1)}%` : ""}`,
      L,
      y + h + (l.feces ? 26 : 12),
      C.ink,
      "left",
      "11px " + FF,
    );
  });
}

export function GkShengtaiSim() {
  const [c, setC] = React.useState<Cfg>({ E1: 20000, t1: 0.15, r2: 0.6, t2: 0.12 });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, Cc) => draw(ctx, W, H, Cc, c), [c]);
  const b = budget(c);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0">
        <div ref={wrapRef} className="relative h-[380px] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`生产者同化 ${c.E1}，初级消费者同化 ${Math.round(b[1].A)}，次级消费者同化 ${Math.round(b[2].A)}`} className="absolute inset-0 size-full" />
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-[13px]">
            <thead>
              <tr>
                {["营养级", "摄入量", "粪便量", "同化量", "呼吸散失", "用于生长发育繁殖", "流入下一级"].map((h) => (
                  <th key={h} className="border px-2 py-1 font-normal">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.map((l, i) => (
                <tr key={l.name}>
                  <th className="border px-2 py-1 text-left font-normal">{l.name}</th>
                  <td className="border px-2 py-1 text-center">{l.intake !== undefined ? Math.round(l.intake) : "—"}</td>
                  <td className="border px-2 py-1 text-center">{l.feces !== undefined ? Math.round(l.feces) : "—"}</td>
                  <td className="border px-2 py-1 text-center font-semibold">{Math.round(l.A)}</td>
                  <td className="border px-2 py-1 text-center">{Math.round(l.R)}</td>
                  <td className="border px-2 py-1 text-center">{Math.round(l.grow)}</td>
                  <td className="border px-2 py-1 text-center">{i < 2 ? Math.round(b[i + 1].A) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="grid content-start gap-4">
        <LabeledSlider label="生产者固定的太阳能" value={c.E1} display={`${c.E1}`} min={5000} max={30000} step={1000} onChange={(v) => setC({ ...c, E1: v })} ariaLabel="生产者同化量" />
        <LabeledSlider label="第一 → 第二营养级传递效率" value={Math.round(c.t1 * 100)} display={`${Math.round(c.t1 * 100)}%`} min={8} max={20} step={1} onChange={(v) => setC({ ...c, t1: v / 100 })} ariaLabel="第一到第二营养级传递效率" />
        <LabeledSlider label="初级消费者呼吸占同化量" value={Math.round(c.r2 * 100)} display={`${Math.round(c.r2 * 100)}%`} min={40} max={70} step={5} onChange={(v) => setC({ ...c, r2: v / 100 })} ariaLabel="初级消费者呼吸比例" />
        <LabeledSlider label="第二 → 第三营养级传递效率" value={Math.round(c.t2 * 100)} display={`${Math.round(c.t2 * 100)}%`} min={8} max={20} step={1} onChange={(v) => setC({ ...c, t2: v / 100 })} ariaLabel="第二到第三营养级传递效率" />
        <Readout
          cells={[
            { label: "初级消费者同化", value: String(Math.round(b[1].A)), tone: "blue" },
            { label: "其中用于生长发育繁殖", value: String(Math.round(b[1].grow)) },
          ]}
          cols={2}
        />
        <p className="text-[13px] text-muted-foreground">同化量 = 摄入量 − 粪便量 = 呼吸散失 + 用于生长、发育和繁殖；后者再分为流入下一营养级、流向分解者和未利用。数据为示意。</p>
      </div>
    </div>
  );
}
