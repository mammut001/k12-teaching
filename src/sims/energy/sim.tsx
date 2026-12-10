"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import { useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { drawEnergy, type ELang } from "./draw";
import { gOf, step, TRACKS, type EState } from "./model";

export type EnergyHandle = { go: (o: { track?: string; x0?: number; mu?: number; m?: number }) => void };

export function EnergySim({ ref, lang = "zh" }: { ref?: React.Ref<EnergyHandle>; lang?: ELang }) {
  const zh = lang === "zh";
  const g = gOf(lang);
  const [tid, setTid] = React.useState("bowl");
  const [x0, setX0] = React.useState(0.6);
  const [mu, setMu] = React.useState(0);
  const [m, setM] = React.useState(2);
  const [run, setRun] = React.useState(true);
  const tr = TRACKS.find((t) => t.id === tid)!;
  const E0 = m * g * tr.y(x0);
  const [s, setS] = React.useState<EState>({ x: x0, dir: 1, v: 0, Q: 0, stopped: false });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const live = React.useRef({ tr, E0, m, mu, g });
  React.useEffect(() => {
    live.current = { tr, E0, m, mu, g };
  }, [tr, E0, m, mu, g]);

  const reset = React.useCallback((nx: number) => {
    setS({ x: nx, dir: 1, v: 0, Q: 0, stopped: false });
  }, []);

  React.useEffect(() => {
    if (!run) return;
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const d = Math.min(0.04, (now - last) / 1000);
      last = now;
      const L = live.current;
      setS((prev) => step(L.tr, prev, L.E0, L.m, L.mu, d, L.g));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);

  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => drawEnergy(ctx, W, H, C, tr, s, E0, m, lang), [tr, s, E0, m, lang]);

  React.useImperativeHandle(ref, () => ({
    go(o) {
      const nt = o.track ?? tid,
        nx = o.x0 ?? x0;
      setTid(nt);
      setX0(nx);
      if (o.mu !== undefined) setMu(o.mu);
      if (o.m !== undefined) setM(o.m);
      reset(nx);
      setRun(true);
      bringIntoView(rootRef.current);
    },
  }));

  const h = tr.y(s.x),
    Ep = m * g * h,
    Ek = Math.max(0, E0 - s.Q - Ep);
  const J = "J";

  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(320px,40vw,460px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={zh ? "沿轨道滑动的小物块和它的动能、势能、内能条" : "A block sliding on a track with bars for kinetic, potential and thermal energy"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {zh
            ? "g 取 10 m/s²，以轨道最低处为零势能面。没有摩擦时只有重力做功，机械能守恒；有摩擦时，减少的机械能全部变成内能，总能量不变。"
            : "g = 9.81 m s⁻²; GPE is measured from the lowest point of the track. With no friction, KE + GPE stays constant. With friction, the energy lost becomes thermal energy and the total stays the same."}
        </p>
      </div>
      <div className="grid content-start gap-3">
        <div className="flex gap-2">
          <Button variant="fire" size="lg" className="flex-[2]" onClick={() => setRun(!run)}>
            {run ? (zh ? "暂停" : "Pause") : zh ? "继续" : "Play"}
          </Button>
          <Button variant="outline" size="lg" className="flex-1" onClick={() => reset(x0)}>
            {zh ? "重新释放" : "Release again"}
          </Button>
        </div>
        <Seg label={zh ? "轨道" : "Track"} value={tid} onChange={(t) => { setTid(t); const nx = t === "hill" ? 0.3 : 0.6; setX0(nx); reset(nx); }} options={TRACKS.map((t) => ({ value: t.id, label: zh ? t.zh : t.en }))} />
        <LabeledSlider label={zh ? "释放位置" : "release point"} ariaLabel="x0" value={x0} display={`${zh ? "高度" : "height"} ${tr.y(x0).toFixed(2)} m`} min={0.1} max={tid === "hill" ? 2.8 : 4.8} step={0.05} onChange={(x) => { setX0(x); reset(x); }} />
        <LabeledSlider label={zh ? "质量 m" : "mass m"} ariaLabel="m" value={m} display={`${m} kg`} min={1} max={5} step={1} onChange={(x) => { setM(x); reset(x0); }} />
        <Seg
          label={zh ? "摩擦" : "Friction"}
          value={mu}
          onChange={(x) => { setMu(x); reset(x0); }}
          options={[
            { value: 0, label: zh ? "光滑" : "None" },
            { value: 0.03, label: zh ? "μ = 0.03" : "a little" },
            { value: 0.1, label: zh ? "μ = 0.1" : "more" },
          ]}
        />
        <Readout
          cols={2}
          cells={[
            { label: zh ? "高度 h" : "height h", value: `${h.toFixed(2)} m` },
            { label: zh ? "速率 v" : "speed v", value: `${s.v.toFixed(2)} ${zh ? "m/s" : "m s⁻¹"}`, tone: "red" },
            { label: zh ? "动能 ½mv²" : "KE = ½mv²", value: `${Ek.toFixed(1)} ${J}`, tone: "red" },
            { label: zh ? "重力势能 mgh" : "GPE = mgh", value: `${Ep.toFixed(1)} ${J}`, tone: "blue" },
            { label: zh ? "内能（摩擦生热）" : "thermal energy", value: `${s.Q.toFixed(1)} ${J}` },
            { label: zh ? "机械能" : "KE + GPE", value: `${(Ek + Ep).toFixed(1)} ${J}` },
          ]}
        />
        <p className="text-sm">{s.stopped ? (zh ? "物块停下了：减少的机械能都变成了内能。" : "The block has stopped: the mechanical energy lost has become thermal energy.") : ""}</p>
      </div>
    </div>
  );
}
