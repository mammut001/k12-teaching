"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import { useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { bridgeN, drawBridge, drawTable, g, wMax, type Bridge, type Fly, type Table } from "./draw";

type Mode = "table" | "bridge";
export type CircularHandle = { go: (o: { mode?: Mode; table?: Partial<Table>; ramp?: number; bridge?: Partial<Bridge> }) => void };

export function CircularSim({ ref }: { ref?: React.Ref<CircularHandle> }) {
  const [mode, setMode] = React.useState<Mode>("table");
  const [tb, setTb] = React.useState<Table>({ r: 0.3, w: 3, mu: 0.4, m: 0.1 });
  const [br, setBr] = React.useState<Bridge>({ v: 10, R: 40, m: 1000, dip: false });
  const [clock, setClock] = React.useState(0);
  const [fly, setFly] = React.useState<Fly>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const phiRef = React.useRef(0.6);
  const live = React.useRef({ tb, fly, mode });
  React.useEffect(() => {
    live.current = { tb, fly, mode };
  }, [tb, fly, mode]);
  const ramp = React.useRef<{ to: number; rate: number } | null>(null);

  React.useEffect(() => {
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      const L = live.current;
      if (L.mode === "table") {
        if (ramp.current && !L.fly) {
          const r = ramp.current;
          const nw = Math.min(r.to, L.tb.w + r.rate * d);
          setTb((p) => ({ ...p, w: nw }));
          if (nw >= r.to) ramp.current = null;
        }
        phiRef.current += L.tb.w * d;
        if (!L.fly && L.tb.w > wMax(L.tb) + 1e-9) {
          const phi = phiRef.current,
            v = L.tb.w * L.tb.r;
          setFly({ t0: now / 1000, x: L.tb.r * Math.cos(phi), y: L.tb.r * Math.sin(phi), vx: -v * Math.sin(phi), vy: v * Math.cos(phi) });
          ramp.current = null;
        }
        setClock(now / 1000);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => (mode === "table" ? drawTable(ctx, W, H, C, tb, phiRef.current, fly, clock) : drawBridge(ctx, W, H, C, br)),
    [mode, tb, br, clock, fly],
  );

  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.mode) setMode(o.mode);
      if (o.table) setTb((p) => ({ ...p, ...o.table }));
      if (o.bridge) setBr((p) => ({ ...p, ...o.bridge }));
      setFly(null);
      ramp.current = o.ramp !== undefined ? { to: o.ramp, rate: 1.2 } : null;
      bringIntoView(rootRef.current);
    },
  }));

  const v = tb.w * tb.r,
    T = tb.w > 0 ? (2 * Math.PI) / tb.w : Infinity;
  const N = bridgeN(br);

  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(340px,44vw,500px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={mode === "table" ? "俯视的转盘，上面放着一个物块" : "汽车通过拱形桥或凹形桥"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {mode === "table"
            ? "俯视图：转盘半径 0.5 m，物块质量 0.1 kg，g 取 10 m/s²。静摩擦力提供向心力，最大静摩擦力近似取 μmg。"
            : "g 取 10 m/s²。黑色是重力，蓝色是桥面支持力，红色是向心加速度方向。"}
        </p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="情景"
          value={mode}
          onChange={(m) => {
            setMode(m);
            setFly(null);
          }}
          options={[
            { value: "table", label: "转盘上的物块" },
            { value: "bridge", label: "汽车过桥" },
          ]}
        />
        {mode === "table" ? (
          <>
            <LabeledSlider label={<>角速度 <i>ω</i></>} ariaLabel="ω" value={tb.w} display={`${tb.w.toFixed(1)} rad/s`} min={0} max={12} step={0.1} onChange={(w) => { ramp.current = null; setTb({ ...tb, w }); }} />
            <LabeledSlider label={<>到圆心距离 <i>r</i></>} ariaLabel="r" value={tb.r} display={`${tb.r.toFixed(2)} m`} min={0.05} max={0.48} step={0.01} onChange={(r) => setTb({ ...tb, r })} />
            <LabeledSlider label={<>动摩擦因数 <i>μ</i></>} ariaLabel="μ" value={tb.mu} display={tb.mu.toFixed(2)} min={0.1} max={1} step={0.05} onChange={(mu) => setTb({ ...tb, mu })} />
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1 font-normal" onClick={() => { setFly(null); setTb({ ...tb, w: Math.min(tb.w, wMax(tb) * 0.8) }); }}>
                放回物块
              </Button>
              <Button variant="outline" className="flex-1 font-normal" onClick={() => { setFly(null); setTb({ ...tb, w: 1 }); ramp.current = { to: 12, rate: 1.2 }; }}>
                慢慢加速
              </Button>
            </div>
            <Readout
              cols={2}
              cells={[
                { label: <>线速度 <i>v</i> = <i>ωr</i></>, value: `${v.toFixed(2)} m/s`, tone: "red" },
                { label: <>周期 <i>T</i></>, value: Number.isFinite(T) ? `${T.toFixed(2)} s` : "—" },
                { label: <>向心加速度 <i>ω</i>²<i>r</i></>, value: `${(tb.w * tb.w * tb.r).toFixed(2)} m/s²` },
                { label: <>需要的向心力</>, value: `${(tb.m * tb.w * tb.w * tb.r).toFixed(3)} N`, tone: "blue" },
                { label: <>最大静摩擦力 <i>μmg</i></>, value: `${(tb.mu * tb.m * g).toFixed(3)} N` },
                { label: <>最大 <i>ω</i> = √(<i>μg</i>/<i>r</i>)</>, value: `${wMax(tb).toFixed(2)} rad/s` },
              ]}
            />
          </>
        ) : (
          <>
            <Seg label="桥的形状" value={br.dip ? "dip" : "arch"} onChange={(k) => setBr({ ...br, dip: k === "dip" })} options={[{ value: "arch", label: "拱形桥（最高点）" }, { value: "dip", label: "凹形桥（最低点）" }]} />
            <LabeledSlider label={<>车速 <i>v</i></>} ariaLabel="v" value={br.v} display={`${br.v.toFixed(1)} m/s`} min={0} max={30} step={0.5} onChange={(x) => setBr({ ...br, v: x })} />
            <LabeledSlider label={<>桥面半径 <i>R</i></>} ariaLabel="R" value={br.R} display={`${br.R.toFixed(0)} m`} min={10} max={100} step={5} onChange={(x) => setBr({ ...br, R: x })} />
            <Readout
              cols={2}
              cells={[
                { label: "重力 mg", value: `${(br.m * g).toFixed(0)} N` },
                { label: <>需要的向心力 <i>mv</i>²/<i>R</i></>, value: `${((br.m * br.v * br.v) / br.R).toFixed(0)} N`, tone: "red" },
                { label: "支持力（= 车对桥的压力）", value: `${N.toFixed(0)} N`, tone: "blue" },
                { label: <>临界速度 √(<i>gR</i>)</>, value: `${Math.sqrt(g * br.R).toFixed(1)} m/s` },
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}
