"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import { useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";
import { minus } from "@/lib/utils";

import { drawLift, drawPush, LIFT_M, LIFTS, liftState, pushState, T_PUSH, type NLang, type Push } from "./draw";

type Mode = "push" | "lift";
export type NewtonSimHandle = { go: (o: { mode?: Mode; push?: Partial<Push>; lift?: string; play?: boolean }) => void };

export function NewtonSim({ ref, lang = "zh", modes = ["push", "lift"] }: { ref?: React.Ref<NewtonSimHandle>; lang?: NLang; modes?: Mode[] }) {
  const zh = lang === "zh";
  const [mode, setMode] = React.useState<Mode>(modes[0]);
  const [p, setP] = React.useState<Push>({ F: 30, m: 5, mu: 0.2 });
  const [t, setT] = React.useState(2);
  const [run, setRun] = React.useState(false);
  const [lid, setLid] = React.useState("upAcc");
  const [phase, setPhase] = React.useState(0.5);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const L = LIFTS.find((l) => l.id === lid)!;

  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => (mode === "push" ? drawPush(ctx, W, H, C, p, t, lang) : drawLift(ctx, W, H, C, L, phase, lang)),
    [mode, p, t, L, phase, lang],
  );

  const tRef = React.useRef(t);
  React.useEffect(() => {
    tRef.current = t;
  }, [t]);
  React.useEffect(() => {
    if (!run) return;
    let last = performance.now(),
      raf = 0;
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      const nt = Math.min(T_PUSH, tRef.current + d);
      tRef.current = nt;
      setT(nt);
      if (nt >= T_PUSH) setRun(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);

  // the lift cabin drifts in the direction of its velocity
  React.useEffect(() => {
    if (mode !== "lift" || L.v === 0) return;
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const d = (now - last) / 1000;
      last = now;
      setPhase((ph) => ph + d * 0.25);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode, L.v]);

  React.useImperativeHandle(ref, () => ({
    go(o) {
      setRun(false);
      if (o.mode) setMode(o.mode);
      if (o.push) setP((prev) => ({ ...prev, ...o.push }));
      if (o.lift) setLid(o.lift);
      bringIntoView(rootRef.current);
      if (o.play) {
        setT(0);
        window.setTimeout(() => setRun(true), 450);
      }
    },
  }));

  const s = pushState(p);
  const ls = liftState(L.a);
  const A = zh ? "m/s²" : "m s⁻²",
    U = zh ? "m/s" : "m s⁻¹";

  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(360px,44vw,500px)] overflow-hidden rounded-lg border bg-background">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={mode === "push" ? (zh ? "水平面上被拉动的箱子，画出受力和 v–t 图像" : "A box pulled along the floor with its forces and velocity–time graph") : zh ? "电梯里站在体重秤上的人" : "A person standing on scales in a lift"}
            className="absolute inset-0 size-full"
          />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {mode === "push"
            ? zh
              ? "g 取 10 m/s²。蓝色是拉力，红色是摩擦力，黑色是重力，灰色是支持力。最大静摩擦力近似取 μmg。"
              : "g = 10 m s⁻². Blue: pull. Red: friction. Black: weight. Grey: normal force. Maximum friction taken as μmg."
            : zh
              ? `人的质量 ${LIFT_M} kg，g 取 10 m/s²。黑色箭头是速度方向，红色箭头是加速度方向。超重还是失重只看加速度方向，不看速度方向。`
              : `The person's mass is ${LIFT_M} kg, g = 10 m s⁻². Black arrow: velocity. Red arrow: acceleration. Only the direction of a decides the scale reading.`}
        </p>
      </div>
      <div className="grid content-start gap-3">
        {modes.length > 1 && (
          <Seg
            label={zh ? "情景" : "Scene"}
            value={mode}
            onChange={setMode}
            options={[
              { value: "push", label: zh ? "水平拉箱子" : "Pulling a box" },
              { value: "lift", label: zh ? "电梯：超重与失重" : "Lift: apparent weight" },
            ]}
          />
        )}
        {mode === "push" ? (
          <>
            <div className="flex gap-2">
              <Button
                variant="fire"
                size="lg"
                className="flex-[2]"
                onClick={() => {
                  if (run) return setRun(false);
                  if (t >= T_PUSH) setT(0);
                  setRun(true);
                }}
              >
                {run ? (zh ? "暂停" : "Pause") : t >= T_PUSH ? (zh ? "再拉一次" : "Replay") : zh ? "开始拉" : "Pull"}
              </Button>
              <Button variant="outline" size="lg" className="flex-1" onClick={() => { setRun(false); setT(0); }}>
                {zh ? "重置" : "Reset"}
              </Button>
            </div>
            <LabeledSlider label={<>{zh ? "拉力" : "pull"} <i>F</i></>} ariaLabel="F" value={p.F} display={`${p.F.toFixed(0)} N`} min={0} max={60} step={1} onChange={(v) => { setP({ ...p, F: v }); setT(0); setRun(false); }} />
            <LabeledSlider label={<>{zh ? "质量" : "mass"} <i>m</i></>} ariaLabel="m" value={p.m} display={`${p.m.toFixed(0)} kg`} min={1} max={20} step={1} onChange={(v) => { setP({ ...p, m: v }); setT(0); setRun(false); }} />
            <LabeledSlider label={<>{zh ? "动摩擦因数" : "coefficient"} <i>μ</i></>} ariaLabel="μ" value={p.mu} display={p.mu.toFixed(2)} min={0} max={0.6} step={0.05} onChange={(v) => { setP({ ...p, mu: v }); setT(0); setRun(false); }} />
            <Readout
              cols={2}
              cells={[
                { label: zh ? "最大静摩擦力 μmg" : "max friction μmg", value: `${s.fmax.toFixed(1)} N` },
                { label: zh ? "实际摩擦力" : "friction", value: `${s.f.toFixed(1)} N`, tone: "red" },
                { label: zh ? "合力" : "resultant force", value: `${s.net.toFixed(1)} N` },
                { label: zh ? "加速度 a = F合/m" : "a = F/m", value: `${s.a.toFixed(2)} ${A}`, tone: "red" },
                { label: zh ? "时间" : "time", value: `${t.toFixed(1)} s` },
                { label: zh ? "速度" : "velocity", value: `${(s.a * t).toFixed(1)} ${U}` },
              ]}
            />
          </>
        ) : (
          <>
            <Seg label={zh ? "电梯的运动" : "Lift motion"} value={lid} onChange={setLid} options={LIFTS.map((l) => ({ value: l.id, label: zh ? l.zh : l.en }))} />
            <Readout
              cols={2}
              cells={[
                { label: zh ? "加速度（向上为正）" : "a (up positive)", value: `${minus(L.a.toFixed(0))} ${A}`, tone: "red" },
                { label: zh ? "支持力 N = m(g + a)" : "N = m(g + a)", value: `${ls.N.toFixed(0)} N` },
                { label: zh ? "秤的示数" : "scale reading", value: `${ls.reading.toFixed(0)} kg`, tone: "red" },
                { label: zh ? "重力" : "weight", value: `${LIFT_M * 10} N` },
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}
