"use client";

import * as React from "react";

import { bringIntoView, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, drawMesh, fmt, lathe, proj, useOrbit, type P3, type View3 } from "../_kit";

/** Cube of edge 2, D at the origin, DA = x, DC = y, DD₁ = z. E is the midpoint of CC₁. */
export const PT: Record<string, P3> = {
  D: [0, 0, 0],
  A: [2, 0, 0],
  B: [2, 2, 0],
  C: [0, 2, 0],
  "D₁": [0, 0, 2],
  "A₁": [2, 0, 2],
  "B₁": [2, 2, 2],
  "C₁": [0, 2, 2],
  E: [0, 2, 1],
};
export const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const norm = (a: P3) => Math.hypot(...a);
const vt = (a: P3) => `(${a.map((x) => fmt(x)).join(", ")})`;
const vec = (p: string, q: string) => sub(PT[q], PT[p]);

type Plane = { name: string; pts: [string, string, string]; n: P3 };
const PL: Record<string, Plane> = {
  ABCD: { name: "平面 ABCD", pts: ["A", "B", "D"], n: [0, 0, 1] },
  A1BD: { name: "平面 A₁BD", pts: ["A₁", "B", "D"], n: [-1, 1, 1] },
  ACD1: { name: "平面 ACD₁", pts: ["A", "C", "D₁"], n: [1, 1, 1] },
};
export type Task = { kind: "ll" | "lp" | "pd"; l1: [string, string]; l2?: [string, string]; plane?: string; p?: string };
export const TASKS: Record<string, Task & { label: string }> = {
  ll1: { kind: "ll", l1: ["A₁", "B"], l2: ["B₁", "C"], label: "A₁B 与 B₁C" },
  ll2: { kind: "ll", l1: ["A", "C"], l2: ["B", "D₁"], label: "AC 与 BD₁" },
  ll3: { kind: "ll", l1: ["D₁", "E"], l2: ["A", "C"], label: "D₁E 与 AC" },
  lp1: { kind: "lp", l1: ["B", "D₁"], plane: "ABCD", label: "BD₁ 与平面 ABCD" },
  lp2: { kind: "lp", l1: ["A", "C₁"], plane: "A1BD", label: "AC₁ 与平面 A₁BD" },
  lp3: { kind: "lp", l1: ["D₁", "E"], plane: "A1BD", label: "D₁E 与平面 A₁BD" },
  pd1: { kind: "pd", l1: ["D", "C₁"], p: "C₁", plane: "A1BD", label: "C₁ 到平面 A₁BD" },
  pd2: { kind: "pd", l1: ["A", "D"], p: "D", plane: "ACD1", label: "D 到平面 ACD₁" },
  pd3: { kind: "pd", l1: ["D", "E"], p: "E", plane: "A1BD", label: "E 到平面 A₁BD" },
};

export function solve(t: Task) {
  const u = vec(...t.l1);
  if (t.kind === "ll") {
    const v = vec(...t.l2!);
    const c = Math.abs(dot(u, v)) / (norm(u) * norm(v));
    return { u, v, val: c, deg: (Math.acos(Math.min(1, c)) * 180) / Math.PI };
  }
  const n = PL[t.plane!].n;
  if (t.kind === "lp") {
    const s = Math.abs(dot(u, n)) / (norm(u) * norm(n));
    return { u, v: n, val: s, deg: (Math.asin(Math.min(1, s)) * 180) / Math.PI };
  }
  // distance: u goes from a point of the plane to P
  const d = Math.abs(dot(u, n)) / norm(n);
  return { u, v: n, val: d, deg: NaN };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, key: string, view: View3) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt, arrow } = makePen(ctx, C);
  const s = Math.min(W, H) * 0.22;
  const cx = W / 2,
    cy = H / 2 + 8;
  // world: x = DA (toward the viewer), y = DC (right), z = DD₁ (up), centred on the cube
  const M = (p: P3): P3 => [p[1] - 1, p[2] - 1, -(p[0] - 1)];
  const P = (name: string | P3) => proj(M(typeof name === "string" ? PT[name] : name), view, cx, cy, s);
  const cube = lathe(4, Math.SQRT2, Math.SQRT2, -1, 1, Math.PI / 4);
  drawMesh(ctx, C, cube, view, cx, cy, s, { fill: alpha(C.blue, 0.04) });
  const t = TASKS[key];
  // plane
  if (t.plane) {
    const pl = PL[t.plane];
    ctx.fillStyle = alpha(C.blue, 0.18);
    ctx.strokeStyle = alpha(C.blue, 0.8);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    pl.pts.forEach((q, i) => {
      const [x, y] = P(q);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // normal vector from the plane's centroid
    const g: P3 = [0, 1, 2].map((k) => pl.pts.reduce((a, q) => a + PT[q][k] / 3, 0)) as P3;
    const nn = pl.n.map((x) => x / norm(pl.n)) as P3;
    const [gx, gy] = P(g),
      [hx, hy] = P([g[0] + nn[0] * 1.1, g[1] + nn[1] * 1.1, g[2] + nn[2] * 1.1]);
    arrow(gx, gy, hx, hy, C.blue, 2.6, true);
    txt("n", hx + 8, hy - 6, C.blue, "left", "italic 700 15px " + FF);
  }
  const seg2 = (a: string, b: string, col: string) => {
    const [x1, y1] = P(a),
      [x2, y2] = P(b);
    arrow(x1, y1, x2, y2, col, 3, true);
  };
  seg2(t.l1[0], t.l1[1], C.red);
  if (t.l2) seg2(t.l2[0], t.l2[1], C.ink);
  if (t.kind === "pd" && t.plane) {
    // foot of the perpendicular
    const n = PL[t.plane].n,
      p = PT[t.p!];
    const a = PT[PL[t.plane].pts[0]];
    const k = dot(sub(p, a), n) / dot(n, n);
    const foot: P3 = [p[0] - k * n[0], p[1] - k * n[1], p[2] - k * n[2]];
    const [x1, y1] = P(p),
      [x2, y2] = P(foot);
    ctx.strokeStyle = C.red;
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(x2, y2, 4, 0, 7);
    ctx.fill();
    txt("d", (x1 + x2) / 2 + 8, (y1 + y2) / 2, C.red, "left", "italic 700 15px " + FF);
  }
  // axes from D
  const [ox, oy] = P("D");
  for (const [d, lab] of [
    [[2.9, 0, 0], "x"],
    [[0, 2.9, 0], "y"],
    [[0, 0, 2.9], "z"],
  ] as [P3, string][]) {
    const [x, y] = P(d);
    arrow(ox, oy, x, y, alpha(C.mute, 0.8), 1.2);
    txt(lab, x + 4, y - 6, C.mute, "left", "italic 13px " + FF);
  }
  for (const name of Object.keys(PT)) {
    const [x, y] = P(name);
    const hot = t.l1.includes(name) || t.l2?.includes(name) || (t.plane && PL[t.plane].pts.includes(name)) || t.p === name;
    ctx.fillStyle = hot ? C.red : C.ink;
    ctx.beginPath();
    ctx.arc(x, y, hot ? 3.5 : 2.5, 0, 7);
    ctx.fill();
    const dx = x - cx,
      dy = y - cy,
      l = Math.hypot(dx, dy) || 1;
    txt(name, x + (dx / l) * 14, y + (dy / l) * 14, hot ? C.red : C.ink, "center", (hot ? "700 " : "") + "13px " + FF);
  }
}

export type KjHandle = { show: (key: string) => void };

export function KongjianSim({ ref }: { ref?: React.Ref<KjHandle> }) {
  const [kind, setKind] = React.useState<Task["kind"]>("ll");
  const [key, setKey] = React.useState("ll1");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { view, spin, setSpin, bind } = useOrbit({ yaw: -0.55, pitch: 0.38 });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, key, view), [key, view]);
  React.useImperativeHandle(ref, () => ({
    show(k) {
      setKind(TASKS[k].kind);
      setKey(k);
      bringIntoView(rootRef.current);
    },
  }));
  const t = TASKS[key];
  const r = solve(t);
  const keys = Object.keys(TASKS).filter((k) => TASKS[k].kind === kind);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_350px]">
      <div>
        <div ref={wrapRef} {...bind} className="relative h-[clamp(340px,36vw,440px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`棱长为 2 的正方体中：${t.label}`} className="absolute inset-0 size-full" />
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 text-[13px] text-muted-foreground">
          <span>棱长为 2，D 为原点。E 是 CC₁ 的中点。拖动画面旋转。</span>
          <button className="underline" onClick={() => setSpin(!spin)}>
            {spin ? "停止旋转" : "自动旋转"}
          </button>
        </div>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="求什么"
          value={kind}
          onChange={(k) => {
            setKind(k);
            setKey(Object.keys(TASKS).find((x) => TASKS[x].kind === k)!);
          }}
          options={[
            { value: "ll", label: "异面直线所成角" },
            { value: "lp", label: "线面角" },
            { value: "pd", label: "点到平面距离" },
          ]}
        />
        <Seg value={key} onChange={setKey} options={keys.map((k) => ({ value: k, label: TASKS[k].label }))} />
        <div className="rounded-lg bg-panel p-3 text-[15px] leading-relaxed">
          {t.kind === "ll" ? (
            <>
              方向向量：u = {vt(r.u)}，v = {vt(r.v)}
              <br />
              cos θ = |u·v| / (|u||v|) = {fmt(Math.abs(dot(r.u, r.v)))} / ({fmt(norm(r.u), 3)} × {fmt(norm(r.v), 3)}) = {fmt(r.val, 3)}
              <br />
              所成角 θ ≈ <b className="text-carmine">{fmt(r.deg, 1)}°</b>
            </>
          ) : t.kind === "lp" ? (
            <>
              方向向量 u = {vt(r.u)}，法向量 n = {vt(r.v)}
              <br />
              sin θ = |cos⟨u, n⟩| = {fmt(Math.abs(dot(r.u, r.v)))} / ({fmt(norm(r.u), 3)} × {fmt(norm(r.v), 3)}) = {fmt(r.val, 3)}
              <br />
              线面角 θ ≈ <b className="text-carmine">{fmt(r.deg, 1)}°</b>
            </>
          ) : (
            <>
              平面内一点到 {t.p} 的向量 = {vt(r.u)}，法向量 n = {vt(r.v)}
              <br />d = |{vt(r.u)} · n| / |n| = {fmt(Math.abs(dot(r.u, r.v)))} / {fmt(norm(r.v), 3)}
              <br />
              距离 d ≈ <b className="text-carmine">{fmt(r.val, 3)}</b>
            </>
          )}
        </div>
        {t.plane && (
          <p className="text-sm text-muted-foreground">
            求法向量：设 n = (x, y, z)，让它与平面内两个不共线向量的数量积都为 0，解出一组非零解。
          </p>
        )}
      </div>
    </div>
  );
}

