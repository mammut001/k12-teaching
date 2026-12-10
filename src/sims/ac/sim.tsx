"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { curve, graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

type AMode = "generator" | "transformer" | "transmission";
export type ACfg = { N: number; B: number; S: number; w: number; n1: number; n2: number; RL: number; P: number; U: number; r: number };
const U1 = 220;

function drawGen(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: ACfg, t: number) {
  const { txt, seg } = makePen(ctx, C);
  const Em = c.N * c.B * c.S * c.w;
  const slow = 2 / c.w; // show one turn in ~π seconds regardless of ω
  const th = c.w * slow * t; // display angle
  const narrow = W < 640;
  const k = narrow ? 0.75 : 1;
  const cx = narrow ? W / 2 : W * 0.22,
    cy = narrow ? H * 0.2 : H * 0.3,
    mw = 60 * k;
  // magnet poles
  ctx.fillStyle = C.red;
  ctx.fillRect(cx - 150 * k, cy - 50, 40 * k, 100);
  ctx.fillStyle = C.blue;
  ctx.fillRect(cx + 110 * k, cy - 50, 40 * k, 100);
  ctx.fillStyle = "#fff";
  ctx.font = "700 16px " + FF;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("N", cx - 130 * k, cy);
  ctx.fillText("S", cx + 130 * k, cy);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 5]);
  for (const dy of [-30, 0, 30]) seg(cx - 108 * k, cy + dy, cx + 108 * k, cy + dy);
  ctx.setLineDash([]);
  // coil seen from above the axis: width shrinks with cos(θ) (θ = 0: coil plane ⟂ B, the neutral plane)
  const half = mw * Math.abs(Math.sin(th + Math.PI / 2));
  ctx.strokeStyle = "#b87333";
  ctx.lineWidth = 3;
  ctx.strokeRect(cx - half, cy - 44, 2 * half, 88);
  seg(cx, cy - 60, cx, cy + 60);
  txt(Math.abs(Math.cos(th)) > 0.97 ? "中性面：磁通量最大，e = 0" : Math.abs(Math.sin(th)) > 0.97 ? "线圈平面与磁场平行：e 最大" : "", cx, cy + (narrow ? 62 : 76), C.ink, "center", "600 12px " + FF);
  // e–t graph
  const T = (2 * Math.PI) / c.w;
  const box = narrow ? { x: 50, y: H * 0.56, w: W - 70, h: H * 0.36 } : { x: W * 0.47, y: 26, w: W * 0.5, h: H * 0.62 };
  const Emax = Math.max(Em * 1.15, 1);
  const g = graph(ctx, C, box, [0, 2 * T], [-Emax, Emax], { xl: "t / s", yl: "e / V", xs: T / 2, ys: Emax > 200 ? 100 : Emax > 50 ? 50 : 10, title: "e = Em sin ωt" });
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2.2;
  curve(ctx, box, g.X, g.Y, (tt) => Em * Math.sin(c.w * tt), 0, 2 * T, 300);
  const tReal = ((th / c.w) % (2 * T) + 2 * T) % (2 * T);
  ctx.fillStyle = C.red;
  ctx.beginPath();
  ctx.arc(g.X(tReal), g.Y(Em * Math.sin(c.w * tReal)), 6, 0, 7);
  ctx.fill();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = C.mute;
  seg(box.x, g.Y(Em / Math.SQRT2), box.x + box.w, g.Y(Em / Math.SQRT2));
  ctx.setLineDash([]);
  txt(`有效值 ${(Em / Math.SQRT2).toFixed(1)} V`, box.x + box.w - 4, g.Y(Em / Math.SQRT2) - 9, C.mute, "right", "11px " + FF);
  txt("动画已放慢", 12, H - 14, C.mute, "left", "12px " + FF);
}

function drawTrans(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: ACfg) {
  const { txt, seg } = makePen(ctx, C);
  const cx = W / 2,
    cy = H * 0.45,
    cw = Math.min(280, W * 0.5),
    ch = 180;
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 18;
  ctx.strokeRect(cx - cw / 2, cy - ch / 2, cw, ch);
  const coil = (x: number, n: number, col: string) => {
    const loops = Math.max(2, Math.min(24, Math.round(n / 50)));
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    for (let i = 0; i < loops; i++) {
      const y = cy - ch / 2 + 20 + ((ch - 40) * i) / Math.max(1, loops - 1);
      ctx.beginPath();
      ctx.ellipse(x, y, 16, 4, 0, 0, 7);
      ctx.stroke();
    }
  };
  coil(cx - cw / 2, c.n1, C.red);
  coil(cx + cw / 2, c.n2, C.blue);
  const U2 = (U1 * c.n2) / c.n1,
    I2 = U2 / c.RL,
    I1 = (I2 * c.n2) / c.n1;
  ctx.lineWidth = 2;
  ctx.strokeStyle = C.ink;
  seg(cx - cw / 2 - 24, cy - 40, cx - cw / 2 - 80, cy - 40);
  seg(cx - cw / 2 - 24, cy + 40, cx - cw / 2 - 80, cy + 40);
  seg(cx + cw / 2 + 24, cy - 40, cx + cw / 2 + 80, cy - 40);
  seg(cx + cw / 2 + 24, cy + 40, cx + cw / 2 + 80, cy + 40);
  txt(`原线圈 n₁ = ${c.n1}`, cx - cw / 2, cy - ch / 2 - 22, C.red, "center", "600 12px " + FF);
  txt(`副线圈 n₂ = ${c.n2}`, cx + cw / 2, cy - ch / 2 - 22, C.blue, "center", "600 12px " + FF);
  txt(`U₁ = ${U1} V`, cx - cw / 2 - 52, cy, C.red, "center", "700 13px " + FF);
  txt(`U₂ = ${U2.toFixed(1)} V`, cx + cw / 2 + 52, cy, C.blue, "center", "700 13px " + FF);
  txt(`I₁ = ${I1.toFixed(3)} A`, cx - cw / 2 - 52, cy + 60, C.red, "center", "12px " + FF);
  txt(`I₂ = ${I2.toFixed(3)} A`, cx + cw / 2 + 52, cy + 60, C.blue, "center", "12px " + FF);
  txt(c.n2 > c.n1 ? "升压变压器" : c.n2 < c.n1 ? "降压变压器" : "", cx, cy, C.ink, "center", "700 14px " + FF);
  txt("理想变压器：P₁ = P₂", cx, H - 16, C.mute, "center", "12px " + FF);
}

function drawLine(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: ACfg) {
  const { txt, seg } = makePen(ctx, C);
  const I = c.P / c.U,
    loss = I * I * c.r,
    eta = Math.max(0, 1 - loss / c.P);
  const y = H * 0.35;
  ctx.fillStyle = C.panel;
  ctx.fillRect(20, y - 40, 90, 80);
  ctx.strokeStyle = C.ink;
  ctx.strokeRect(20, y - 40, 90, 80);
  txt("发电厂", 65, y, C.ink, "center", "600 13px " + FF);
  ctx.fillRect(W - 110, y - 40, 90, 80);
  ctx.strokeRect(W - 110, y - 40, 90, 80);
  txt("用户", W - 65, y, C.ink, "center", "600 13px " + FF);
  const heat = Math.min(1, loss / c.P / 0.3);
  ctx.strokeStyle = `rgba(${Math.round(80 + 175 * heat)}, ${Math.round(80 - 40 * heat)}, 60, 1)`;
  ctx.lineWidth = 3 + heat * 5;
  seg(110, y - 20, W - 110, y - 20);
  seg(110, y + 20, W - 110, y + 20);
  txt(`输电电流 I = P/U = ${I.toFixed(1)} A`, W / 2, y - 40, C.ink, "center", "600 13px " + FF);
  txt(`线路电阻 r = ${c.r} Ω`, W / 2, y + 40, C.mute, "center", "12px " + FF);
  // bars
  const bx = W * 0.2,
    bw = W * 0.6,
    by = H * 0.68;
  ctx.fillStyle = C.blue;
  ctx.fillRect(bx, by, bw * eta, 30);
  ctx.fillStyle = C.red;
  ctx.fillRect(bx + bw * eta, by, bw * (1 - eta), 30);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1;
  ctx.strokeRect(bx, by, bw, 30);
  txt(`送到用户 ${(eta * 100).toFixed(1)}%`, bx, by + 46, C.blue, "left", "600 12px " + FF);
  txt(`线路发热损失 ${((1 - eta) * 100).toFixed(1)}%`, bx + bw, by + 46, C.red, "right", "600 12px " + FF);
}

export type ACHandle = { go: (o: { mode?: AMode; c?: Partial<ACfg> }) => void };

export function ACSim({ ref }: { ref?: React.Ref<ACHandle> }) {
  const [mode, setMode] = React.useState<AMode>("generator");
  const [c, setC] = React.useState<ACfg>({ N: 100, B: 0.5, S: 0.02, w: 100 * Math.PI, n1: 1100, n2: 55, RL: 10, P: 1e5, U: 1e4, r: 10 });
  const [t, setT] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (mode !== "generator") return;
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      setT((x) => x + d);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode]);
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);
      if (mode === "generator") drawGen(ctx, W, H, C, c, t);
      else if (mode === "transformer") drawTrans(ctx, W, H, C, c);
      else drawLine(ctx, W, H, C, c);
    },
    [mode, c, t],
  );
  const set = (p: Partial<ACfg>) => setC({ ...c, ...p });
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.mode) setMode(o.mode);
      if (o.c) setC((p) => ({ ...p, ...o.c }));
      bringIntoView(rootRef.current);
    },
  }));
  const Em = c.N * c.B * c.S * c.w;
  const I = c.P / c.U;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div ref={wrapRef} className="relative h-[clamp(320px,38vw,440px)] overflow-hidden rounded-lg border bg-background">
        <canvas ref={canvasRef} role="img" aria-label="交流发电机、变压器和远距离输电" className="absolute inset-0 size-full" />
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="演示" value={mode} onChange={setMode} options={[{ value: "generator", label: "交流发电机" }, { value: "transformer", label: "变压器" }, { value: "transmission", label: "远距离输电" }]} />
        {mode === "generator" && (
          <>
            <LabeledSlider label="线圈匝数 N" ariaLabel="N" value={c.N} display={`${c.N}`} min={10} max={200} step={10} onChange={(N) => set({ N })} />
            <LabeledSlider label="磁感应强度 B" ariaLabel="B" value={c.B} display={`${c.B.toFixed(2)} T`} min={0.1} max={1} step={0.05} onChange={(B) => set({ B })} />
            <LabeledSlider label="角速度 ω" ariaLabel="w" value={c.w} display={`${(c.w / Math.PI).toFixed(0)}π rad/s`} min={20 * Math.PI} max={200 * Math.PI} step={10 * Math.PI} onChange={(w) => set({ w })} />
            <Readout
              cols={2}
              cells={[
                { label: "峰值 Em = NBSω", value: `${Em.toFixed(1)} V`, tone: "red" },
                { label: "有效值 Em/√2", value: `${(Em / Math.SQRT2).toFixed(1)} V`, tone: "blue" },
                { label: "频率 f = ω/2π", value: `${(c.w / (2 * Math.PI)).toFixed(0)} Hz` },
                { label: "线圈面积 S", value: `${c.S} m²` },
              ]}
            />
          </>
        )}
        {mode === "transformer" && (
          <>
            <LabeledSlider label="原线圈匝数 n₁" ariaLabel="n1" value={c.n1} display={`${c.n1}`} min={100} max={2200} step={50} onChange={(n1) => set({ n1 })} />
            <LabeledSlider label="副线圈匝数 n₂" ariaLabel="n2" value={c.n2} display={`${c.n2}`} min={50} max={2200} step={5} onChange={(n2) => set({ n2 })} />
            <LabeledSlider label="负载电阻 R" ariaLabel="RL" value={c.RL} display={`${c.RL} Ω`} min={2} max={100} step={2} onChange={(RL) => set({ RL })} />
            <Readout
              cols={2}
              cells={[
                { label: "U₂ = U₁n₂/n₁", value: `${((U1 * c.n2) / c.n1).toFixed(1)} V`, tone: "blue" },
                { label: "输出功率 P₂ = U₂²/R", value: `${(((U1 * c.n2) / c.n1) ** 2 / c.RL).toFixed(1)} W`, tone: "red" },
              ]}
            />
          </>
        )}
        {mode === "transmission" && (
          <>
            <Seg label="输电电压" value={c.U} onChange={(U) => set({ U })} options={[{ value: 1e3, label: "1 kV" }, { value: 1e4, label: "10 kV" }, { value: 1.1e5, label: "110 kV" }, { value: 5e5, label: "500 kV" }]} />
            <LabeledSlider label="输送功率 P" ariaLabel="P" value={c.P / 1e3} display={`${(c.P / 1e3).toFixed(0)} kW`} min={10} max={500} step={10} onChange={(P) => set({ P: P * 1e3 })} />
            <LabeledSlider label="线路电阻 r" ariaLabel="r" value={c.r} display={`${c.r} Ω`} min={1} max={30} step={1} onChange={(r) => set({ r })} />
            <Readout
              cols={2}
              cells={[
                { label: "输电电流 I = P/U", value: `${I.toFixed(2)} A`, tone: "red" },
                { label: "损失功率 I²r", value: `${(I * I * c.r).toFixed(1)} W`, tone: "blue" },
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}
