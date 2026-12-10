"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, tone } from "../_kit";

export type Eye = 5 | 10 | 16;
export type Obj = 10 | 40;
export type Scope = {
  eye: Eye;
  obj: Obj;
  /** slide offset in specimen units (x right, y up) */
  ox: number;
  oy: number;
  bigStop: boolean;
  concave: boolean;
  focused: boolean;
};

/** Onion-epidermis cells, specimen units. */
const CW = 26,
  CH = 10;
/** Field radius at 1× is F / magnification. */
const F = 9000;
/** The marked cell sits here on the slide. */
const TARGET = { c: 1, r: -2 };
const cellCenter = (c: number, r: number) => ({ x: (c + 0.5 + (r % 2 ? 0.5 : 0)) * CW, y: (r + 0.5) * CH });
const T = cellCenter(TARGET.c, TARGET.r);

/** Slide offset that puts the marked cell in the centre of the field. */
export const CENTER = { ox: -T.x, oy: -T.y };
export const START: Scope = { eye: 10, obj: 10, ox: -T.x + 36, oy: -T.y - 24, bigStop: false, concave: false, focused: true };

export const mag = (s: Scope) => s.eye * s.obj;
export const fieldR = (s: Scope) => F / mag(s);
export function brightness(s: Scope) {
  const light = (s.bigStop ? 1 : 0.78) * (s.concave ? 1 : 0.82);
  return Math.max(0.12, Math.min(1, light * Math.pow(100 / mag(s), 0.45)));
}
/** Where the marked cell appears in the field, as a fraction of the radius (x right, y down). Inverted image. */
export function targetInView(s: Scope) {
  const wx = T.x + s.ox,
    wy = T.y + s.oy;
  const r = fieldR(s);
  return { x: -wx / r, y: wy / r };
}
export function whereIs(s: Scope) {
  const p = targetInView(s);
  const d = Math.hypot(p.x, p.y);
  if (d > 1) return "不在视野内";
  if (d < 0.18) return "视野中央";
  const h = p.x < -0.18 ? "左" : p.x > 0.18 ? "右" : "";
  const v = p.y < -0.18 ? "上" : p.y > 0.18 ? "下" : "";
  return `视野${h}${v}方`.replace("视野方", "视野中央");
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, s: Scope) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const R = Math.min(W, H) * 0.44;
  const cx = W / 2,
    cy = H / 2 + 6;
  const r = fieldR(s);
  const k = R / r; // px per specimen unit
  const bright = brightness(s);

  // dark tube around the field
  ctx.fillStyle = tone(C, "#1d2026", "#05070a");
  ctx.beginPath();
  ctx.arc(cx, cy, R + 10, 0, 7);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, 7);
  ctx.clip();
  ctx.fillStyle = tone(C, "#fbf4df", "#e9dfc3");
  ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);

  const wall = tone(C, "#9a6b2f", "#8a5e28");
  const nuc = tone(C, "#6b4416", "#5c3a12");
  // inverted image: specimen point (x, y) → screen (cx − (x+ox)k, cy + (y+oy)k)
  const sx = (x: number) => cx - (x + s.ox) * k;
  const sy = (y: number) => cy + (y + s.oy) * k;
  const passes = s.focused ? [[0, 0, 1]] : [[-2.5, 0, 0.35], [2.5, 0, 0.35], [0, -2.5, 0.35], [0, 2.5, 0.35]];
  // visible specimen window
  const x0 = -s.ox - r - CW,
    x1 = -s.ox + r + CW,
    y0 = -s.oy - r - CH,
    y1 = -s.oy + r + CH;
  const r0 = Math.floor(y0 / CH),
    r1 = Math.ceil(y1 / CH);
  for (const [dx, dy, a] of passes) {
    ctx.globalAlpha = a;
    for (let row = r0; row <= r1; row++) {
      const shift = row % 2 ? 0.5 : 0;
      const c0 = Math.floor(x0 / CW - shift) - 1,
        c1 = Math.ceil(x1 / CW - shift) + 1;
      for (let col = c0; col <= c1; col++) {
        const left = (col + shift) * CW,
          bottom = row * CH;
        const X = sx(left + CW),
          Y = sy(bottom);
        const w = CW * k,
          h = CH * k;
        const isT = col === TARGET.c && row === TARGET.r;
        ctx.lineWidth = Math.max(1, Math.min(3, k * 0.35));
        ctx.strokeStyle = isT ? C.red : wall;
        if (isT) {
          ctx.fillStyle = alpha(C.red, 0.14);
          ctx.fillRect(X + dx, Y + dy, w, h);
        }
        ctx.strokeRect(X + dx, Y + dy, w, h);
        // nucleus near one end of each cell
        const nx = sx(left + CW * (0.28 + 0.44 * (((col * 7 + row * 3) % 5) / 4))) + dx,
          ny = sy(bottom + CH * 0.5) + dy;
        ctx.fillStyle = isT ? C.red : nuc;
        ctx.beginPath();
        ctx.ellipse(nx, ny, Math.max(1.2, CH * 0.16 * k), Math.max(1, CH * 0.13 * k), 0, 0, 7);
        ctx.fill();
      }
    }
  }
  ctx.globalAlpha = 1;
  // darkness of the field
  ctx.fillStyle = `rgba(0,0,0,${(1 - bright) * 0.72})`;
  ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  ctx.restore();

  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, 7);
  ctx.stroke();

  txt(`${s.eye}× 目镜 · ${s.obj}× 物镜 = ${mag(s)} 倍`, 12, 16, C.ink, "left", "600 13px " + FF);
  if (!s.focused) txt("物像模糊：调准焦螺旋", W - 12, 16, C.red, "right", "600 13px " + FF);
  const p = targetInView(s);
  if (Math.hypot(p.x, p.y) > 1) txt("目标细胞跑出视野了", W - 12, H - 14, C.red, "right", "600 13px " + FF);
}

export type ScopeHandle = { set: (s: Partial<Scope>) => void };

export function ScopeSim({ ref }: { ref?: React.Ref<ScopeHandle> }) {
  const [s, setS] = React.useState<Scope>(START);
  const [msg, setMsg] = React.useState<string | null>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, s), [s]);
  React.useImperativeHandle(ref, () => ({
    set(p) {
      setS({ ...START, ...p });
      setMsg(null);
      bringIntoView(rootRef.current);
    },
  }));
  const r = fieldR(s);
  const step = r * 0.22;
  // move the slide (specimen) by (dx, dy) in specimen units; image moves the other way
  const move = (dx: number, dy: number) => (setS({ ...s, ox: s.ox + dx, oy: s.oy + dy }), setMsg(null));
  const setObj = (obj: Obj) => {
    if (obj === s.obj) return;
    setS({ ...s, obj, focused: false });
    setMsg(obj === 40 ? "转动转换器换上高倍物镜。视野变小、变暗，物像也不清楚了。" : "换回低倍物镜。");
  };
  const coarse = () => {
    if (s.obj === 40) return setMsg("高倍镜下不能调粗准焦螺旋：镜筒升降太大，可能压碎装片、损坏镜头。改用细准焦螺旋。");
    setS({ ...s, focused: true });
    setMsg("低倍镜下用粗准焦螺旋找到物像，再用细准焦螺旋调清楚。");
  };
  const fine = () => (setS({ ...s, focused: true }), setMsg(null));
  const visible = (() => {
    // rough count of whole cells whose centres are inside the field
    let n = 0;
    const R = r;
    const r0 = Math.floor((-s.oy - R) / CH),
      r1 = Math.ceil((-s.oy + R) / CH);
    for (let row = r0; row <= r1; row++) {
      const shift = row % 2 ? 0.5 : 0;
      const c0 = Math.floor((-s.ox - R) / CW - shift) - 1,
        c1 = Math.ceil((-s.ox + R) / CW - shift) + 1;
      for (let col = c0; col <= c1; col++) {
        const c = cellCenter(col, row);
        if (Math.hypot(c.x + s.ox, c.y + s.oy) < R) n++;
      }
    }
    return n;
  })();
  const b = brightness(s);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(320px,38vw,440px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`显微镜视野：放大 ${mag(s)} 倍，目标细胞在${whereIs(s)}`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">洋葱鳞片叶外表皮细胞。红框是要观察的目标细胞。显微镜成的是倒像：装片往哪边移，物像就往相反方向移。</p>
      </div>
      <div className="grid content-start gap-3">
        <div className="grid grid-cols-2 gap-3">
          <Seg label="目镜" value={s.eye} options={[5, 10, 16].map((v) => ({ value: v as Eye, label: `${v}×` }))} onChange={(eye) => setS({ ...s, eye })} />
          <Seg label="物镜（转换器）" value={s.obj} options={[10, 40].map((v) => ({ value: v as Obj, label: `${v}×` }))} onChange={setObj} />
        </div>
        <div>
          <div className="mb-1 text-[15px]">移动装片</div>
          <div className="grid w-[168px] grid-cols-3 gap-1">
            <span />
            <Button variant="outline" size="sm" onClick={() => move(0, step)} aria-label="装片向上移">
              ↑
            </Button>
            <span />
            <Button variant="outline" size="sm" onClick={() => move(-step, 0)} aria-label="装片向左移">
              ←
            </Button>
            <Button variant="ghost" size="sm" onClick={() => (setS({ ...s, ox: START.ox, oy: START.oy }), setMsg(null))} aria-label="装片放回原处">
              ·
            </Button>
            <Button variant="outline" size="sm" onClick={() => move(step, 0)} aria-label="装片向右移">
              →
            </Button>
            <span />
            <Button variant="outline" size="sm" onClick={() => move(0, -step)} aria-label="装片向下移">
              ↓
            </Button>
            <span />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={coarse}>
            粗准焦螺旋
          </Button>
          <Button variant="outline" size="sm" onClick={fine}>
            细准焦螺旋
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Seg label="光圈" value={s.bigStop ? 1 : 0} options={[{ value: 0, label: "小" }, { value: 1, label: "大" }]} onChange={(v) => setS({ ...s, bigStop: v === 1 })} />
          <Seg label="反光镜" value={s.concave ? 1 : 0} options={[{ value: 0, label: "平面镜" }, { value: 1, label: "凹面镜" }]} onChange={(v) => setS({ ...s, concave: v === 1 })} />
        </div>
        <Readout
          cells={[
            { label: "放大倍数", value: `${mag(s)}`, tone: "red" },
            { label: "视野内细胞（约）", value: String(visible) },
            { label: "亮度", value: `${Math.round(b * 100)}%`, tone: "blue" },
          ]}
        />
        <p className="text-sm">
          目标细胞在：<b>{whereIs(s)}</b>
        </p>
        {msg && (
          <p aria-live="polite" className="text-sm text-carmine">
            {msg}
          </p>
        )}
      </div>
    </div>
  );
}
