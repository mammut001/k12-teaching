"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, tone, useTicker } from "../_kit";

export type Kind = "meal" | "ex" | "ins" | "glg";
export type Ev = { kind: Kind; t: number };
export const KIND_NAME: Record<Kind, string> = { meal: "进食", ex: "运动 1 小时", ins: "注射胰岛素", glg: "注射胰高血糖素" };
export const T_MAX = 360; // minutes

type St = { G: number; I: number; Gn: number; Gly: number };
function step(s: St, t: number, ev: Ev[], diabetic: boolean): St {
  let { G, I, Gn, Gly } = s;
  let Ra = 0,
    Ex = 0;
  for (const e of ev) {
    const d = t - e.t;
    if (e.kind === "meal" && d >= 0) Ra += 9 * (d / 400) * Math.exp(-d / 20);
    if (e.kind === "ex" && d >= 0 && d < 60) Ex += 0.05;
    if (e.kind === "ins" && d === 0) I += 1.5;
    if (e.kind === "glg" && d === 0) Gn += 1.5;
  }
  const U = 0.01 * G * (1 + 3 * I) + Ex;
  const H = (0.095 * (1 + 2 * Gn)) / (1 + 2 * I); // net release from liver glycogen
  G += Ra + H - U;
  Gly += 0.095 - H + Math.max(0, Ra * 0.25);
  I += (diabetic ? 0.001 : 0.0133) * Math.max(0, G - 3.5) - I / 15;
  Gn += 0.01 * Math.max(0, 7 - G) - Gn / 15;
  return { G, I, Gn: Math.max(0, Gn), Gly };
}
/** Minute-by-minute trace for a list of events. */
export function trace(ev: Ev[], diabetic: boolean): St[] {
  let s: St = { G: 5, I: 0.3, Gn: 0.3, Gly: 0 };
  for (let k = 0; k < 400; k++) s = step(s, -1000, [], diabetic); // settle to the fasting state
  s.Gly = 0;
  const out: St[] = [s];
  for (let t = 0; t < T_MAX; t++) out.push((s = step(s, t, ev, diabetic)));
  return out;
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, tr: St[], now: number, ev: Ev[], diabetic: boolean) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const wide = W >= 700;
  const panel = wide ? { x: 10, y: 10, w: W * 0.3, h: H - 20 } : { x: 10, y: 8, w: W - 20, h: 132 };
  const s = tr[Math.min(now, tr.length - 1)];
  // ---- organ panel ----
  const box = (x: number, y: number, w: number, h: number, title: string, col: string) => {
    ctx.fillStyle = alpha(col, 0.1);
    ctx.strokeStyle = alpha(col, 0.8);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();
    txt(title, x + 8, y + 13, col, "left", "700 12px " + FF);
  };
  const bar = (x: number, y: number, w: number, v: number, col: string, label: string) => {
    ctx.fillStyle = alpha(C.mute, 0.15);
    ctx.fillRect(x, y, w, 9);
    ctx.fillStyle = col;
    ctx.fillRect(x, y, Math.min(w, w * v), 9);
    txt(label, x, y - 7, C.ink, "left", "11px " + FF);
  };
  const islet = tone(C, "#8e44ad", "#c39be0"),
    liver = tone(C, "#a0522d", "#d9956a"),
    insC = tone(C, "#1f6fb8", "#6fb2f0"),
    glgC = tone(C, "#d35400", "#f0a050");
  if (wide) {
    const h1 = (panel.h - 20) * 0.38;
    box(panel.x, panel.y, panel.w, h1, diabetic ? "胰岛（B 细胞受损）" : "胰岛", islet);
    bar(panel.x + 10, panel.y + 42, panel.w - 20, s.I / 1.2, insC, `B 细胞 → 胰岛素 ${s.I.toFixed(2)}`);
    bar(panel.x + 10, panel.y + 78, panel.w - 20, s.Gn / 1.2, glgC, `A 细胞 → 胰高血糖素 ${s.Gn.toFixed(2)}`);
    const y2 = panel.y + h1 + 10;
    const h2 = (panel.h - 20) * 0.32;
    box(panel.x, y2, panel.w, h2, "肝脏", liver);
    const gl = s.Gly;
    txt(gl > 0.3 ? "合成肝糖原（储存）" : gl < -0.3 ? "肝糖原分解（升血糖）" : "肝糖原基本不变", panel.x + 10, y2 + 36, C.ink, "left", "12px " + FF);
    txt(`相对原来 ${gl >= 0 ? "+" : ""}${gl.toFixed(1)}`, panel.x + 10, y2 + 56, C.mute, "left", "11px " + FF);
    const y3 = y2 + h2 + 10;
    box(panel.x, y3, panel.w, panel.y + panel.h - y3, "组织细胞", tone(C, "#2e7d32", "#7cc47a"));
    const U = 0.01 * s.G * (1 + 3 * s.I);
    bar(panel.x + 10, y3 + 42, panel.w - 20, U / 0.35, tone(C, "#2e7d32", "#7cc47a"), "摄取、利用葡萄糖");
  } else {
    const w3 = (panel.w - 16) / 3;
    box(panel.x, panel.y, w3, panel.h, "胰岛", islet);
    bar(panel.x + 6, panel.y + 40, w3 - 12, s.I / 1.2, insC, "胰岛素");
    bar(panel.x + 6, panel.y + 76, w3 - 12, s.Gn / 1.2, glgC, "胰高血糖素");
    if (diabetic) txt("B 细胞受损", panel.x + 6, panel.y + 112, C.red, "left", "11px " + FF);
    box(panel.x + w3 + 8, panel.y, w3, panel.h, "肝脏", liver);
    txt(s.Gly > 0.3 ? "合成糖原" : s.Gly < -0.3 ? "糖原分解" : "基本不变", panel.x + w3 + 14, panel.y + 44, C.ink, "left", "11px " + FF);
    box(panel.x + 2 * w3 + 16, panel.y, w3, panel.h, "组织细胞", tone(C, "#2e7d32", "#7cc47a"));
    const U = 0.01 * s.G * (1 + 3 * s.I);
    bar(panel.x + 2 * w3 + 22, panel.y + 40, w3 - 12, U / 0.35, tone(C, "#2e7d32", "#7cc47a"), "摄取");
  }

  // ---- charts ----
  const cx = wide ? panel.x + panel.w + 56 : 46;
  const cw = W - cx - 18;
  const top = wide ? 34 : panel.y + panel.h + 34;
  const gh = (H - top - 40) * 0.62;
  const hh = (H - top - 40) * 0.26;
  const Xt = (t: number) => cx + (t / T_MAX) * cw;
  const g0 = 2,
    g1 = 14;
  const Yg = (v: number) => top + gh - ((v - g0) / (g1 - g0)) * gh;
  ctx.fillStyle = alpha(tone(C, "#2e7d32", "#7cc47a"), 0.1);
  ctx.fillRect(cx, Yg(6.1), cw, Yg(3.9) - Yg(6.1));
  txt("空腹正常范围 3.9~6.1", cx + cw - 4, Yg(6.1) + 9, tone(C, "#2e7d32", "#7cc47a"), "right", "11px " + FF);
  for (const v of [4, 6, 8, 10, 12, 14]) {
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, Yg(v));
    ctx.lineTo(cx + cw, Yg(v));
    ctx.stroke();
    txt(String(v), cx - 6, Yg(v), C.mute, "right", "11px " + FF);
  }
  txt("血糖（mmol/L）", cx, top - 14, C.ink, "left", "600 12px " + FF);
  const h0 = top + gh + 22;
  const Yh = (v: number) => h0 + hh - (Math.min(v, 1.6) / 1.6) * hh;
  txt("激素（相对量）", cx, h0 - 8, C.ink, "left", "600 11px " + FF);
  ctx.strokeStyle = C.line;
  ctx.beginPath();
  ctx.moveTo(cx, h0 + hh);
  ctx.lineTo(cx + cw, h0 + hh);
  ctx.stroke();
  for (let h = 0; h <= T_MAX; h += 60) txt(`${h / 60} h`, Xt(h), h0 + hh + 12, C.mute, "center", "11px " + FF);
  // event markers
  for (const e of ev) {
    ctx.strokeStyle = alpha(C.mute, 0.6);
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(Xt(e.t), top);
    ctx.lineTo(Xt(e.t), h0 + hh);
    ctx.stroke();
    ctx.setLineDash([]);
    txt(KIND_NAME[e.kind].replace(" 1 小时", "").replace("注射", ""), Xt(e.t) + 3, top + 8, C.mute, "left", "11px " + FF);
  }
  const line = (f: (s: St) => number, Y: (v: number) => number, col: string, w: number) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    for (let t = 0; t <= now; t++) {
      const y = Y(f(tr[t]));
      if (t) ctx.lineTo(Xt(t), y);
      else ctx.moveTo(Xt(t), y);
    }
    ctx.stroke();
  };
  line((q) => q.G, Yg, C.red, 2.6);
  line((q) => q.I, Yh, insC, 2);
  line((q) => q.Gn, Yh, glgC, 2);
  txt("胰岛素", cx + cw - 70, h0 + 2, insC, "right", "600 11px " + FF);
  txt("胰高血糖素", cx + cw, h0 + 2, glgC, "right", "600 11px " + FF);
  ctx.fillStyle = C.red;
  ctx.beginPath();
  ctx.arc(Xt(now), Yg(s.G), 4.5, 0, 7);
  ctx.fill();
}

export type XtHandle = { run: (s: { diabetic?: boolean; events: Ev[] }) => void };

export function XuetangSim({ ref }: { ref?: React.Ref<XtHandle> }) {
  const [ev, setEv] = React.useState<Ev[]>([]);
  const [diabetic, setDiabetic] = React.useState(false);
  const [now, setNow] = React.useState(0);
  const [play, setPlay] = React.useState(true);
  const acc = React.useRef(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const tr = React.useMemo(() => trace(ev, diabetic), [ev, diabetic]);
  useTicker(play && now < T_MAX, (dt) => {
    acc.current += dt * 24; // 24 simulated minutes per second
    const k = Math.floor(acc.current);
    if (k > 0) {
      acc.current -= k;
      setNow((n) => Math.min(T_MAX, n + k));
    }
  });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, tr, now, ev, diabetic), [tr, now, ev, diabetic]);
  React.useImperativeHandle(ref, () => ({
    run(s) {
      if (s.diabetic !== undefined) setDiabetic(s.diabetic);
      setEv(s.events);
      setNow(T_MAX);
      setPlay(false);
      bringIntoView(rootRef.current);
    },
  }));
  const add = (kind: Kind) => {
    if (now >= T_MAX) return;
    setEv([...ev, { kind, t: now }]);
    setPlay(true);
  };
  const s = tr[now];
  const maxG = Math.max(...tr.slice(0, now + 1).map((q) => q.G));
  const minG = Math.min(...tr.slice(0, now + 1).map((q) => q.G));
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[520px] overflow-hidden rounded-lg border bg-background lg:h-[440px]">
          <canvas ref={canvasRef} role="img" aria-label={`第 ${(now / 60).toFixed(1)} 小时，血糖 ${s.G.toFixed(1)} mmol/L，最高 ${maxG.toFixed(1)}，最低 ${minG.toFixed(1)}`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">时间在走（1 秒约等于 24 分钟）。随时按右边的按钮安排进食、运动或注射，看血糖和两种激素怎样变化。模型是示意，数值只反映趋势。</p>
      </div>
      <div className="grid content-start gap-4">
        <Seg
          label="这个人"
          value={diabetic ? "d" : "n"}
          options={[
            { value: "n", label: "健康人" },
            { value: "d", label: "胰岛 B 细胞受损" },
          ]}
          onChange={(v) => (setDiabetic(v === "d"), setEv([]), setNow(0), setPlay(true))}
        />
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(KIND_NAME) as Kind[]).map((k) => (
            <Button key={k} variant="outline" onClick={() => add(k)} disabled={now >= T_MAX}>
              {KIND_NAME[k]}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => (now >= T_MAX ? (setEv([]), setNow(0), setPlay(true)) : setPlay(!play))}>{now >= T_MAX ? "重新开始" : play ? "暂停" : "继续"}</Button>
          <Button variant="ghost" onClick={() => (setEv([]), setNow(0), setPlay(true))}>
            清空
          </Button>
        </div>
        <Readout
          cells={[
            { label: "血糖", value: `${s.G.toFixed(1)}`, tone: s.G > 7 || s.G < 3.9 ? "red" : undefined },
            { label: "最高", value: maxG.toFixed(1) },
            { label: "最低", value: minG.toFixed(1) },
          ]}
          cols={3}
        />
      </div>
    </div>
  );
}
