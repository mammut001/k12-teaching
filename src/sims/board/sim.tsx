"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import { localPoint } from "@/components/lesson/plot";
import { useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { drawBoard, fmtI, fmtV, layout, type BLang } from "./draw";
import { ALL_EDGES, COLS, edgeBetween, edgeNodes, make, PRESETS, ROWS, solveBoard, type Board, type Kind, type Part, type Preset } from "./model";

type Tool = Kind | "select" | "erase";
const NAMES: Record<Tool, [string, string]> = {
  select: ["选择", "Select"],
  wire: ["导线", "Wire"],
  bulb: ["小灯泡", "Lamp"],
  resistor: ["电阻", "Resistor"],
  cell: ["电池", "Cell"],
  switch: ["开关", "Switch"],
  ammeter: ["电流表", "Ammeter"],
  voltmeter: ["电压表", "Voltmeter"],
  erase: ["删除", "Delete"],
};
const PRESET_NAMES: Record<Preset, [string, string]> = {
  series: ["串联", "Series"],
  parallel: ["并联", "Parallel"],
  meters: ["伏安法", "Measuring R"],
  shorted: ["局部短路", "Shorting a lamp"],
  emf: ["电源内阻", "Internal resistance"],
  blank: ["清空", "Clear"],
};

export type BoardHandle = { go: (o: { preset?: Preset; patch?: Record<string, Partial<Part>>; select?: string }) => void };

export function BoardSim({ ref, lang = "zh", initial = "series" }: { ref?: React.Ref<BoardHandle>; lang?: BLang; initial?: Preset }) {
  const zh = lang === "zh";
  const L = (k: [string, string]) => (zh ? k[0] : k[1]);
  const [board, setBoard] = React.useState<Board>(() => PRESETS[initial]());
  const [preset, setPreset] = React.useState<Preset | null>(initial);
  const [tool, setTool] = React.useState<Tool>("select");
  const [sel, setSel] = React.useState<string | null>(null);
  const [t, setT] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<{ last: number; moved: boolean } | null>(null);

  React.useEffect(() => {
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      setT((x) => x + d);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const sol = React.useMemo(() => solveBoard(board), [board]);
  const { wrapRef, canvasRef, size } = useCanvas((ctx, W, H, C) => drawBoard(ctx, W, H, C, board, sol, sel, t, lang), [board, sol, sel, t, lang]);

  const load = (p: Preset) => {
    setBoard(PRESETS[p]());
    setPreset(p);
    setSel(null);
  };
  React.useImperativeHandle(ref, () => ({
    go(o) {
      let b = o.preset ? PRESETS[o.preset]() : board;
      if (o.preset) setPreset(o.preset);
      if (o.patch) {
        b = { ...b };
        for (const [k, v] of Object.entries(o.patch)) if (b[k]) b[k] = { ...b[k], ...v };
      }
      setBoard(b);
      setSel(o.select ?? null);
      setTool("select");
      bringIntoView(rootRef.current);
    },
  }));

  const edit = (b: Board) => {
    setBoard(b);
    setPreset(null);
  };

  function hitEdge(x: number, y: number) {
    const { s, pos } = layout(size.w, size.h);
    let best: string | null = null,
      bd = 0.3 * s;
    for (const k of ALL_EDGES) {
      const [a, b] = edgeNodes(k).map(pos);
      const dx = b.x - a.x,
        dy = b.y - a.y;
      const u = ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy);
      if (u < 0.12 || u > 0.88) continue;
      const d = Math.hypot(a.x + u * dx - x, a.y + u * dy - y);
      if (d < bd) {
        bd = d;
        best = k;
      }
    }
    return best;
  }
  function hitNode(x: number, y: number, r: number) {
    const { s, pos } = layout(size.w, size.h);
    for (let n = 0; n < ROWS * COLS; n++) {
      const p = pos(n);
      if (Math.hypot(p.x - x, p.y - y) < r * s) return n;
    }
    return null;
  }

  function tap(x: number, y: number) {
    const k = hitEdge(x, y);
    if (!k) return setSel(null);
    const p = board[k];
    if (tool === "erase") {
      if (!p) return;
      const b = { ...board };
      delete b[k];
      edit(b);
      if (sel === k) setSel(null);
      return;
    }
    if (tool === "select" || (p && p.kind === tool)) {
      if (!p) return setSel(null);
      setSel(k);
      if (p.kind === "switch") edit({ ...board, [k]: { ...p, closed: !p.closed } });
      return;
    }
    edit({ ...board, [k]: make(tool) });
    setSel(k);
  }

  function down(e: React.PointerEvent<HTMLCanvasElement>) {
    const p = localPoint(e, e.currentTarget);
    e.currentTarget.setPointerCapture(e.pointerId);
    const n = tool === "wire" ? hitNode(p.x, p.y, 0.28) : null;
    drag.current = n === null ? null : { last: n, moved: false };
    if (n === null) tap(p.x, p.y);
  }
  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    const d = drag.current;
    if (!d) return;
    const p = localPoint(e, e.currentTarget);
    const n = hitNode(p.x, p.y, 0.36);
    if (n === null || n === d.last) return;
    const k = edgeBetween(d.last, n);
    if (!k) return;
    setBoard((b) => (b[k] ? b : { ...b, [k]: make("wire") }));
    setPreset(null);
    d.last = n;
    d.moved = true;
  }

  const part = sel ? board[sel] : undefined;
  const set = (patch: Partial<Part>) => sel && part && edit({ ...board, [sel]: { ...part, ...patch } });
  let readout: React.ReactNode = null;
  if (sel && part) {
    const [a, b] = edgeNodes(sel);
    const V = sol.V[a] - sol.V[b],
      I = sol.I[sel] ?? 0;
    readout = (
      <Readout
        cols={3}
        cells={[
          { label: part.kind === "cell" ? (zh ? "端电压" : "terminal p.d.") : zh ? "两端电压" : "p.d.", value: fmtV(V), tone: "blue" },
          { label: zh ? "电流" : "current", value: fmtI(I), tone: "red" },
          { label: part.kind === "cell" ? (zh ? "输出功率" : "power out") : zh ? "功率" : "power", value: `${Math.abs(V * I).toFixed(2)} W` },
        ]}
      />
    );
  }
  const tools: Tool[] = ["select", "wire", "bulb", "resistor", "cell", "switch", "ammeter", "voltmeter", "erase"];

  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(290px,36vw,420px)] overflow-hidden rounded-lg border bg-background">
          <canvas
            ref={canvasRef}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
            role="img"
            aria-label={zh ? "可以自己接线的电路板" : "A circuit board you can wire up yourself"}
            className="absolute inset-0 size-full touch-none"
          />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {zh
            ? "红点沿电流方向流动，越快电流越大；灯越亮功率越大。电池 3 V 起，小灯泡 10 Ω，电表为理想电表。点开关可以断开、闭合。"
            : "Red dots show conventional current (faster = larger). Brighter lamps dissipate more power. Lamps are 10 Ω and the meters are ideal. Tap a switch to open or close it."}
        </p>
      </div>
      <div className="grid content-start gap-3">
        <Seg label={zh ? "示例电路" : "Example circuits"} value={preset} onChange={load} options={(Object.keys(PRESET_NAMES) as Preset[]).map((k) => ({ value: k, label: L(PRESET_NAMES[k]) }))} />
        <Seg label={zh ? "工具：点虚线格放元件" : "Tool: tap a dotted slot to place"} value={tool} onChange={setTool} options={tools.map((k) => ({ value: k, label: L(NAMES[k]) }))} />
        {part ? (
          <div className="grid gap-2.5 rounded-lg border p-3">
            <div className="flex items-center justify-between">
              <b>{L(NAMES[part.kind])}</b>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const b = { ...board };
                  delete b[sel!];
                  edit(b);
                  setSel(null);
                }}
              >
                {zh ? "删除" : "Delete"}
              </Button>
            </div>
            {part.kind === "resistor" && <LabeledSlider label={zh ? "电阻 R" : "resistance R"} ariaLabel="R" value={part.R} display={`${part.R} Ω`} min={1} max={100} step={1} onChange={(R) => set({ R })} />}
            {part.kind === "cell" && (
              <>
                <LabeledSlider label={zh ? "电动势 E" : "e.m.f. ε"} ariaLabel="E" value={part.E} display={`${part.E} V`} min={1.5} max={12} step={0.5} onChange={(E) => set({ E })} />
                <LabeledSlider label={zh ? "内阻 r" : "internal resistance r"} ariaLabel="r" value={part.r} display={`${part.r} Ω`} min={0} max={5} step={0.5} onChange={(r) => set({ r })} />
                <Button variant="outline" size="sm" onClick={() => set({ flip: !part.flip })}>
                  {zh ? "正负极对调" : "Reverse the cell"}
                </Button>
              </>
            )}
            {part.kind === "switch" && (
              <Button variant="outline" size="sm" onClick={() => set({ closed: !part.closed })}>
                {part.closed ? (zh ? "断开开关" : "Open the switch") : zh ? "闭合开关" : "Close the switch"}
              </Button>
            )}
            {readout}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed p-3 text-[14px] text-muted-foreground">
            {zh ? "用「选择」点一个元件，可以看它的电压、电流，改它的参数。" : "Use Select and tap a part to see its p.d. and current, or change its value."}
          </p>
        )}
      </div>
    </div>
  );
}
