"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg, Toggles } from "@/components/lesson/controls";
import { useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";
import { fm } from "@/lib/utils";

import { captionText, drawProjectile, stateAt, strobeDt, tEnd, type ProjOpts, type ProjParams } from "./physics";

export type ProjSimHandle = {
  demo: (ghost: ProjParams | null, p: Partial<ProjParams>, o?: Partial<ProjOpts>) => void;
};

const f1 = (x: number) => x.toFixed(1);
const f2 = (x: number) => x.toFixed(2);

export function ProjectileSim({ ref }: { ref?: React.Ref<ProjSimHandle> }) {
  const [P, setP] = React.useState<ProjParams>({ v0: 10, h: 20, g: 9.8 });
  const [t, setT] = React.useState(() => tEnd({ v0: 10, h: 20, g: 9.8 }));
  const [run, setRun] = React.useState(false);
  const [spd, setSpd] = React.useState(1);
  const [ghost, setGhost] = React.useState<ProjParams | null>({ v0: 6, h: 20, g: 9.8 });
  const [opt, setOpt] = React.useState<ProjOpts>({ strobe: true, proj: false, vec: true, cor: false });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const te = tEnd(P);
  const landed = t >= te - 1e-9;

  const { wrapRef, canvasRef, size } = useCanvas(
    (ctx, W, H, C) => drawProjectile(ctx, W, H, C, P, t, ghost, opt),
    [P, t, ghost, opt],
  );

  // animation loop: tRef mirrors t so the rAF callback never reads a stale value
  const tRef = React.useRef(t);
  React.useEffect(() => {
    tRef.current = t;
  }, [t]);
  const live = React.useRef({ P, spd });
  React.useEffect(() => {
    live.current = { P, spd };
  }, [P, spd]);
  React.useEffect(() => {
    if (!run) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      const end = tEnd(live.current.P);
      const nt = Math.min(end, tRef.current + d * live.current.spd);
      tRef.current = nt;
      setT(nt);
      if (nt >= end) setRun(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);

  function change(patch: Partial<ProjParams>) {
    if (landed) setGhost(P);
    setP({ ...P, ...patch });
    setT(0);
    setRun(false);
  }

  function fire() {
    if (run) return setRun(false);
    if (landed) setT(0);
    setRun(true);
  }

  React.useImperativeHandle(ref, () => ({
    demo(g, p, o) {
      setRun(false);
      setGhost(g);
      setP((prev) => ({ ...prev, ...p }));
      if (o) setOpt((prev) => ({ ...prev, ...o }));
      setT(0);
      bringIntoView(rootRef.current);
      window.setTimeout(() => setRun(true), 500);
    },
  }));

  const c = stateAt(t, P);
  const th = (Math.atan2(c.vy, c.vx) * 180) / Math.PI;
  const tanT = c.vx > 1e-9 ? f2(c.vy / c.vx) : "—";
  const tanA = c.x > 1e-9 ? f2((2 * c.dy) / c.x) : c.vx > 1e-9 ? "0.00" : "—";
  const dt = strobeDt(P);

  let note = landed
    ? `落地：t = √(2h/g) = ${f2(te)} s，水平射程 ${f1(P.v0 * te)} m。`
    : run
      ? "运动中……"
      : t > 0
        ? "已暂停。"
        : "按“发射”开始。";
  if (opt.strobe && t >= 3 * dt - 1e-9) {
    const d = [1, 2, 3].map((k) => 0.5 * P.g * dt * dt * (2 * k - 1));
    note += ` 频闪前三段竖直间距 ${d.map(f2).join(" : ")} m，之比 1 : ${f2(d[1] / d[0])} : ${f2(d[2] / d[0])}。`;
  }
  if (ghost) note += ` 上一次：v₀ = ${fm(ghost.v0)} m/s，h = ${fm(ghost.h)} m，用时 ${f2(tEnd(ghost))} s。`;

  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(300px,50vw,640px)] overflow-hidden rounded-lg border bg-background">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="平抛运动动画：小球从平台边缘水平抛出，落到地面"
            className="absolute inset-0 size-full"
          />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">{size.w ? captionText(P, size.w, size.h, ghost, opt) : " "}</p>
      </div>
      <div className="grid content-start gap-3">
        <div className="flex gap-2">
          <Button variant="fire" size="lg" className="flex-[2]" onClick={fire}>
            {run ? "暂停" : landed ? "再发射一次" : t > 0 ? "继续" : "发射"}
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="flex-1"
            onClick={() => {
              setRun(false);
              setT(0);
              setGhost(null);
            }}
          >
            重置
          </Button>
        </div>
        <LabeledSlider
          label={
            <>
              初速度 <i>v</i>
              <sub>0</sub>
            </>
          }
          ariaLabel="初速度"
          value={P.v0}
          display={`${fm(P.v0)} m/s`}
          min={0}
          max={40}
          step={0.5}
          onChange={(v) => change({ v0: v })}
        />
        <LabeledSlider
          label={
            <>
              平台高度 <i>h</i>
            </>
          }
          ariaLabel="平台高度"
          value={P.h}
          display={`${fm(P.h)} m`}
          min={1}
          max={45}
          step={0.5}
          onChange={(v) => change({ h: v })}
        />
        <Seg
          label={
            <>
              重力加速度 <i>g</i>（m/s²）
            </>
          }
          value={P.g}
          onChange={(g) => change({ g })}
          options={[
            { value: 9.8, label: "地球 9.8" },
            { value: 10, label: "题目常用 10" },
            { value: 1.6, label: "月球 1.6" },
          ]}
        />
        <Seg
          label="播放速度"
          value={spd}
          onChange={setSpd}
          options={[
            { value: 0.25, label: "×0.25" },
            { value: 0.5, label: "×0.5" },
            { value: 1, label: "×1" },
          ]}
        />
        <Toggles
          value={opt}
          onChange={(k, on) => setOpt({ ...opt, [k]: on })}
          items={[
            { key: "strobe", label: "频闪点" },
            { key: "proj", label: "两个方向的影子" },
            { key: "vec", label: "速度分解" },
            { key: "cor", label: "推论：反向延长线" },
          ]}
        />
        <Readout
          cells={[
            { label: <>时间 <i>t</i></>, value: `${f2(t)} s` },
            { label: <>水平位移 <i>x</i></>, value: `${f1(c.x)} m` },
            { label: <>下落 <i>y</i></>, value: `${f1(c.dy)} m` },
            { label: <><i>v</i><sub>x</sub></>, value: `${f1(c.vx)} m/s`, tone: "blue" },
            { label: <><i>v</i><sub>y</sub></>, value: `${f1(c.vy)} m/s`, tone: "blue" },
            { label: <>合速度 <i>v</i></>, value: `${f1(c.v)} m/s`, tone: "red" },
            { label: <>速度方向 <i>θ</i></>, value: `${f1(th)}°` },
            { label: <>tan<i>θ</i></>, value: tanT },
            { label: <>2tan<i>α</i></>, value: tanA },
          ]}
        />
        <p className="text-sm leading-relaxed">{note}</p>
      </div>
    </div>
  );
}
