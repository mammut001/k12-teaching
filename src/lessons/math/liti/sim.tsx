"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg, Toggles } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, drawMesh, fmt, lathe, proj, useOrbit, type Mesh, type P3, type View3 } from "../_kit";

export type Kind = "cube" | "pyr" | "cyl" | "cone" | "frus" | "ball";
const KIND: Record<Kind, string> = { cube: "正方体", pyr: "正四棱锥", cyl: "圆柱", cone: "圆锥", frus: "圆台", ball: "球" };
export type Dim = { r: number; h: number; r2: number };

/** Surface area, volume and slant height, with the formulas as text. */
export function measure(k: Kind, d: Dim) {
  const { r, h, r2 } = d;
  const P = Math.PI;
  switch (k) {
    case "cube":
      return { S: 6 * r * r, V: r ** 3, l: NaN, fs: "S = 6a²", fv: "V = a³" };
    case "pyr": {
      const l = Math.hypot(h, r / 2);
      return { S: r * r + 2 * r * l, V: (r * r * h) / 3, l, fs: "S = a² + 4 × ½ a h′", fv: "V = ⅓ a² h" };
    }
    case "cyl":
      return { S: 2 * P * r * r + 2 * P * r * h, V: P * r * r * h, l: NaN, fs: "S = 2πr² + 2πrh", fv: "V = πr²h" };
    case "cone": {
      const l = Math.hypot(r, h);
      return { S: P * r * r + P * r * l, V: (P * r * r * h) / 3, l, fs: "S = πr² + πrl", fv: "V = ⅓πr²h" };
    }
    case "frus": {
      const l = Math.hypot(h, r - r2);
      return { S: P * (r * r + r2 * r2) + P * (r + r2) * l, V: (P * h * (r * r + r * r2 + r2 * r2)) / 3, l, fs: "S = π(r′² + r² + r′l + rl)", fv: "V = ⅓πh(r′² + r′r + r²)" };
    }
    case "ball":
      return { S: 4 * P * r * r, V: (4 / 3) * P * r ** 3, l: NaN, fs: "S = 4πR²", fv: "V = ⁴⁄₃πR³" };
  }
}

function mesh(k: Kind, d: Dim): Mesh {
  const { r, h, r2 } = d;
  if (k === "cube") return lathe(4, r / Math.SQRT2, r / Math.SQRT2, -r / 2, r / 2, Math.PI / 4);
  if (k === "pyr") return lathe(4, r / Math.SQRT2, 0, -h / 2, h / 2, Math.PI / 4);
  if (k === "cyl") return lathe(48, r, r, -h / 2, h / 2);
  if (k === "cone") return lathe(48, r, 0, -h / 2, h / 2);
  return lathe(48, r, r2, -h / 2, h / 2);
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, k: Kind, d: Dim, view: View3, show: { axis: boolean; sphere: boolean }) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt } = makePen(ctx, C);
  const ext = k === "ball" ? 2 * d.r : k === "cube" ? d.r * 1.75 : Math.max(2 * d.r, d.h, 2 * d.r2);
  const s = (Math.min(W, H) * 0.62) / ext;
  const cx = W / 2,
    cy = H / 2 + 6;
  if (k === "ball") {
    ctx.fillStyle = alpha(C.blue, 0.07);
    ctx.beginPath();
    ctx.arc(cx, cy, d.r * s, 0, 7);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    // the equator: front half solid, back half dashed
    for (const back of [true, false]) {
      ctx.beginPath();
      let pen = false;
      for (let i = 0; i <= 96; i++) {
        const t = (i / 96) * Math.PI * 2;
        const [x, y, z] = proj([d.r * Math.cos(t), 0, d.r * Math.sin(t)], view, cx, cy, s);
        if (z > 0 === back) {
          if (pen) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
          pen = true;
        } else pen = false;
      }
      ctx.strokeStyle = back ? alpha(C.ink, 0.5) : C.ink;
      ctx.lineWidth = back ? 1.3 : 1.8;
      ctx.setLineDash(back ? [5, 4] : []);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const [ex, ey] = proj([d.r, 0, 0], view, cx, cy, s);
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    txt("R", (cx + ex) / 2, (cy + ey) / 2 - 10, C.red, "center", "italic 700 15px " + FF);
    txt("O", cx - 8, cy + 10, C.ink, "right", "italic 13px " + FF);
    return;
  }
  drawMesh(ctx, C, mesh(k, d), view, cx, cy, s);
  if (show.axis && k !== "cube") {
    const top: P3 = [0, d.h / 2, 0],
      bot: P3 = [0, -d.h / 2, 0];
    const [x1, y1] = proj(top, view, cx, cy, s),
      [x2, y2] = proj(bot, view, cx, cy, s);
    ctx.strokeStyle = C.red;
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
    txt("h", (x1 + x2) / 2 + 8, (y1 + y2) / 2, C.red, "left", "italic 700 15px " + FF);
    const rimR = k === "pyr" ? d.r / 2 : d.r;
    const [rx, ry] = proj([rimR, -d.h / 2, 0], view, cx, cy, s);
    ctx.strokeStyle = C.blue;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(rx, ry);
    ctx.stroke();
    txt(k === "pyr" ? "a/2" : "r", (x2 + rx) / 2, (y2 + ry) / 2 + 12, C.blue, "center", "italic 700 14px " + FF);
  }
  if (show.sphere && k === "cube") {
    // circumscribed sphere: R = √3 a / 2
    const R = (Math.sqrt(3) * d.r) / 2;
    ctx.strokeStyle = alpha(C.red, 0.7);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, R * s, 0, 7);
    ctx.stroke();
    const [ax, ay] = proj([d.r / 2, d.r / 2, d.r / 2], view, cx, cy, s),
      [bx, by] = proj([-d.r / 2, -d.r / 2, -d.r / 2], view, cx, cy, s);
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.setLineDash([]);
    txt("体对角线 = 外接球直径", cx, cy + R * s + 16, C.red, "center", "600 12px " + FF);
  }
}

export type LitiHandle = { show: (k: Kind, d?: Partial<Dim>) => void };

export function LitiSim({ ref }: { ref?: React.Ref<LitiHandle> }) {
  const [k, setK] = React.useState<Kind>("cone");
  const [d, setD] = React.useState<Dim>({ r: 3, h: 4, r2: 1.5 });
  const [show, setShow] = React.useState({ axis: true, sphere: false });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { view, spin, setSpin, bind } = useOrbit({ yaw: 0.5, pitch: 0.32 });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, k, d, view, show), [k, d, view, show]);
  React.useImperativeHandle(ref, () => ({
    show(x, dd) {
      setK(x);
      if (dd) setD((o) => ({ ...o, ...dd }));
      bringIntoView(rootRef.current);
    },
  }));
  const m = measure(k, d);
  const up = (u: Partial<Dim>) => setD((o) => ({ ...o, ...u }));
  const rLabel = k === "cube" || k === "pyr" ? <>棱长 / 底边 <i>a</i></> : k === "ball" ? <>半径 <i>R</i></> : k === "frus" ? <>下底半径 <i>r</i></> : <>底面半径 <i>r</i></>;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} {...bind} className="relative h-[clamp(320px,34vw,420px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`可旋转的${KIND[k]}`} className="absolute inset-0 size-full" />
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 text-[13px] text-muted-foreground">
          <span>拖动画面旋转。看得见的棱用实线，看不见的用虚线。</span>
          <button className="underline" onClick={() => setSpin(!spin)}>
            {spin ? "停止旋转" : "自动旋转"}
          </button>
        </div>
      </div>
      <div className="grid content-start gap-3">
        <Seg label="几何体" value={k} onChange={setK} options={(Object.keys(KIND) as Kind[]).map((x) => ({ value: x, label: KIND[x] }))} />
        <LabeledSlider label={rLabel} ariaLabel="r" display={fmt(d.r)} min={1} max={5} step={0.5} value={d.r} onChange={(v) => up({ r: v })} />
        {k !== "cube" && k !== "ball" && <LabeledSlider label={<>高 <i>h</i></>} ariaLabel="h" display={fmt(d.h)} min={1} max={8} step={0.5} value={d.h} onChange={(v) => up({ h: v })} />}
        {k === "frus" && <LabeledSlider label={<>上底半径 <i>r′</i></>} ariaLabel="r2" display={fmt(d.r2)} min={0.5} max={d.r} step={0.5} value={Math.min(d.r2, d.r)} onChange={(v) => up({ r2: v })} />}
        {k === "cube" ? (
          <Toggles items={[{ key: "sphere", label: "外接球" }]} value={show} onChange={(key, on) => setShow((o) => ({ ...o, [key]: on }))} />
        ) : k !== "ball" ? (
          <Toggles items={[{ key: "axis", label: "标出高和半径" }]} value={show} onChange={(key, on) => setShow((o) => ({ ...o, [key]: on }))} />
        ) : null}
        <Readout
          cells={[
            { label: "表面积 S", value: fmt(m.S, 2), tone: "red" },
            { label: "体积 V", value: fmt(m.V, 2), tone: "red" },
            { label: k === "pyr" ? "斜高 h′" : "母线 l", value: Number.isFinite(m.l) ? fmt(m.l, 3) : "—" },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px]">
          {m.fs}
          <br />
          {m.fv}
        </div>
      </div>
    </div>
  );
}
