"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout } from "@/components/lesson/controls";
import { useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";
import { minus } from "@/lib/utils";

import { drawTape } from "./draw";
import { aFromTape, spacings, stopTime, T, type TapeParams } from "./model";

export type TapeSimHandle = { go: (p: TapeParams) => void };

export function TickerTapeSim({ ref }: { ref?: React.Ref<TapeSimHandle> }) {
  const [p, setP] = React.useState<TapeParams>({ v0: 0.3, a: 2 });
  const [prog, setProg] = React.useState(1);
  const [run, setRun] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => drawTape(ctx, W, H, C, p, prog, true), [p, prog]);

  const progRef = React.useRef(prog);
  React.useEffect(() => {
    progRef.current = prog;
  }, [prog]);
  React.useEffect(() => {
    if (!run) return;
    let last = performance.now(),
      raf = 0;
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      const np = Math.min(1, progRef.current + d / 3);
      progRef.current = np;
      setProg(np);
      if (np >= 1) setRun(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);

  React.useImperativeHandle(ref, () => ({
    go(np) {
      setP(np);
      setProg(0);
      bringIntoView(rootRef.current);
      window.setTimeout(() => setRun(true), 400);
    },
  }));

  const xs = spacings(p).map((x) => x * 100);
  const dx = xs.slice(1).map((x, i) => x - xs[i]);
  const aEst = aFromTape(spacings(p));
  const vB = (xs[0] + xs[1]) / 100 / (2 * T);
  const ts = stopTime(p);

  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[420px] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="打点计时器打出的纸带，标出计数点和间距，下方是由纸带求出的 v–t 图像" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          打点计时器每 0.02 s 打一个点。每 5 个点取一个计数点（O、A、B…），相邻计数点间隔 T = 0.1 s。纸带自动缩放到画面宽度，数字是真实间距。
        </p>
      </div>
      <div className="grid content-start gap-3">
        <div className="flex gap-2">
          <Button
            variant="fire"
            size="lg"
            className="flex-[2]"
            onClick={() => {
              setProg(0);
              setRun(true);
            }}
          >
            {run ? "打点中…" : "重新打点"}
          </Button>
        </div>
        <LabeledSlider label={<>初速度 <i>v</i><sub>0</sub></>} ariaLabel="初速度" value={p.v0} display={`${p.v0.toFixed(2)} m/s`} min={0} max={1.5} step={0.05} onChange={(v) => { setP({ ...p, v0: v }); setProg(1); }} />
        <LabeledSlider label={<>加速度 <i>a</i></>} ariaLabel="加速度" value={p.a} display={`${minus(p.a.toFixed(1))} m/s²`} min={-3} max={4} step={0.1} onChange={(v) => { setP({ ...p, a: v }); setProg(1); }} />
        <Readout
          cells={xs.map((x, i) => ({ label: <><i>x</i>{"₁₂₃₄₅₆"[i]}</>, value: `${x.toFixed(2)} cm`, tone: "blue" as const }))}
        />
        <Readout
          cols={2}
          cells={[
            { label: "相邻间距之差 Δx", value: dx.every((d) => Math.abs(d - dx[0]) < 1e-6) ? `${minus(dx[0].toFixed(2))} cm` : "不相等" },
            { label: "aT²", value: `${minus((p.a * T * T * 100).toFixed(2))} cm` },
            { label: "逐差法求 a", value: `${minus(aEst.toFixed(2))} m/s²`, tone: "red" },
            { label: "B 点速度 vB", value: `${vB.toFixed(3)} m/s` },
          ]}
        />
        <p className="text-sm leading-relaxed">
          {Number.isFinite(ts) && ts < 0.6
            ? `小车在 ${ts.toFixed(2)} s 时停下，之后的点重合在一起，Δx 不再相等。`
            : "匀变速直线运动中，相邻相等时间内的位移之差都等于 aT²。"}
        </p>
      </div>
    </div>
  );
}
