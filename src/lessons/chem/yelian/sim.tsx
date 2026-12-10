"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { cn } from "@/lib/utils";

import { alpha, sig, tone, useTicker } from "../_kit";

type Method = "elec" | "reduce" | "heat" | "phys";
type Metal = { sym: string; name: string; m: Method; eq: string; ore?: { f: string; M: number; metalPer: number; Mm: number } };
export const METALS: Metal[] = [
  { sym: "K", name: "钾", m: "elec", eq: "KCl 熔融电解（工业上多用 Na 还原）" },
  { sym: "Ca", name: "钙", m: "elec", eq: "CaCl₂(熔融) =电解= Ca + Cl₂↑" },
  { sym: "Na", name: "钠", m: "elec", eq: "2NaCl(熔融) =电解= 2Na + Cl₂↑", ore: { f: "NaCl", M: 58.5, metalPer: 1, Mm: 23 } },
  { sym: "Mg", name: "镁", m: "elec", eq: "MgCl₂(熔融) =电解= Mg + Cl₂↑", ore: { f: "MgCl₂", M: 95, metalPer: 1, Mm: 24 } },
  { sym: "Al", name: "铝", m: "elec", eq: "2Al₂O₃(熔融) =电解，冰晶石= 4Al + 3O₂↑", ore: { f: "Al₂O₃", M: 102, metalPer: 2, Mm: 27 } },
  { sym: "Zn", name: "锌", m: "reduce", eq: "ZnO + C =高温= Zn + CO↑" },
  { sym: "Fe", name: "铁", m: "reduce", eq: "Fe₂O₃ + 3CO =高温= 2Fe + 3CO₂", ore: { f: "Fe₂O₃", M: 160, metalPer: 2, Mm: 56 } },
  { sym: "Sn", name: "锡", m: "reduce", eq: "SnO₂ + 2C =高温= Sn + 2CO↑" },
  { sym: "Pb", name: "铅", m: "reduce", eq: "PbO + C =高温= Pb + CO↑" },
  { sym: "Cu", name: "铜", m: "reduce", eq: "CuO + H₂ =△= Cu + H₂O（湿法：Fe + CuSO₄ = FeSO₄ + Cu）", ore: { f: "CuO", M: 80, metalPer: 1, Mm: 64 } },
  { sym: "Hg", name: "汞", m: "heat", eq: "2HgO =△= 2Hg + O₂↑", ore: { f: "HgO", M: 217, metalPer: 1, Mm: 201 } },
  { sym: "Ag", name: "银", m: "heat", eq: "2Ag₂O =△= 4Ag + O₂↑", ore: { f: "Ag₂O", M: 232, metalPer: 2, Mm: 108 } },
  { sym: "Pt", name: "铂", m: "phys", eq: "以单质形式存在，物理方法富集" },
  { sym: "Au", name: "金", m: "phys", eq: "沙里淘金：利用密度大，用水冲洗分离" },
];
const METHOD: Record<Method, [string, string]> = {
  elec: ["电解法", "很活泼的金属：离子极难得电子，只能用电解熔融化合物的方法"],
  reduce: ["热还原法", "较活泼的金属：用 C、CO、H₂ 或 Al 在高温下把金属从氧化物中还原出来"],
  heat: ["热分解法", "不活泼的金属：氧化物受热就能分解"],
  phys: ["物理方法", "极不活泼的金属：在自然界以单质形式存在"],
};

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, mt: Metal, ph: number) {
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2,
    cy = H / 2 + 10;
  if (mt.m === "elec") {
    // electrolytic cell with molten salt
    const w = Math.min(300, W * 0.6),
      h = 150;
    ctx.fillStyle = alpha(tone(C, "#e0702a", "#f08a4a"), 0.3);
    ctx.fillRect(cx - w / 2, cy - h / 2 + 30, w, h - 30);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
    ctx.fillStyle = C.mute;
    ctx.fillRect(cx - w / 4 - 8, cy - h / 2 - 40, 16, h - 20);
    ctx.fillRect(cx + w / 4 - 8, cy - h / 2 - 40, 16, h - 20);
    seg(cx - w / 4, cy - h / 2 - 40, cx - w / 4, cy - h / 2 - 70);
    seg(cx + w / 4, cy - h / 2 - 40, cx + w / 4, cy - h / 2 - 70);
    seg(cx - w / 4, cy - h / 2 - 70, cx - 20, cy - h / 2 - 70);
    seg(cx + 20, cy - h / 2 - 70, cx + w / 4, cy - h / 2 - 70);
    ctx.lineWidth = 3;
    seg(cx - 6, cy - h / 2 - 82, cx - 6, cy - h / 2 - 58);
    ctx.lineWidth = 1.5;
    seg(cx + 6, cy - h / 2 - 76, cx + 6, cy - h / 2 - 64);
    txt("阴极", cx - w / 4, cy + h / 2 + 16, C.blue, "center", "600 13px " + FF);
    txt("阳极", cx + w / 4, cy + h / 2 + 16, C.red, "center", "600 13px " + FF);
    txt(`熔融 ${mt.ore?.f ?? "盐"}`, cx, cy + 20, C.ink, "center", "600 14px " + FF);
    for (let k = 0; k < 6; k++) {
      const t = (ph + k / 6) % 1;
      ctx.beginPath();
      ctx.arc(cx + w / 4 + (k % 2 ? 12 : -12), cy + h / 2 - 20 - t * (h - 50), 3, 0, 7);
      ctx.strokeStyle = C.mute;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - w / 4 + (k % 2 ? 11 : -11), cy + h / 2 - 12 - k * 4, 3, 0, 7);
      ctx.fillStyle = tone(C, "#9aa3ae", "#c4cad2");
      ctx.fill();
    }
    txt("金属在阴极析出", cx - w / 4, cy - h / 2 - 90, C.blue, "center");
    txt(mt.sym === "Al" ? "O₂ 在阳极放出" : "Cl₂ 在阳极放出", cx + w / 4, cy - h / 2 - 90, C.red, "center");
  } else if (mt.m === "reduce") {
    // blast-furnace-like vessel with flame
    const w = 120,
      h = 190;
    ctx.fillStyle = alpha(C.mute, 0.15);
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, cy - h / 2);
    ctx.lineTo(cx + w / 2, cy - h / 2);
    ctx.lineTo(cx + w / 2 + 20, cy + h / 2);
    ctx.lineTo(cx - w / 2 - 20, cy + h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let k = 0; k < 7; k++) {
      const f = 0.6 + 0.4 * Math.sin(ph * 6.28 * 2 + k);
      ctx.fillStyle = `rgba(255,${120 + k * 12},40,${0.35 + 0.4 * f})`;
      ctx.beginPath();
      ctx.ellipse(cx - 40 + k * 13, cy + h / 2 - 22, 7, 16 * f, 0, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = tone(C, "#7b4a2a", "#b5733f");
    ctx.fillRect(cx - w / 2 - 14, cy + h / 2 - 10, w + 28, 10);
    txt(`${mt.ore?.f ?? "金属氧化物"} + 还原剂`, cx, cy - h / 2 - 18, C.ink, "center", "600 14px " + FF);
    txt("液态金属", cx, cy + h / 2 + 16, C.red, "center", "600 13px " + FF);
    txt("高温", cx + w / 2 + 34, cy + 40, C.red, "left", "600 13px " + FF);
  } else if (mt.m === "heat") {
    // test tube over a burner
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.35);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-110, -16);
    ctx.lineTo(70, -16);
    ctx.arc(70, 0, 16, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(-110, 16);
    ctx.stroke();
    ctx.fillStyle = tone(C, "#c0392b", "#e0604a");
    ctx.fillRect(30, -12, 50, 24);
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(10 - k * 18, 6 + (k % 2) * 4, 3, 0, 7);
      ctx.fillStyle = tone(C, "#9aa3ae", "#c4cad2");
      ctx.fill();
    }
    ctx.restore();
    const f = 0.7 + 0.3 * Math.sin(ph * 6.28 * 3);
    ctx.fillStyle = `rgba(80,140,255,${0.5 * f})`;
    ctx.beginPath();
    ctx.ellipse(cx + 70, cy + 70, 12, 30 * f, 0, 0, 7);
    ctx.fill();
    txt("加热，管壁出现银白色液滴（汞）或固体（银）", cx, cy + 120, C.ink, "center", "13px " + FF);
  } else {
    ctx.fillStyle = alpha(C.blue, 0.15);
    ctx.beginPath();
    ctx.ellipse(cx, cy, 150, 50, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let k = 0; k < 12; k++) {
      ctx.beginPath();
      ctx.arc(cx - 60 + ((k * 37) % 120), cy - 10 + ((k * 13) % 25), 3, 0, 7);
      ctx.fillStyle = k < 3 ? "#e0b81a" : tone(C, "#b9a27a", "#8a7a5a");
      ctx.fill();
    }
    txt("金的密度大，沉在盘底；砂子被水冲走", cx, cy + 80, C.ink, "center", "13px " + FF);
  }
  txt(METHOD[mt.m][0], 16, 22, C.red, "left", "700 18px " + FF);
}

export type YelianHandle = { show: (sym: string) => void };

export function YelianSim({ ref }: { ref?: React.Ref<YelianHandle> }) {
  const [sym, setSym] = React.useState("Al");
  const [mass, setMass] = React.useState(102);
  const [ph, setPh] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const mt = METALS.find((x) => x.sym === sym)!;
  useTicker(true, (dt) => setPh((p) => (p + dt * 0.4) % 1));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, mt, ph), [sym, ph]);
  React.useImperativeHandle(ref, () => ({
    show(s) {
      setSym(s);
      bringIntoView(rootRef.current);
    },
  }));
  const zone: Record<Method, string> = { elec: "bg-carmine/15", reduce: "bg-prussian/15", heat: "bg-ok/15", phys: "bg-muted" };
  const ore = mt.ore;
  const nMetal = ore ? (mass / ore.M) * ore.metalPer : 0;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div className="mb-3 overflow-x-auto">
          <div className="flex min-w-[560px] gap-1">
            {METALS.map((x) => (
              <button
                key={x.sym}
                onClick={() => setSym(x.sym)}
                aria-pressed={sym === x.sym}
                className={cn(
                  "flex flex-1 cursor-pointer flex-col items-center rounded-md py-1.5 leading-tight hover:outline-2 hover:outline-foreground/50",
                  zone[x.m],
                  sym === x.sym && "outline-2 outline-carmine",
                )}
              >
                <b className="text-[15px]">{x.sym}</b>
                <span className="text-[11px]">{x.name}</span>
              </button>
            ))}
          </div>
          <div className="mt-1 flex min-w-[560px] justify-between text-[12px] text-muted-foreground">
            <span>← 活泼，金属离子难得电子</span>
            <span>不活泼，金属离子易得电子 →</span>
          </div>
        </div>
        <div ref={wrapRef} className="relative h-[clamp(320px,32vw,380px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`${mt.name}的冶炼：${METHOD[mt.m][0]}`} className="absolute inset-0 size-full" />
        </div>
      </div>
      <div className="grid content-start gap-3">
        <div>
          <b className="font-serif text-3xl">{mt.sym}</b> <span className="text-lg">{mt.name}</span>
        </div>
        <div className="rounded-lg bg-panel p-3 text-[15px]">
          <p className="font-semibold">
            {METHOD[mt.m][0]}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{METHOD[mt.m][1]}。</p>
          <p className="mt-2">{mt.eq}</p>
        </div>
        {ore ? (
          <>
            <LabeledSlider label={`原料 ${ore.f} 的质量`} ariaLabel="原料质量" value={mass} display={`${mass} g`} min={10} max={500} step={1} onChange={setMass} />
            <Readout
              cols={2}
              cells={[
                { label: `n(${ore.f})`, value: `${sig(mass / ore.M, 3)} mol` },
                { label: `最多得到 ${mt.sym}`, value: `${sig(nMetal * ore.Mm, 3)} g`, tone: "red" },
                { label: "金属元素质量分数", value: `${sig(((ore.metalPer * ore.Mm) / ore.M) * 100, 3)}%`, tone: "blue" },
                { label: "关系", value: `1 ${ore.f} → ${ore.metalPer} ${mt.sym}` },
              ]}
            />
          </>
        ) : (
          <p className="text-sm text-muted-foreground">这种金属不设质量计算，换 Na、Mg、Al、Fe、Cu、Hg、Ag 可以算产量。</p>
        )}
      </div>
    </div>
  );
}
