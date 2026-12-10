"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout } from "@/components/lesson/controls";
import { useCanvas } from "@/components/lesson/use-canvas";

import { drawBeam, moments, type Beam } from "./draw";

export type BeamHandle = { go: (b: Partial<Beam>) => void };

export function MomentsSim({ ref }: { ref?: React.Ref<BeamHandle> }) {
  const [b, setB] = React.useState<Beam>({ p: 0, Wb: 0, w1: 4, x1: -0.5, w2: 6, x2: 0.5 });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => drawBeam(ctx, W, H, C, b), [b]);
  React.useImperativeHandle(ref, () => ({
    go(nb) {
      setB((p) => ({ ...p, ...nb }));
      bringIntoView(rootRef.current);
    },
  }));
  const M = moments(b);
  const set = (k: keyof Beam) => (v: number) => setB({ ...b, [k]: v });
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(300px,36vw,420px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="A beam on a pivot with two hanging loads" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          A 2.0 m beam with marks every 0.25 m. Distances shown above each load are measured from the pivot. The tilt only shows which way the beam would turn.
        </p>
      </div>
      <div className="grid content-start gap-2">
        <LabeledSlider label="W₁ (blue)" ariaLabel="W1" value={b.w1} display={`${b.w1} N`} min={0} max={60} step={1} onChange={set("w1")} />
        <LabeledSlider label="W₁ position" ariaLabel="x1" value={b.x1} display={`${b.x1.toFixed(2)} m`} min={-1} max={1} step={0.05} onChange={set("x1")} />
        <LabeledSlider label="W₂ (red)" ariaLabel="W2" value={b.w2} display={`${b.w2} N`} min={0} max={60} step={1} onChange={set("w2")} />
        <LabeledSlider label="W₂ position" ariaLabel="x2" value={b.x2} display={`${b.x2.toFixed(2)} m`} min={-1} max={1} step={0.05} onChange={set("x2")} />
        <LabeledSlider label="pivot position" ariaLabel="pivot" value={b.p} display={`${b.p.toFixed(2)} m`} min={-0.75} max={0.75} step={0.05} onChange={set("p")} />
        <LabeledSlider label="beam weight" ariaLabel="beam weight" value={b.Wb} display={`${b.Wb} N`} min={0} max={40} step={1} onChange={set("Wb")} />
        <Readout
          cols={2}
          cells={[
            { label: "clockwise moments", value: `${M.cw.toFixed(2)} N m`, tone: "red" },
            { label: "anticlockwise moments", value: `${M.acw.toFixed(2)} N m`, tone: "blue" },
            { label: "net moment", value: `${M.net.toFixed(2)} N m` },
            { label: "pivot force (if balanced)", value: `${M.pivotForce.toFixed(0)} N` },
          ]}
        />
      </div>
    </div>
  );
}
