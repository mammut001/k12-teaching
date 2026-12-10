"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import { useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { drawGraphs, drawSyringe } from "./draw";
import {
  advance,
  BASE,
  makeData,
  mark,
  moveDots,
  sample,
  snapshot,
  syncDots,
  VMAX,
  VMIN,
  type ChemState,
  type SimData,
} from "./model";

export type EqAction = "compress" | "heat" | "arV" | "catalyst";
export type EqSimHandle = { demo: (a: EqAction) => void };

const sig = (x: number, n = 3) => (isFinite(x) ? String(+x.toPrecision(n)) : "∞");
const clampV = (v: number) => Math.min(VMAX, Math.max(VMIN, Math.round(v * 100) / 100));

export function EquilibriumSim({ ref }: { ref?: React.Ref<EqSimHandle> }) {
  // The running simulation lives in a ref; React state only mirrors what the controls and readout show.
  const data = React.useRef<SimData | null>(null);
  const D = React.useCallback(() => (data.current ??= makeData()), []);
  const speedRef = React.useRef(1);
  const rootRef = React.useRef<HTMLDivElement>(null);

  const [snap, setSnap] = React.useState(() => snapshot(BASE, 0));
  const [Tc, setTc] = React.useState(25);
  const [V, setV] = React.useState(1);
  const [cat, setCat] = React.useState(false);
  const [speed, setSpeed] = React.useState(1);
  const [run, setRun] = React.useState(true);
  const [msg, setMsg] = React.useState("");

  const { wrapRef: syrWrap, canvasRef: syrCanvas } = useCanvas((ctx, W, H, C) => drawSyringe(ctx, W, H, C, D()), [snap]);
  const { wrapRef: grWrap, canvasRef: grCanvas } = useCanvas((ctx, W, H, C) => drawGraphs(ctx, W, H, C, D()), [snap]);

  const refresh = React.useCallback(() => {
    const d = D();
    setSnap(snapshot(d.s, d.t));
  }, [D]);

  React.useEffect(() => {
    if (!run) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const real = Math.min(0.05, (now - last) / 1000);
      last = now;
      const d = D();
      const dt = real * speedRef.current;
      advance(d.s, dt);
      d.t += dt;
      if (d.t - d.lastSample >= 0.05) sample(d);
      syncDots(d);
      moveDots(d, real);
      setSnap(snapshot(d.s, d.t));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, D]);

  /** Apply an instantaneous change, with samples on both sides so the graphs show a clean jump. */
  function change(mut: (s: ChemState) => void) {
    const d = D();
    sample(d);
    mut(d.s);
    sample(d);
    syncDots(d);
  }

  function reset(warm = 3) {
    data.current = makeData(warm);
    setTc(25);
    setV(1);
    setCat(false);
    setMsg("");
    refresh();
  }

  function applyT(c: number) {
    const from = D().s.T - 273.15;
    change((s) => (s.T = c + 273.15));
    mark(D(), "T", from, (f) => (c === Math.round(f) ? `温度回到 ${c} ℃` : `${c > f ? "升温" : "降温"}至 ${c} ℃`));
    setTc(c);
    refresh();
  }

  function applyV(v: number) {
    const nv = clampV(v);
    setMsg(nv !== Math.round(v * 100) / 100 ? (v < VMIN ? "注射器最小只能压到 0.5 L。" : "注射器最大只能拉到 2 L。") : "");
    const from = D().s.V;
    if (nv === from) return;
    change((s) => (s.V = nv));
    mark(D(), "V", from, (f) => `体积${nv < f ? "压缩" : "增大"}至 ${nv} L`);
    setV(nv);
    refresh();
  }

  function addSubstance(which: "A" | "B") {
    change((s) => (which === "A" ? (s.nA += 0.01) : (s.nB += 0.005)));
    mark(D(), "add" + which, 0, () => (which === "A" ? "+ NO₂" : "+ N₂O₄"));
    setMsg("");
    refresh();
  }

  function addAr(constP: boolean) {
    const s = D().s;
    const n = s.nA + s.nB + s.nAr;
    if (constP) {
      const nv = (s.V * (n + 0.01)) / n;
      if (nv > VMAX) {
        setMsg("活塞已经快拉到头了，先把体积调小一点再试。");
        return;
      }
      change((st) => {
        st.nAr += 0.01;
        st.V = nv;
      });
      mark(D(), "arP", 0, () => "恒压充 Ar");
      setV(Math.round(nv * 100) / 100);
    } else {
      change((st) => (st.nAr += 0.01));
      mark(D(), "arV", 0, () => "恒容充 Ar");
    }
    setMsg("");
    refresh();
  }

  function setCatalyst(on: boolean) {
    change((s) => (s.cat = on));
    mark(D(), "cat", 0, () => (on ? "加催化剂" : "移走催化剂"));
    setCat(on);
    refresh();
  }

  React.useImperativeHandle(ref, () => ({
    demo(a) {
      reset(4);
      speedRef.current = 1;
      setSpeed(1);
      if (a === "compress") applyV(0.5);
      else if (a === "heat") applyT(80);
      else if (a === "arV") addAr(false);
      else setCatalyst(true);
      setRun(true);
      bringIntoView(rootRef.current);
    },
  }));

  const note =
    snap.state === "eq" ? (
      <>
        已达平衡：<i>v</i>正 = <i>v</i>逆，<i>Q</i> = <i>K</i>。
      </>
    ) : snap.state === "fwd" ? (
      <>
        <i>Q</i> &lt; <i>K</i>：<i>v</i>正 &gt; <i>v</i>逆，反应正向进行，NO₂ 变少，颜色变浅。
      </>
    ) : (
      <>
        <i>Q</i> &gt; <i>K</i>：<i>v</i>逆 &gt; <i>v</i>正，反应逆向进行，NO₂ 变多，颜色变深。
      </>
    );

  return (
    <div
      ref={rootRef}
      className="grid scroll-mt-20 gap-5 [grid-template-areas:'stage'_'panel'_'graphs'] lg:grid-cols-[minmax(0,1fr)_320px] lg:[grid-template-areas:'stage_panel'_'graphs_panel']"
    >
      <div className="[grid-area:stage]">
        <div ref={syrWrap} className="relative h-[clamp(240px,26vw,290px)] overflow-hidden rounded-lg border bg-background">
          <canvas
            ref={syrCanvas}
            role="img"
            aria-label="装有 NO₂ 和 N₂O₄ 混合气体的注射器，放在水浴中；气体颜色随 NO₂ 浓度变化"
            className="absolute inset-0 size-full"
          />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          <i>K</i> 和 Δ<i>H</i> 按真实数据取值（25 ℃ 时 <i>K</i> ≈ 167）。真实反应极快就能达到平衡，这里把速率放慢了，时间轴只表示先后。
        </p>
      </div>

      <div className="[grid-area:graphs]">
        <div ref={grWrap} className="relative h-[clamp(330px,34vw,400px)] overflow-hidden rounded-lg border bg-background">
          <canvas
            ref={grCanvas}
            role="img"
            aria-label="浓度–时间图和速率–时间图，竖虚线标出每次改变条件的时刻"
            className="absolute inset-0 size-full"
          />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          竖虚线是改变条件的时刻。看速率图：改变瞬间哪条线突跳、哪条线连续，就能反推改变的是什么条件。
        </p>
      </div>

      <div className="grid content-start gap-3 [grid-area:panel]">
        <div className="flex gap-2">
          <Button variant="fire" size="lg" className="flex-[2]" onClick={() => setRun(!run)}>
            {run ? "暂停" : "继续"}
          </Button>
          <Button variant="outline" size="lg" className="flex-1" onClick={() => reset()}>
            重置
          </Button>
        </div>
        <LabeledSlider
          label={
            <>
              温度 <i>T</i>
            </>
          }
          ariaLabel="温度"
          value={Tc}
          display={`${Tc} ℃`}
          min={0}
          max={80}
          step={1}
          onChange={(v) => v !== Tc && applyT(v)}
        />
        <Seg
          value={[0, 25, 80].includes(Tc) ? Tc : null}
          onChange={applyT}
          options={[
            { value: 0, label: "冰水 0 ℃" },
            { value: 25, label: "室温 25 ℃" },
            { value: 80, label: "热水 80 ℃" },
          ]}
        />
        <LabeledSlider
          label={
            <>
              体积 <i>V</i>（拉动活塞）
            </>
          }
          ariaLabel="体积"
          value={V}
          display={`${V.toFixed(2)} L`}
          min={VMIN}
          max={VMAX}
          step={0.05}
          onChange={applyV}
        />
        <div className="flex flex-wrap gap-1.5">
          <Button variant="pill" size="sm" onClick={() => applyV(V / 2)}>
            体积减半
          </Button>
          <Button variant="pill" size="sm" onClick={() => applyV(V * 2)}>
            体积加倍
          </Button>
        </div>
        <div>
          <div className="mb-1 text-[15px]">加入物质</div>
          <div className="flex flex-wrap gap-1.5">
            <Button variant="pill" size="sm" onClick={() => addSubstance("A")}>
              + NO₂
            </Button>
            <Button variant="pill" size="sm" onClick={() => addSubstance("B")}>
              + N₂O₄
            </Button>
            <Button variant="pill" size="sm" onClick={() => addAr(false)}>
              恒容充 Ar
            </Button>
            <Button variant="pill" size="sm" onClick={() => addAr(true)}>
              恒压充 Ar
            </Button>
            <Button variant="toggle" size="sm" aria-pressed={cat} onClick={() => setCatalyst(!cat)}>
              催化剂
            </Button>
          </div>
        </div>
        <Seg
          label="播放速度"
          value={speed}
          onChange={(v) => {
            speedRef.current = v;
            setSpeed(v);
          }}
          options={[
            { value: 0.25, label: "×0.25" },
            { value: 1, label: "×1" },
            { value: 4, label: "×4" },
          ]}
        />
        <Readout
          cells={[
            { label: <>温度 <i>T</i></>, value: `${Tc} ℃` },
            { label: <>体积 <i>V</i></>, value: `${V.toFixed(2)} L` },
            { label: <>平衡常数 <i>K</i></>, value: sig(snap.K) },
            { label: <>c(NO₂)<br />mol·L⁻¹</>, value: sig(snap.cA) },
            { label: <>c(N₂O₄)<br />mol·L⁻¹</>, value: sig(snap.cB) },
            { label: <>总压 <i>p</i><br />kPa</>, value: sig(snap.p) },
            { label: <>浓度商 <i>Q</i></>, value: sig(snap.Q) },
            { label: <><i>v</i>正 ×10⁻³</>, value: sig(snap.vf * 1000), tone: "red" },
            { label: <><i>v</i>逆 ×10⁻³</>, value: sig(snap.vr * 1000), tone: "blue" },
          ]}
        />
        <p className="text-sm leading-relaxed">
          {note}
          {msg && <span className="mt-1 block text-carmine">{msg}</span>}
        </p>
      </div>
    </div>
  );
}
