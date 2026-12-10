"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import { useCanvas } from "@/components/lesson/use-canvas";

import { drawCircuit, type CLang } from "./draw";
import { fmtR, solve, type Circ, type Mode } from "./model";

const fit = (m: Mode, p: Circ): Circ =>
  m === "divider"
    ? { ...p, R1: p.R1 < 1000 ? 10000 : p.R1, R2: p.R2 < 1000 ? 10000 : p.R2 }
    : { ...p, R1: p.R1 > 100 ? 10 : p.R1, R2: p.R2 > 100 ? 20 : p.R2 };

export type CircuitHandle = { go: (o: { mode?: Mode; c?: Partial<Circ> }) => void };

export function CircuitSim({ ref, lang = "zh", modes = ["series", "parallel", "divider", "emf"] }: { ref?: React.Ref<CircuitHandle>; lang?: CLang; modes?: Mode[] }) {
  const zh = lang === "zh";
  const [mode, setMode] = React.useState<Mode>(modes[0]);
  const [c, setC] = React.useState<Circ>(() => fit(modes[0], { E: 6, R1: 10, R2: 20, r: 1, R: 5, sensor: "ldr", light: 0.5, temp: 25 }));
  const [phase, setPhase] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase((p) => p + d);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => drawCircuit(ctx, W, H, C, mode, c, phase, lang), [mode, c, phase, lang]);
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.mode) setMode(o.mode);
      setC((p) => ({ ...fit(o.mode ?? mode, p), ...o.c }));
      bringIntoView(rootRef.current);
    },
  }));
  const changeMode = (m: Mode) => {
    setMode(m);
    setC((p) => fit(m, p));
  };
  const r = solve(mode, c);
  const set = (k: keyof Circ) => (v: number) => setC({ ...c, [k]: v });
  const A = (x: number) => (x >= 0.1 ? `${x.toFixed(3)} A` : `${(x * 1000).toFixed(2)} mA`);
  const labels: Record<Mode, string> = zh
    ? { series: "串联", parallel: "并联", divider: "分压与传感器", emf: "电动势与内阻" }
    : { series: "Series", parallel: "Parallel", divider: "Potential divider", emf: "e.m.f. and internal resistance" };

  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(280px,34vw,400px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={zh ? "电路图，红点表示电流方向和快慢" : "Circuit diagram; red dots show the direction and size of the current"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {zh ? "红点沿电流方向（从电源正极出发）流动，电流越大流得越快。电表视为理想电表。" : "Red dots move in the direction of conventional current; faster means a larger current. Meters are ideal."}
        </p>
      </div>
      <div className="grid content-start gap-2.5">
        {modes.length > 1 && <Seg label={zh ? "电路" : "Circuit"} value={mode} onChange={changeMode} options={modes.map((m) => ({ value: m, label: labels[m] }))} />}
        <LabeledSlider label={zh ? "电源电动势 E" : "e.m.f. ε"} ariaLabel="E" value={c.E} display={`${c.E} V`} min={1} max={12} step={0.5} onChange={set("E")} />
        {mode === "emf" ? (
          <>
            <LabeledSlider label={zh ? "内阻 r" : "internal resistance r"} ariaLabel="r" value={c.r} display={`${c.r} Ω`} min={0.5} max={5} step={0.5} onChange={set("r")} />
            <LabeledSlider label={zh ? "滑动变阻器 R" : "variable resistor R"} ariaLabel="R" value={c.R} display={`${c.R} Ω`} min={0} max={30} step={0.5} onChange={set("R")} />
            <Readout
              cols={2}
              cells={[
                { label: zh ? "电流 I = E/(R+r)" : "current I = ε/(R+r)", value: A(r.I), tone: "red" },
                { label: zh ? "路端电压 U = E − Ir" : "terminal p.d. V = ε − Ir", value: `${r.V1.toFixed(2)} V`, tone: "blue" },
                { label: zh ? "内电压 Ir" : "lost volts Ir", value: `${r.V2.toFixed(2)} V` },
                { label: zh ? "输出功率 I²R" : "power to R", value: `${(r.Pout ?? 0).toFixed(2)} W` },
                { label: zh ? "效率 U/E" : "efficiency", value: `${((r.eta ?? 0) * 100).toFixed(0)}%` },
                { label: zh ? "R = r 时输出最大" : "max power when R = r", value: `${((c.E * c.E) / (4 * c.r)).toFixed(2)} W` },
              ]}
            />
          </>
        ) : (
          <>
            <LabeledSlider label="R₁" ariaLabel="R1" value={c.R1} display={fmtR(c.R1)} min={mode === "divider" ? 1000 : 1} max={mode === "divider" ? 20000 : 100} step={mode === "divider" ? 500 : 1} onChange={set("R1")} />
            {mode === "divider" ? (
              <>
                <Seg
                  label={zh ? "下面那个电阻" : "Lower component"}
                  value={c.sensor}
                  onChange={(sensor) => setC({ ...c, sensor })}
                  options={[
                    { value: "fixed", label: zh ? "定值电阻" : "fixed" },
                    { value: "ldr", label: zh ? "光敏电阻" : "LDR" },
                    { value: "ntc", label: zh ? "热敏电阻" : "thermistor" },
                  ]}
                />
                {c.sensor === "fixed" && <LabeledSlider label="R₂" ariaLabel="R2" value={c.R2} display={fmtR(c.R2)} min={1000} max={20000} step={500} onChange={set("R2")} />}
                {c.sensor === "ldr" && <LabeledSlider label={zh ? "光照强度" : "light level"} ariaLabel="light" value={c.light} display={`${Math.round(c.light * 100)}%`} min={0} max={1} step={0.01} onChange={set("light")} />}
                {c.sensor === "ntc" && <LabeledSlider label={zh ? "温度" : "temperature"} ariaLabel="temperature" value={c.temp} display={`${c.temp} °C`} min={0} max={100} step={1} onChange={set("temp")} />}
              </>
            ) : (
              <LabeledSlider label="R₂" ariaLabel="R2" value={c.R2} display={fmtR(c.R2)} min={1} max={100} step={1} onChange={set("R2")} />
            )}
            <Readout
              cols={2}
              cells={[
                { label: zh ? "总电阻" : "total resistance", value: fmtR(r.Rt) },
                { label: zh ? "干路电流" : "current from cell", value: A(r.I), tone: "red" },
                { label: mode === "parallel" ? "I₁" : "V₁", value: mode === "parallel" ? A(r.I1) : `${r.V1.toFixed(2)} V`, tone: mode === "parallel" ? "red" : "blue" },
                { label: mode === "parallel" ? "I₂" : mode === "divider" ? (zh ? "输出电压" : <>V<sub>out</sub></>) : "V₂", value: mode === "parallel" ? A(r.I2) : `${r.V2.toFixed(2)} V`, tone: mode === "parallel" ? "red" : "blue" },
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}
