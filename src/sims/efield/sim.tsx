"use client";

import * as React from "react";

import { sci } from "@/lib/utils";

import { bringIntoView, Readout, Seg, Toggles } from "@/components/lesson/controls";
import { localPoint } from "@/components/lesson/plot";
import { useCanvas } from "@/components/lesson/use-canvas";

import { drawField, field, type FOpts, type Q } from "./draw";

export type FieldHandle = { go: (o: { preset?: string; test?: { x: number; y: number }; opt?: Partial<FOpts> }) => void };

/** Positions: x as a fraction of the width, y as a fraction of the height. */
const PRE: Record<string, Q[]> = {
  one: [{ x: 0.5, y: 0.5, q: 2 }],
  dipole: [
    { x: 0.32, y: 0.5, q: 2 },
    { x: 0.68, y: 0.5, q: -2 },
  ],
  like: [
    { x: 0.32, y: 0.5, q: 2 },
    { x: 0.68, y: 0.5, q: 2 },
  ],
  uneven: [
    { x: 0.32, y: 0.5, q: 4 },
    { x: 0.68, y: 0.5, q: -1 },
  ],
};
const Q0 = 1e-9; // test charge, C

export function EFieldSim({ ref }: { ref?: React.Ref<FieldHandle> }) {
  const [pre, setPre] = React.useState("dipole");
  const [qsF, setQs] = React.useState<Q[]>(PRE.dipole);
  const [testF, setTest] = React.useState({ x: 0.5, y: 0.3 });
  const [opt, setOpt] = React.useState<FOpts>({ lines: true, equi: false });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<number | "t" | null>(null);
  const [box, setBox] = React.useState({ w: 0, h: 0 });
  // Physics works in metres with the width = 1 m, so y is scaled by the aspect ratio.
  const hW = box.w ? box.h / box.w : 0.5;
  const qs = React.useMemo(() => qsF.map((c) => ({ ...c, y: c.y * hW })), [qsF, hW]);
  const test = React.useMemo(() => ({ x: testF.x, y: testF.y * hW }), [testF, hW]);
  const { wrapRef, canvasRef, size } = useCanvas((ctx, W, H, C) => drawField(ctx, W, H, C, qs, test, opt), [qs, test, opt]);
  if (size.w !== box.w || size.h !== box.h) setBox(size);

  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.preset) {
        setPre(o.preset);
        setQs(PRE[o.preset]);
      }
      if (o.test) setTest({ x: o.test.x, y: o.test.y });
      if (o.opt) setOpt((p) => ({ ...p, ...o.opt }));
      bringIntoView(rootRef.current);
    },
  }));

  function down(e: React.PointerEvent<HTMLCanvasElement>) {
    const p = localPoint(e, e.currentTarget),
      s = size.w;
    const dT = Math.hypot(p.x - test.x * s, p.y - test.y * s);
    let best: number | "t" | null = dT < 22 ? "t" : null,
      bd = dT;
    qs.forEach((c, i) => {
      const d = Math.hypot(p.x - c.x * s, p.y - c.y * s);
      if (d < 24 && d < bd) {
        best = i;
        bd = d;
      }
    });
    if (best !== null) {
      drag.current = best;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  }
  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    if (drag.current === null) return;
    const p = localPoint(e, e.currentTarget),
      s = size.w;
    const x = Math.max(0.02, Math.min(0.98, p.x / s)),
      y = Math.max(0.03, Math.min(0.97, p.y / size.h));
    if (drag.current === "t") setTest({ x, y });
    else {
      const i = drag.current;
      setQs((q) => q.map((c, j) => (j === i ? { ...c, x, y } : c)));
    }
  }

  const f = field(qs, test.x, test.y);
  const r1 = Math.hypot(test.x - qs[0].x, test.y - qs[0].y);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(320px,40vw,480px)] overflow-hidden rounded-lg border bg-background">
          <canvas
            ref={canvasRef}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
            role="img"
            aria-label="点电荷的电场线和等势线，可拖动电荷和试探电荷"
            className="absolute inset-0 size-full touch-none"
          />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">画面宽 1 m。黑线是电场线，箭头指向场强方向；灰色虚线是等势线。红色箭头是试探电荷 q = +1 nC 受到的电场力（长度按对数缩放）。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="电荷分布"
          value={pre}
          onChange={(k) => {
            setPre(k);
            setQs(PRE[k]);
          }}
          options={[
            { value: "one", label: "单个正电荷" },
            { value: "dipole", label: "等量异种" },
            { value: "like", label: "等量同种" },
            { value: "uneven", label: "+4 与 −1" },
          ]}
        />
        <Toggles value={opt} onChange={(k, on) => setOpt({ ...opt, [k]: on })} items={[{ key: "lines", label: "电场线" }, { key: "equi", label: "等势线" }]} />
        <Readout
          cols={2}
          cells={[
            { label: "q 处场强 E", value: `${sci(f.E)} N/C`, tone: "red" },
            { label: "q 受力 F = qE", value: `${sci(f.E * Q0 * 1000)} mN` },
            { label: "q 处电势 φ", value: `${Math.abs(f.V) < 1e-3 ? "0" : sci(f.V)} V` },
            { label: "q 到第一个电荷", value: `${r1.toFixed(3)} m` },
          ]}
        />
      </div>
    </div>
  );
}
