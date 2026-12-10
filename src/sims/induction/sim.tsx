"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { localPoint } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

/** Magnet tip position x in [0, 1]; coil centre at 0.62. Flux ~ on-axis dipole field. */
const XC = 0.62;
const flux = (x: number, pol: 1 | -1) => pol / Math.pow(1 + ((x - XC) / 0.12) ** 2, 1.5);
type Motion = "still" | "in" | "out" | "osc" | "drag";

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, x: number, emf: number, pol: 1 | -1) {
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const L = 30,
    R = W - 30,
    X = (u: number) => L + u * (R - L),
    cy = H * 0.4;
  const ch = Math.min(H * 0.2, 80),
    rx = ch * 0.2;
  // coil
  const cx = X(XC),
    cw = (R - L) * 0.2;
  const coil = (front: boolean) => {
    ctx.strokeStyle = front ? "#b87333" : "#8a5a2b";
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const xx = cx - cw / 2 + (cw * i) / 7;
      ctx.beginPath();
      ctx.ellipse(xx, cy, rx, ch, 0, front ? -Math.PI / 2 : Math.PI / 2, front ? Math.PI / 2 : (3 * Math.PI) / 2);
      ctx.stroke();
    }
  };
  coil(false);
  // leads to galvanometer
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  const gx = cx,
    gy = H * 0.9,
    gr = Math.min(H * 0.13, 48);
  seg(cx - cw / 2, cy + ch, cx - cw / 2, gy);
  seg(cx - cw / 2, gy, gx - gr, gy);
  seg(cx + cw / 2, cy + ch, cx + cw / 2, gy);
  seg(cx + cw / 2, gy, gx + gr, gy);
  // galvanometer
  ctx.fillStyle = C.bg;
  ctx.beginPath();
  ctx.arc(gx, gy, gr, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.stroke();
  for (let k = -4; k <= 4; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 10;
    seg(gx + gr * 0.78 * Math.cos(a), gy + gr * 0.78 * Math.sin(a), gx + gr * 0.94 * Math.cos(a), gy + gr * 0.94 * Math.sin(a));
  }
  const ang = -Math.PI / 2 + Math.max(-1.35, Math.min(1.35, emf * 0.45));
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2.5;
  seg(gx, gy, gx + gr * 0.88 * Math.cos(ang), gy + gr * 0.88 * Math.sin(ang));
  txt("G", gx, gy - gr * 0.3, C.ink, "center", "700 14px " + FF);
  // magnet (bar ending at x)
  const mx = X(x),
    mw = Math.min(W * 0.3, 220),
    mh = ch * 0.7;
  const left = pol > 0 ? "S" : "N",
    right = pol > 0 ? "N" : "S";
  ctx.fillStyle = right === "N" ? C.red : C.blue;
  ctx.fillRect(mx - mw / 2, cy - mh / 2, mw / 2, mh);
  ctx.fillStyle = left === "N" ? C.red : C.blue;
  ctx.fillRect(mx - mw, cy - mh / 2, mw / 2, mh);
  ctx.fillStyle = "#fff";
  ctx.font = "700 18px " + FF;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(left, mx - mw * 0.75, cy);
  ctx.fillText(right, mx - mw * 0.25, cy);
  coil(true);
  txt("拖动磁铁，或选一种运动方式", 12, 16, C.mute, "left", "12px " + FF);
  txt(Math.abs(emf) < 0.02 ? "磁通量不变：没有感应电流" : "磁通量在变：有感应电流", 12, 36, Math.abs(emf) < 0.02 ? C.ink : C.red, "left", "600 13px " + FF);
}

export type InductionHandle = { go: (o: { motion?: Motion; speed?: number; pol?: 1 | -1 }) => void };

export function InductionSim({ ref }: { ref?: React.Ref<InductionHandle> }) {
  const [motion, setMotion] = React.useState<Motion>("osc");
  const [speed, setSpeed] = React.useState(1);
  const [pol, setPol] = React.useState<1 | -1>(1);
  const [x, setX] = React.useState(0.25);
  const [emf, setEmf] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const st = React.useRef({ x: 0.25, t: 0, motion, speed, pol, dragging: false, lastPhi: flux(0.25, 1) });
  React.useEffect(() => {
    st.current.motion = motion;
    st.current.speed = speed;
    st.current.pol = pol;
  }, [motion, speed, pol]);

  React.useEffect(() => {
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      const S = st.current;
      S.t += d;
      if (S.motion === "osc") S.x = 0.36 + 0.2 * Math.cos(S.t * 1.6 * S.speed);
      else if (S.motion === "in") S.x = Math.min(0.62, S.x + 0.15 * S.speed * d);
      else if (S.motion === "out") S.x = Math.max(0.16, S.x - 0.15 * S.speed * d);
      const phi = flux(S.x, S.pol);
      const e = d > 0 ? -(phi - S.lastPhi) / d : 0;
      S.lastPhi = phi;
      setX(S.x);
      setEmf((prev) => prev * 0.6 + e * 0.4);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const { wrapRef, canvasRef, size } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, x, emf, pol), [x, emf, pol]);
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.pol) {
        setPol(o.pol);
        st.current.lastPhi = flux(st.current.x, o.pol);
      }
      if (o.speed) setSpeed(o.speed);
      if (o.motion) {
        if (o.motion === "in") st.current.x = 0.18;
        if (o.motion === "out") st.current.x = 0.6;
        setMotion(o.motion);
      }
      bringIntoView(rootRef.current);
    },
  }));

  function onMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!st.current.dragging) return;
    const p = localPoint(e, e.currentTarget);
    st.current.x = Math.max(0.1, Math.min(0.75, (p.x - 30) / (size.w - 60)));
  }

  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(300px,36vw,420px)] overflow-hidden rounded-lg border bg-background">
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              setMotion("drag");
              st.current.motion = "drag";
              st.current.dragging = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              onMove(e);
            }}
            onPointerMove={onMove}
            onPointerUp={() => (st.current.dragging = false)}
            onPointerCancel={() => (st.current.dragging = false)}
            role="img"
            aria-label="条形磁铁插入、拔出线圈，灵敏电流计指针偏转"
            className="absolute inset-0 size-full touch-none"
          />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">线圈两端接灵敏电流计 G。指针偏转的方向代表感应电流的方向，偏转大小与磁通量变化的快慢成正比。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="磁铁的运动"
          value={motion}
          onChange={(m) => {
            if (m === "in") st.current.x = 0.18;
            if (m === "out") st.current.x = 0.6;
            setMotion(m);
          }}
          options={[
            { value: "in", label: "插入" },
            { value: "out", label: "拔出" },
            { value: "still", label: "静止" },
            { value: "osc", label: "来回插拔" },
          ]}
        />
        <LabeledSlider label="运动快慢" ariaLabel="speed" value={speed} display={`×${speed.toFixed(1)}`} min={0.3} max={3} step={0.1} onChange={setSpeed} />
        <Seg label="磁铁朝向线圈的一端" value={pol} onChange={(v) => { setPol(v); st.current.lastPhi = flux(st.current.x, v); }} options={[{ value: 1, label: "N 极" }, { value: -1, label: "S 极" }]} />
        <Readout
          cols={2}
          cells={[
            { label: "穿过线圈的磁通量（相对值）", value: flux(x, pol).toFixed(2), tone: "blue" },
            { label: "感应电流（相对值）", value: emf.toFixed(2), tone: "red" },
          ]}
        />
      </div>
    </div>
  );
}
