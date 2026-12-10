"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import { useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { drawCannon, drawCompare } from "./draw";
import { cannon, circT, circV, escV, GM, RE } from "./model";

type Mode = "cannon" | "compare";
export type OrbitHandle = { go: (o: { mode?: Mode; v?: number; r1?: number; r2?: number }) => void };

export function OrbitSim({ ref }: { ref?: React.Ref<OrbitHandle> }) {
  const [mode, setMode] = React.useState<Mode>("cannon");
  const [v, setV] = React.useState(7900);
  const [prog, setProg] = React.useState(1);
  const [r1, setR1] = React.useState(1.2);
  const [r2, setR2] = React.useState(4);
  const [clock, setClock] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const path = React.useMemo(() => cannon(v), [v]);

  // cannon: animate the shot; compare: keep satellites moving
  const progRef = React.useRef(prog);
  React.useEffect(() => {
    progRef.current = prog;
  }, [prog]);
  React.useEffect(() => {
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (mode === "compare") setClock((c) => c + d);
      else if (progRef.current < 1) {
        const np = Math.min(1, progRef.current + d / 4);
        progRef.current = np;
        setProg(np);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => (mode === "cannon" ? drawCannon(ctx, W, H, C, path, prog, v) : drawCompare(ctx, W, H, C, [{ r: r1 }, { r: r2 }], clock)),
    [mode, path, prog, v, r1, r2, clock],
  );

  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.mode) setMode(o.mode);
      if (o.v !== undefined) {
        setV(o.v);
        setProg(0);
      }
      if (o.r1 !== undefined) setR1(o.r1);
      if (o.r2 !== undefined) setR2(o.r2);
      bringIntoView(rootRef.current);
    },
  }));

  const row = (r: number) => {
    const R = r * RE;
    return { v: circV(R) / 1000, T: circT(R) / 3600, a: GM / (R * R), w: (2 * Math.PI) / circT(R) };
  };
  const A = row(r1),
    B = row(r2);
  const r0 = RE * 1.03;

  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(360px,46vw,520px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={mode === "cannon" ? "牛顿大炮：从高山上水平发射的炮弹轨迹" : "两颗不同轨道高度的卫星绕地球运行"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          地球半径取 6400 km，地面 g = 9.8 m/s²（GM = gR²）。{mode === "cannon" ? "炮弹从约 200 km 高的“山顶”水平射出，不计空气阻力，轨迹由万有引力逐步算出。" : "轨道半径以地球半径 R 为单位。"}
        </p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="情景"
          value={mode}
          onChange={setMode}
          options={[
            { value: "cannon", label: "牛顿大炮：宇宙速度" },
            { value: "compare", label: "两颗卫星对比" },
          ]}
        />
        {mode === "cannon" ? (
          <>
            <LabeledSlider label="发射速度" ariaLabel="发射速度" value={v / 1000} display={`${(v / 1000).toFixed(1)} km/s`} min={4} max={12} step={0.1} onChange={(x) => { setV(x * 1000); setProg(0); }} />
            <div className="flex flex-wrap gap-1.5">
              {[
                ["5 km/s", 5000],
                ["7.8 km/s", 7790],
                ["9.5 km/s", 9500],
                ["11.2 km/s", 11200],
              ].map(([l, x]) => (
                <Button key={l} variant="pill" size="sm" aria-pressed={Math.abs(v - (x as number)) < 1} onClick={() => { setV(x as number); setProg(0); }}>
                  <span>{l}</span>
                </Button>
              ))}
            </div>
            <Readout
              cols={2}
              cells={[
                { label: "该高度的圆轨道速度", value: `${(circV(r0) / 1000).toFixed(2)} km/s` },
                { label: "该高度的逃逸速度", value: `${(escV(r0) / 1000).toFixed(2)} km/s` },
                { label: "第一宇宙速度（地面）", value: `${(circV(RE) / 1000).toFixed(2)} km/s`, tone: "red" },
                { label: "第二宇宙速度（地面）", value: `${(escV(RE) / 1000).toFixed(2)} km/s`, tone: "red" },
              ]}
            />
          </>
        ) : (
          <>
            <LabeledSlider label="A 的轨道半径" ariaLabel="A 的轨道半径" value={r1} display={`${r1.toFixed(2)} R`} min={1.02} max={8} step={0.02} onChange={setR1} />
            <LabeledSlider label="B 的轨道半径" ariaLabel="B 的轨道半径" value={r2} display={`${r2.toFixed(2)} R`} min={1.02} max={8} step={0.02} onChange={setR2} />
            <Button variant="pill" size="sm" className="w-fit" aria-pressed={Math.abs(r2 - 6.62) < 0.01} onClick={() => setR2(6.62)}>
              <span>B 设为同步卫星（约 6.6 R）</span>
            </Button>
            <Readout
              cols={2}
              cells={[
                { label: "A 线速度", value: `${A.v.toFixed(2)} km/s`, tone: "red" },
                { label: "B 线速度", value: `${B.v.toFixed(2)} km/s` },
                { label: "A 周期", value: `${A.T.toFixed(2)} h`, tone: "red" },
                { label: "B 周期", value: `${B.T.toFixed(2)} h` },
                { label: "A 向心加速度", value: `${A.a.toFixed(2)} m/s²`, tone: "red" },
                { label: "B 向心加速度", value: `${B.a.toFixed(2)} m/s²` },
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}
