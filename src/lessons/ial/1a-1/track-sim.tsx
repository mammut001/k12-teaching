"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg, Toggles } from "@/components/lesson/controls";
import { useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { accel, dirText, drawTrack, LAP, onBend, pos, type TrackOpts } from "./track";

export type TrackSimHandle = { go: (d: number, o?: Partial<TrackOpts>, v?: number) => void };

const f1 = (x: number) => x.toFixed(1);
const f2 = (x: number) => x.toFixed(2);

export function TrackSim({ ref }: { ref?: React.Ref<TrackSimHandle> }) {
  const [d, setD] = React.useState(200);
  const [v, setV] = React.useState(8);
  const [run, setRun] = React.useState(false);
  const [ff, setFf] = React.useState(5);
  const [opt, setOpt] = React.useState<TrackOpts>({ s: true, c: false, v: true, dv: false });
  const rootRef = React.useRef<HTMLDivElement>(null);

  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => drawTrack(ctx, W, H, C, d, v, opt), [d, v, opt]);

  const dRef = React.useRef(d);
  React.useEffect(() => {
    dRef.current = d;
  }, [d]);
  const live = React.useRef({ v, ff });
  React.useEffect(() => {
    live.current = { v, ff };
  }, [v, ff]);
  React.useEffect(() => {
    if (!run) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const nd = Math.min(LAP, dRef.current + live.current.v * dt * live.current.ff);
      dRef.current = nd;
      setD(nd);
      if (nd >= LAP) setRun(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);

  React.useImperativeHandle(ref, () => ({
    go(nd, o, nv) {
      setRun(false);
      if (nv) setV(nv);
      setD(nd);
      if (o) setOpt((prev) => ({ ...prev, ...o }));
      bringIntoView(rootRef.current);
    },
  }));

  const dd = Math.min(d, LAP);
  const t = dd / v;
  const q = pos(dd);
  const sm = Math.hypot(q.x, q.y);
  const A = accel(dd, v);
  let note: string;
  if (dd >= LAP)
    note = `跑完一圈：路程 400 m，但回到了起点，位移为 0，所以平均速度为 0；平均速率仍是 ${f1(v)} m s⁻¹。`;
  else if (dd <= 0) note = "按“播放”开始，或拖动时间滑块。";
  else if (onBend(dd))
    note = `弯道上：速率一直是 ${f1(v)} m s⁻¹，但速度方向在变，所以有加速度（约 ${f2(A.a)} m s⁻²）。打开“速度三角形”看 Δv。`;
  else
    note =
      "直道上匀速：速度的大小和方向都不变，加速度为 0。" +
      (dd > 100 ? " 注意平均速率和平均速度已经不相等了。" : " 此时路程等于位移大小。");

  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(250px,40vw,520px)] overflow-hidden rounded-lg border bg-background">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="俯视的 400 米跑道，跑者从起点逆时针跑，画出路程、位移箭头和速度箭头"
            className="absolute inset-0 size-full"
          />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          简化跑道：两条直道各 100 m，两个半圆弯道各 100 m（半径 ≈ 31.8 m），逆时针跑，上方为北。蓝色是位移 <i>s</i>
          ，红色是速度 <i>v</i>。速度三角形：<i>v</i>₁ 是此刻的速度，<i>v</i>₂ 是 2 s 后的速度，黑色 Δ<i>v</i> = <i>v</i>₂ −{" "}
          <i>v</i>₁。
        </p>
      </div>
      <div className="grid content-start gap-3">
        <div className="flex gap-2">
          <Button
            variant="fire"
            size="lg"
            className="flex-[2]"
            onClick={() => {
              if (run) return setRun(false);
              if (dd >= LAP) setD(0);
              setRun(true);
            }}
          >
            {run ? "暂停" : dd >= LAP ? "再跑一圈" : "播放"}
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="flex-1"
            onClick={() => {
              setRun(false);
              setD(0);
            }}
          >
            回到起点
          </Button>
        </div>
        <LabeledSlider
          label={
            <>
              时间 <i>t</i>
            </>
          }
          ariaLabel="时间"
          value={t}
          display={`${f1(t)} s`}
          min={0}
          max={+(LAP / v).toFixed(1)}
          step={0.1}
          onChange={(nt) => {
            setRun(false);
            setD(Math.min(LAP, nt * v));
          }}
        />
        <LabeledSlider
          label="跑步速率 speed"
          ariaLabel="跑步速率"
          value={v}
          display={`${f1(v)} m s⁻¹`}
          min={4}
          max={10}
          step={0.5}
          onChange={setV}
        />
        <Seg
          label="跳到"
          value={[100, 200, 300, 400].find((x) => Math.abs(x - dd) < 0.01) ?? null}
          onChange={(x) => {
            setRun(false);
            setD(x);
          }}
          options={[
            { value: 100, label: "100 m" },
            { value: 200, label: "200 m" },
            { value: 300, label: "300 m" },
            { value: 400, label: "一圈 400 m" },
          ]}
        />
        <Seg
          label="播放倍速"
          value={ff}
          onChange={setFf}
          options={[
            { value: 1, label: "×1" },
            { value: 5, label: "×5" },
            { value: 10, label: "×10" },
          ]}
        />
        <Toggles
          value={opt}
          onChange={(k, on) => setOpt({ ...opt, [k]: on })}
          items={[
            { key: "s", label: <>位移 <i>s</i></> },
            { key: "c", label: "东、北分量" },
            { key: "v", label: <>速度 <i>v</i></> },
            { key: "dv", label: <>速度三角形 Δ<i>v</i></> },
          ]}
        />
        <Readout
          cols={2}
          cells={[
            { label: <>时间 <i>t</i></>, value: `${f1(t)} s` },
            { label: "路程 distance", value: `${f1(dd)} m` },
            { label: "位移 displacement", value: `${f1(sm)} m`, tone: "blue" },
            { label: "位移方向", value: dirText(q.x, q.y), tone: "blue" },
            { label: "平均速率 avg speed", value: t > 0 ? `${f2(dd / t)} m s⁻¹` : "—" },
            { label: "平均速度 avg velocity", value: t > 0 ? `${f2(sm / t)} m s⁻¹` : "—", tone: "blue" },
            { label: "瞬时速率", value: `${f1(v)} m s⁻¹`, tone: "red" },
            { label: "加速度（2 s 内平均）", value: `${f2(dd >= LAP ? 0 : A.a)} m s⁻²`, tone: "red" },
          ]}
        />
        <p className="text-sm leading-relaxed">{note}</p>
      </div>
    </div>
  );
}
