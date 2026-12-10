"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, sig, tone, useTicker } from "../_kit";

const F = 96500;
export type Setup = "cucl2" | "nacl" | "cuso4" | "na2so4" | "plate";
type Prod = { name: string; perE: number; M?: number; gas?: boolean; eq: string };
export const SETUPS: Record<Setup, { label: string; sol: string; anode: string; cathode: string; cat: Prod; an: Prod; total: string; note: string; color?: boolean }> = {
  cucl2: {
    label: "CuCl₂",
    sol: "CuCl₂ 溶液",
    anode: "石墨",
    cathode: "石墨",
    cat: { name: "Cu", perE: 0.5, M: 64, eq: "Cu²⁺ + 2e⁻ = Cu" },
    an: { name: "Cl₂", perE: 0.5, gas: true, eq: "2Cl⁻ − 2e⁻ = Cl₂↑" },
    total: "CuCl₂ =电解= Cu + Cl₂↑",
    note: "电解质本身被电解，蓝色变浅。阳极产生的 Cl₂ 能使湿润的淀粉 KI 试纸变蓝。",
    color: true,
  },
  nacl: {
    label: "饱和食盐水",
    sol: "饱和 NaCl 溶液（滴有酚酞）",
    anode: "石墨",
    cathode: "铁",
    cat: { name: "H₂", perE: 0.5, gas: true, eq: "2H₂O + 2e⁻ = H₂↑ + 2OH⁻" },
    an: { name: "Cl₂", perE: 0.5, gas: true, eq: "2Cl⁻ − 2e⁻ = Cl₂↑" },
    total: "2NaCl + 2H₂O =电解= 2NaOH + H₂↑ + Cl₂↑",
    note: "Na⁺ 在水溶液中不放电，阴极是水电离出的 H⁺ 得电子，生成 OH⁻，所以阴极附近酚酞变红。这就是氯碱工业。",
  },
  cuso4: {
    label: "CuSO₄",
    sol: "CuSO₄ 溶液",
    anode: "石墨",
    cathode: "石墨",
    cat: { name: "Cu", perE: 0.5, M: 64, eq: "Cu²⁺ + 2e⁻ = Cu" },
    an: { name: "O₂", perE: 0.25, gas: true, eq: "2H₂O − 4e⁻ = O₂↑ + 4H⁺" },
    total: "2CuSO₄ + 2H₂O =电解= 2Cu + O₂↑ + 2H₂SO₄",
    note: "SO₄²⁻ 不放电，阳极是水失电子放出 O₂，同时生成 H⁺，溶液酸性增强，蓝色变浅。",
    color: true,
  },
  na2so4: {
    label: "Na₂SO₄（电解水）",
    sol: "Na₂SO₄ 溶液",
    anode: "石墨",
    cathode: "石墨",
    cat: { name: "H₂", perE: 0.5, gas: true, eq: "4H₂O + 4e⁻ = 2H₂↑ + 4OH⁻" },
    an: { name: "O₂", perE: 0.25, gas: true, eq: "2H₂O − 4e⁻ = O₂↑ + 4H⁺" },
    total: "2H₂O =电解= 2H₂↑ + O₂↑",
    note: "Na⁺、SO₄²⁻ 都不放电，实际是电解水，H₂ 与 O₂ 体积比 2 : 1。Na₂SO₄ 只是增强导电性。",
  },
  plate: {
    label: "电镀铜",
    sol: "CuSO₄ 溶液（电镀液）",
    anode: "铜（镀层金属）",
    cathode: "铁件（镀件）",
    cat: { name: "Cu", perE: 0.5, M: 64, eq: "Cu²⁺ + 2e⁻ = Cu" },
    an: { name: "Cu 溶解", perE: 0.5, M: 64, eq: "Cu − 2e⁻ = Cu²⁺" },
    total: "阳极溶解多少铜，阴极就析出多少铜",
    note: "镀层金属作阳极、镀件作阴极，电镀液含镀层金属离子。电镀过程中 c(Cu²⁺) 基本不变，溶液颜色不变。",
    color: true,
  },
};

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, k: Setup, ne: number, ph: number) {
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const S = SETUPS[k];
  const bw = Math.min(380, W * 0.72),
    bh = Math.min(200, H * 0.48),
    bx = W / 2 - bw / 2,
    by = H - 44 - bh,
    ly = by + 22;
  const fade = S.color && k !== "plate" ? Math.max(0.05, 0.3 - ne * 2.5) : 0.3;
  ctx.fillStyle = S.color ? alpha("#3c8ce0", fade) : alpha(C.blue, 0.07);
  ctx.fillRect(bx, ly, bw, by + bh - ly);
  const cx = bx + bw * 0.27,
    ax = bx + bw * 0.73,
    eTop = by - 46,
    eBot = by + bh - 20,
    ew = 22;
  if (k === "nacl" && ne > 0.0005) {
    const g = ctx.createRadialGradient(cx, (ly + eBot) / 2, 4, cx, (ly + eBot) / 2, 30 + Math.min(70, ne * 4000));
    g.addColorStop(0, "rgba(230,40,150,0.45)");
    g.addColorStop(1, "rgba(230,40,150,0)");
    ctx.fillStyle = g;
    ctx.fillRect(bx, ly, bw / 2, by + bh - ly);
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(bx, by + bh);
  ctx.lineTo(bx + bw, by + bh);
  ctx.lineTo(bx + bw, by);
  ctx.stroke();
  txt(S.sol, bx + bw / 2, by + bh + 16, C.mute, "center");
  // electrodes
  const metal = (s: string) => (s.startsWith("铜") ? tone(C, "#c0632b", "#e08a50") : s.startsWith("铁") ? tone(C, "#6b6f76", "#9aa0a8") : tone(C, "#2b2e33", "#55595f"));
  ctx.fillStyle = metal(S.cathode);
  ctx.fillRect(cx - ew / 2, eTop, ew, eBot - eTop);
  const anW = k === "plate" ? Math.max(8, ew * (1 - ne * 8)) : ew;
  ctx.fillStyle = metal(S.anode);
  ctx.fillRect(ax - anW / 2, eTop, anW, eBot - eTop);
  if (S.cat.name === "Cu" && ne > 0) {
    const d = Math.min(7, ne * 700);
    ctx.fillStyle = tone(C, "#c0632b", "#e08a50");
    ctx.fillRect(cx - ew / 2 - d, ly, ew + 2 * d, eBot - ly);
  }
  // bubbles
  const bub = (x: number, n: number, col: string) => {
    for (let i = 0; i < n; i++) {
      const t = (ph * 1.2 + i / n) % 1;
      ctx.beginPath();
      ctx.arc(x + (i % 2 ? 1 : -1) * (ew / 2 + 6), eBot - t * (eBot - ly), 2.5 + (i % 3), 0, 7);
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  };
  if (ne > 0) {
    if (S.cat.gas) bub(cx, 9, alpha(C.ink, 0.6));
    if (S.an.gas) bub(ax, S.an.name === "O₂" ? 5 : 9, S.an.name === "Cl₂" ? tone(C, "#4aa04a", "#7fd07f") : alpha(C.ink, 0.6));
  }
  txt("阴极", cx, by + bh - 8, C.blue, "center", "700 13px " + FF);
  txt("阳极", ax, by + bh - 8, C.red, "center", "700 13px " + FF);
  txt(S.cathode, cx, eTop - 12, C.ink, "center", "600 12px " + FF);
  txt(S.anode, ax, eTop - 12, C.ink, "center", "600 12px " + FF);
  // power supply
  const py = eTop - 40;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.8;
  seg(cx, eTop - 24, cx, py);
  seg(ax, eTop - 24, ax, py);
  seg(cx, py, W / 2 - 10, py);
  seg(W / 2 + 10, py, ax, py);
  ctx.lineWidth = 3;
  seg(W / 2 + 10, py - 12, W / 2 + 10, py + 12);
  ctx.lineWidth = 1.8;
  seg(W / 2 - 10, py - 7, W / 2 - 10, py + 7);
  txt("−", W / 2 - 22, py - 14, C.blue, "center", "700 15px " + FF);
  txt("+", W / 2 + 22, py - 14, C.red, "center", "700 15px " + FF);
  txt("电源", W / 2, py + 22, C.mute, "center", "12px " + FF);
}

export type DjHandle = { demo: (k: Setup) => void };

export function DjSim({ ref }: { ref?: React.Ref<DjHandle> }) {
  const [k, setK] = React.useState<Setup>("cucl2");
  const [I, setI] = React.useState(2);
  const [t, setT] = React.useState(0); // minutes
  const [run, setRun] = React.useState(false);
  const [ph, setPh] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const ne = (I * t * 60) / F;
  useTicker(true, (dt) => {
    setPh((p) => (p + dt * 0.5) % 1);
    if (run) {
      const n = Math.min(120, t + dt * 8); // 1 s = 8 min
      setT(n);
      if (n >= 120) setRun(false);
    }
  });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, k, run || t > 0 ? ne : 0, ph), [k, ne, ph, run, t]);
  React.useImperativeHandle(ref, () => ({
    demo(x) {
      setK(x);
      setT(0);
      setRun(true);
      bringIntoView(rootRef.current);
    },
  }));
  const S = SETUPS[k];
  const amt = (p: Prod) => (p.gas ? `${sig(ne * p.perE * 22.4 * 1000, 3)} mL（标况）` : `${sig(ne * p.perE * (p.M ?? 0), 3)} g`);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(360px,36vw,420px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="电解池：与电源负极相连的是阴极，与正极相连的是阳极" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">时间加速：1 秒相当于 8 分钟。法拉第常数 F = 96500 C·mol⁻¹。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="电解什么"
          value={k}
          onChange={(x) => (setK(x), setT(0), setRun(false))}
          options={(Object.keys(SETUPS) as Setup[]).map((x) => ({ value: x, label: SETUPS[x].label }))}
        />
        <LabeledSlider label="电流 I" ariaLabel="电流" value={I} display={`${I} A`} min={0.5} max={5} step={0.5} onChange={setI} />
        <div className="flex gap-2">
          <Button variant="fire" size="lg" className="flex-[2]" onClick={() => (t >= 120 ? (setT(0), setRun(true)) : setRun(!run))}>
            {run ? "断开电源" : t >= 120 ? "重新通电" : "接通电源"}
          </Button>
          <Button variant="outline" size="lg" className="flex-1" onClick={() => (setRun(false), setT(0))}>
            重置
          </Button>
        </div>
        <Readout
          cols={2}
          cells={[
            { label: "通电时间", value: `${t.toFixed(1)} min` },
            { label: "电量 Q = It", value: `${sig(I * t * 60, 4)} C` },
            { label: "转移电子", value: `${sig(ne, 3)} mol`, tone: "blue" },
            { label: "H₂ : O₂（若有）", value: k === "na2so4" ? "2 : 1" : "—" },
            { label: `阴极：${S.cat.name}`, value: amt(S.cat), tone: "blue" },
            { label: `阳极：${S.an.name}`, value: amt(S.an), tone: "red" },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px]">
          <p>
            <b className="text-prussian">阴极</b>（还原）：{S.cat.eq}
          </p>
          <p className="mt-1">
            <b className="text-carmine">阳极</b>（氧化）：{S.an.eq}
          </p>
          <p className="mt-1 text-sm">{S.total}</p>
          <p className="mt-2 text-sm text-muted-foreground">{S.note}</p>
        </div>
      </div>
    </div>
  );
}
