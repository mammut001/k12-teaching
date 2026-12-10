"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg, Toggles } from "@/components/lesson/controls";
import { useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";
import { minus } from "@/lib/utils";

import { drawMotion, type MGLang, type MGOpts } from "./draw";
import { at, build, PRESETS, T_END } from "./model";

export type MotionSimHandle = { go: (o: { preset?: string; t?: number; t1?: number; opt?: Partial<MGOpts>; play?: boolean }) => void };

const f1 = (x: number) => minus(x.toFixed(1));
const f2 = (x: number) => minus(x.toFixed(2));

export function MotionGraphsSim({ ref, lang = "zh" }: { ref?: React.Ref<MotionSimHandle>; lang?: MGLang }) {
  const zh = lang === "zh";
  const [pid, setPid] = React.useState("back");
  const [t, setT] = React.useState(6);
  const [t1, setT1] = React.useState(0);
  const [run, setRun] = React.useState(false);
  const [opt, setOpt] = React.useState<MGOpts>({ sec: true, tan: true, area: false });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const m = React.useMemo(() => build(PRESETS.find((p) => p.id === pid)!), [pid]);

  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => drawMotion(ctx, W, H, C, m, t, t1, opt, lang), [m, t, t1, opt, lang]);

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
      const nt = Math.min(T_END, tRef.current + d);
      tRef.current = nt;
      setT(nt);
      if (nt >= T_END) setRun(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);

  React.useImperativeHandle(ref, () => ({
    go(o) {
      setRun(false);
      if (o.preset) setPid(o.preset);
      if (o.t !== undefined) setT(o.t);
      if (o.t1 !== undefined) setT1(o.t1);
      if (o.opt) setOpt((prev) => ({ ...prev, ...o.opt }));
      bringIntoView(rootRef.current);
      if (o.play) {
        setT(0);
        window.setTimeout(() => setRun(true), 450);
      }
    },
  }));

  const p = at(m, t);
  const p1 = at(m, t1);
  const avg = t > t1 + 0.05 ? (p.x - p1.x) / (t - t1) : NaN;
  const S = zh ? "x" : "s";
  const U = zh ? "m/s" : "m s⁻¹";
  const A = zh ? "m/s²" : "m s⁻²";

  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[560px] overflow-hidden rounded-lg border bg-background sm:h-[420px] lg:h-[460px]">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={zh ? "小车在直线上运动，下方同步画出位置–时间和速度–时间图像" : "A cart moving on a line, with its displacement–time and velocity–time graphs drawn in step"}
            className="absolute inset-0 size-full"
          />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {zh
            ? "上方是小车和位置坐标，蓝色箭头是从起点算起的位移，红色箭头是速度。下方两张图和小车同步：灰线是整段运动，红线是已经走过的部分。"
            : "Top: the cart on a number line; blue arrow is displacement from the start, red arrow is velocity. The graphs move in step: grey is the whole journey, red is the part so far."}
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
              if (t >= T_END) setT(0);
              setRun(true);
            }}
          >
            {run ? (zh ? "暂停" : "Pause") : t >= T_END ? (zh ? "再来一次" : "Replay") : zh ? "播放" : "Play"}
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="flex-1"
            onClick={() => {
              setRun(false);
              setT(0);
            }}
          >
            {zh ? "回到开始" : "Reset"}
          </Button>
        </div>
        <Seg
          label={zh ? "运动情景" : "Journey"}
          value={pid}
          onChange={(v) => {
            setPid(v);
            setRun(false);
            setT(0);
          }}
          options={PRESETS.map((p) => ({ value: p.id, label: zh ? p.zh : p.en }))}
        />
        <LabeledSlider label={<>{zh ? "时间" : "time"} <i>t</i></>} ariaLabel="t" value={t} display={`${t.toFixed(1)} s`} min={0} max={T_END} step={0.1} onChange={(v) => { setRun(false); setT(v); }} />
        <Toggles
          value={opt}
          onChange={(k, on) => setOpt({ ...opt, [k]: on })}
          items={[
            { key: "sec", label: zh ? "割线：平均速度" : "Chord: average v" },
            { key: "tan", label: zh ? "切线：瞬时速度" : "Tangent: instantaneous v" },
            { key: "area", label: zh ? "v–t 面积 = 位移" : "Area under v–t" },
          ]}
        />
        {opt.sec && (
          <LabeledSlider label={<>{zh ? "割线起点" : "chord starts at"} <i>t</i>₁</>} ariaLabel="t1" value={t1} display={`${t1.toFixed(1)} s`} min={0} max={T_END} step={0.1} onChange={setT1} />
        )}
        <Readout
          cols={2}
          cells={[
            { label: <>{zh ? "时间" : "time"} <i>t</i></>, value: `${t.toFixed(1)} s` },
            { label: zh ? <>位置（位移）<i>x</i></> : <>displacement <i>s</i></>, value: `${f1(p.x)} m`, tone: "blue" },
            { label: zh ? "路程" : "distance", value: `${f1(p.dist)} m` },
            { label: zh ? <>瞬时速度 <i>v</i></> : <>velocity <i>v</i></>, value: `${f2(p.v)} ${U}`, tone: "red" },
            { label: zh ? <>平均速度（<i>t</i>₁→<i>t</i>）</> : <>average v (<i>t</i>₁→<i>t</i>)</>, value: Number.isFinite(avg) ? `${f2(avg)} ${U}` : "—", tone: "blue" },
            { label: zh ? <>加速度 <i>a</i></> : <>acceleration <i>a</i></>, value: `${f2(p.a)} ${A}` },
          ]}
        />
        <p className="text-sm leading-relaxed">
          {zh
            ? `${S} 为正表示在起点右边，v 为正表示向右运动。路程只增不减，位移可正可负。`
            : "Positive s means right of the start; positive v means moving right. Distance only ever grows; displacement can go back down."}
        </p>
      </div>
    </div>
  );
}
