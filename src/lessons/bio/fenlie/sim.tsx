"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, tone, useTicker } from "../_kit";

export type CellKind = "animal" | "plant";
/** Phase boundaries on a 0–1 cycle (interphase drawn shorter than in reality so mitosis is visible). */
export const PH = [
  { name: "间期 G₁", a: 0, b: 0.2 },
  { name: "间期 S（DNA 复制）", a: 0.2, b: 0.4 },
  { name: "间期 G₂", a: 0.4, b: 0.55 },
  { name: "前期", a: 0.55, b: 0.67 },
  { name: "中期", a: 0.67, b: 0.77 },
  { name: "后期", a: 0.77, b: 0.87 },
  { name: "末期", a: 0.87, b: 1 },
] as const;
export const phaseOf = (t: number) => PH.find((p) => t >= p.a && t < p.b) ?? PH[PH.length - 1];
const local = (t: number, i: number) => Math.max(0, Math.min(1, (t - PH[i].a) / (PH[i].b - PH[i].a)));
/** Mid-point of a phase, for jump buttons and tests. */
export const mid = (name: (typeof PH)[number]["name"]) => {
  const p = PH.find((q) => q.name === name)!;
  return (p.a + p.b) / 2;
};

/** Counts in one cell whose body cells have 2n chromosomes. The cell splits at t = 0.985. */
export function counts(t: number, n2: number) {
  const rep = local(t, 1);
  if (t < PH[1].a) return { chr: n2, cht: 0, dna: n2 };
  if (t < PH[3].a) return { chr: n2, cht: 2 * n2 * rep, dna: n2 * (1 + rep) };
  if (t < PH[5].a) return { chr: n2, cht: 2 * n2, dna: 2 * n2 };
  if (t < 0.985) return { chr: 2 * n2, cht: 0, dna: 2 * n2 };
  return { chr: n2, cht: 0, dna: n2 };
}

/** Two homologous pairs: dark = from the father, light = from the mother. Sister chromatids share a colour. */
const CHROMS = [
  { L: 46, col: "#c9403c" },
  { L: 46, col: "#f0938a" },
  { L: 28, col: "#2f6fc4" },
  { L: 28, col: "#86b4ee" },
];
const SCATTER: [number, number, number][] = [
  [-0.4, -0.25, 0.5],
  [0.35, -0.3, -0.7],
  [-0.25, 0.35, 1.1],
  [0.3, 0.3, -0.2],
];

function rod(ctx: CanvasRenderingContext2D, x: number, y: number, ang: number, L: number, col: string, w: number, off: number) {
  const ux = Math.cos(ang),
    uy = Math.sin(ang);
  const sx = -uy * off,
    sy = ux * off;
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + sx - ux * 0.38 * L, y + sy - uy * 0.38 * L);
  ctx.lineTo(x + sx + ux * 0.62 * L, y + sy + uy * 0.62 * L);
  ctx.stroke();
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, t: number, kind: CellKind, n2: number) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const wide = W >= 680;
  const cellArea = wide ? { x: 0, y: 0, w: W * 0.5, h: H } : { x: 0, y: 0, w: W, h: H * 0.55 };
  const plot = wide ? { L: W * 0.5 + 52, T: 54, W: W * 0.5 - 74, H: H - 104 } : { L: 52, T: H * 0.55 + 44, W: W - 70, H: H * 0.45 - 84 };
  const cx = cellArea.x + cellArea.w / 2,
    cy = cellArea.y + cellArea.h / 2 + 6;
  const R = Math.min(cellArea.w * 0.42, cellArea.h * 0.36);
  const cyto = tone(C, "#fbf6ef", "#20232a");
  const wall = tone(C, "#6a8f3c", "#8ab35a");
  const envCol = tone(C, "#8e6fc1", "#a98fe0");
  const envFill = tone(C, "#eee7f8", "#2c2638");
  const pro = local(t, 3),
    ana = local(t, 5),
    telo = local(t, 6);
  const inInter = t < PH[3].a,
    inPro = t >= PH[3].a && t < PH[4].a,
    inMeta = t >= PH[4].a && t < PH[5].a,
    inAna = t >= PH[5].a && t < PH[6].a,
    inTelo = t >= PH[6].a;
  const P = R * 0.66; // pole distance from the centre
  const split = inTelo ? Math.min(1, telo * 1.25) : 0;
  const dX = P * 0.84; // where the daughter nuclei sit
  const rn = R * 0.5; // nucleus radius

  // ---- cell body ----
  if (kind === "animal") {
    const r = R * (1 - 0.3 * split),
      o = R * 0.55 * split;
    ctx.fillStyle = cyto;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + s * o, cy, r, 0, 7);
      ctx.fill();
    }
    for (const s of [-1, 1]) {
      ctx.save();
      if (split > 0) {
        ctx.beginPath();
        ctx.rect(0, 0, W, H);
        ctx.arc(cx - s * o, cy, r, 0, 7);
        ctx.clip("evenodd");
      }
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx + s * o, cy, r, 0, 7);
      ctx.stroke();
      ctx.restore();
    }
    if (split > 0.15 && split < 1) txt("细胞膜向内凹陷（缢裂）", cx, cy + R * 0.98, C.mute, "center", "12px " + FF);
  } else {
    const w = R * 2.2,
      h = R * 1.8;
    ctx.fillStyle = cyto;
    ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
    ctx.strokeStyle = wall;
    ctx.lineWidth = 5;
    ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
    if (split > 0) {
      ctx.lineWidth = 4;
      ctx.setLineDash([6, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, cy - (h / 2) * split);
      ctx.lineTo(cx, cy + (h / 2) * split);
      ctx.stroke();
      ctx.setLineDash([]);
      txt(split < 1 ? "细胞板 → 细胞壁" : "新的细胞壁", cx + 8, cy - (h / 2) * split + 14, wall, "left", "600 12px " + FF);
    }
  }

  // ---- spindle ----
  const spA = inPro ? Math.max(0, (pro - 0.3) / 0.7) : inMeta || inAna ? 1 : inTelo ? Math.max(0, 1 - telo * 2.2) : 0;
  if (spA > 0) {
    ctx.strokeStyle = alpha(C.mute, 0.55 * spA);
    ctx.lineWidth = 1;
    for (const s of [-1, 1]) {
      const px = cx + s * P * 1.05;
      for (const k of [-0.55, -0.32, -0.11, 0.11, 0.32, 0.55]) {
        ctx.beginPath();
        // animal: fibres radiate from the centrioles; plant: from the two ends of the cell
        ctx.moveTo(px, kind === "animal" ? cy : cy + k * R * 0.55);
        ctx.quadraticCurveTo(cx + s * P * 0.4, cy + k * R * 0.95, cx, cy + k * R * 0.8);
        ctx.stroke();
      }
    }
    const lab = kind === "animal" ? "中心体发出星射线形成纺锤体" : "细胞两极发出纺锤丝形成纺锤体";
    if (inPro && pro >= 0.55) txt(lab, cx, cellArea.y + 38, C.mute, "center", "12px " + FF);
  }

  // ---- centrosomes (animal cells only) ----
  if (kind === "animal") {
    const home = [cx - R * 0.55, cy - R * 0.6];
    const pts: [number, number][] = [];
    if (t < PH[1].a) pts.push([home[0], home[1]]);
    else if (inInter) pts.push([home[0] - 5, home[1]], [home[0] + 5, home[1]]);
    else {
      const k = inPro ? Math.min(1, pro * 1.6) : 1;
      for (const s of [-1, 1]) {
        // in telophase each centrosome stays just outside its daughter nucleus
        const tx = cx + s * (inTelo ? P * 1.05 + (dX + rn * 0.66 + 14 - P * 1.05) * split : P * 1.05);
        pts.push([home[0] + s * 5 + (tx - home[0] - s * 5) * k, home[1] + (cy - home[1]) * k]);
      }
    }
    for (const [x, y] of pts) {
      if (!inInter && !inTelo) {
        ctx.strokeStyle = alpha(C.mute, 0.6);
        ctx.lineWidth = 1;
        for (let k = 0; k < 10; k++) {
          const g = (k / 10) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.cos(g) * 13, y + Math.sin(g) * 13);
          ctx.stroke();
        }
      }
      ctx.fillStyle = tone(C, "#3e4d63", "#a8b6cc");
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, 7);
      ctx.fill();
    }
    if (t >= PH[1].a && inInter) txt("中心体已复制", home[0] + 10, home[1] - 12, C.mute, "left", "11px " + FF);
  }

  // ---- nucleus ----
  const env = inInter ? 1 : inPro ? 1 - pro : 0;
  if (env > 0) {
    ctx.fillStyle = alpha(envFill, env);
    ctx.strokeStyle = alpha(envCol, env);
    ctx.lineWidth = 2;
    ctx.setLineDash(inPro ? [5, 4] : []);
    ctx.beginPath();
    ctx.arc(cx, cy, rn, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    // nucleolus fades in prophase
    ctx.fillStyle = alpha(envCol, env);
    ctx.beginPath();
    ctx.arc(cx + rn * 0.3, cy - rn * 0.3, rn * 0.16, 0, 7);
    ctx.fill();
  }
  if (inInter) {
    // chromatin: thin threads; doubled after S phase
    const dbl = local(t, 1);
    ctx.lineWidth = 1.3;
    CHROMS.forEach((c, i) => {
      for (const d of dbl > 0 ? [-1.5, 1.5] : [0]) {
        if (d > 0 && dbl === 0) continue;
        ctx.strokeStyle = alpha(c.col, d > 0 ? 0.75 * dbl : 0.85);
        ctx.beginPath();
        for (let k = 0; k <= 30; k++) {
          const g = k / 30;
          const x = cx - rn * 0.72 + g * rn * 1.3,
            y = cy + (i - 1.5) * rn * 0.34 + Math.sin(g * 13 + i * 1.7) * rn * 0.08 + d;
          if (k) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
    });
    txt(t >= PH[1].a && t < PH[2].a ? "DNA 复制、有关蛋白质合成" : "染色质（细丝状）", cx, cy + rn + 18, t >= PH[1].a && t < PH[2].a ? C.blue : C.mute, "center", "600 12px " + FF);
  }
  if (inTelo) {
    const a = Math.max(0, (telo - 0.3) / 0.7);
    for (const s of [-1, 1]) {
      ctx.strokeStyle = alpha(envCol, a);
      ctx.fillStyle = alpha(envFill, a * 0.8);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx + s * dX, cy, rn * 0.66, 0, 7);
      ctx.fill();
      ctx.stroke();
    }
    if (a > 0.3) txt("核膜、核仁重新出现", cx, cellArea.y + 38, C.mute, "center", "12px " + FF);
  }

  // ---- chromosomes ----
  if (!inInter) {
    const gapY = R * 0.33;
    const w = Math.max(3.5, R * 0.045);
    CHROMS.forEach((c, i) => {
      const L = c.L * (R / 150);
      const my = cy + (i - 1.5) * gapY;
      if (inPro || inMeta) {
        const k = inPro ? Math.max(0, (pro - 0.45) / 0.55) : 1;
        const [sx, sy, sa] = SCATTER[i];
        const x = cx + sx * rn * (1 - k),
          y = cy + sy * rn * (1 - k) + (my - cy) * k;
        const ang = sa * (1 - k) + (Math.PI / 2) * k;
        const thick = inPro ? 0.55 + 0.45 * Math.min(1, pro * 2) : 1;
        rod(ctx, x, y, ang, L, c.col, w * thick, -w * 0.62);
        rod(ctx, x, y, ang, L, c.col, w * thick, w * 0.62);
        ctx.fillStyle = C.ink;
        ctx.beginPath();
        ctx.arc(x, y, w * 0.6, 0, 7);
        ctx.fill();
      } else {
        // anaphase: centromeres split, the two sister chromatids are pulled to opposite poles
        const q = inAna ? ana : 1;
        const fade = inTelo ? Math.max(0.3, 1 - telo) : 1;
        for (const s of [-1, 1]) {
          const x = cx + s * (w * 0.7 + (dX - w * 0.7) * q);
          const y = cy + (my - cy) * (1 - 0.5 * q);
          const bend = Math.min(1, q * 1.4);
          const back = -s * bend * 0.6;
          ctx.strokeStyle = alpha(c.col, fade);
          ctx.lineWidth = w;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(x + back * 0.38 * L, y - 0.38 * L * (1 - bend * 0.45));
          ctx.lineTo(x, y);
          ctx.lineTo(x + back * 0.62 * L, y + 0.62 * L * (1 - bend * 0.45));
          ctx.stroke();
          ctx.fillStyle = alpha(C.ink, fade);
          ctx.beginPath();
          ctx.arc(x, y, w * 0.45, 0, 7);
          ctx.fill();
        }
      }
    });
    if (inMeta) {
      ctx.strokeStyle = alpha(C.red, 0.4);
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, cy - R * 0.85);
      ctx.lineTo(cx, cy + R * 0.85);
      ctx.stroke();
      ctx.setLineDash([]);
      txt("着丝粒排在赤道板上（赤道板是位置，不是结构）", cx, cellArea.y + 38, C.red, "center", "12px " + FF);
    }
    if (inAna) txt("着丝粒分裂，姐妹染色单体分开，移向两极", cx, cellArea.y + 38, C.mute, "center", "12px " + FF);
    if (inPro && pro < 0.55) txt("染色质螺旋缩短变粗成为染色体，核膜、核仁逐渐消失", cx, cellArea.y + 38, C.mute, "center", "12px " + FF);
  }
  txt(phaseOf(t).name, cellArea.x + 12, 16, C.ink, "left", "700 15px " + FF);
  txt(`2n = ${n2}，图中只画 4 条作代表`, cellArea.x + 12, cellArea.y + cellArea.h - 12, C.mute, "left", "11px " + FF);

  // ---- graph of counts per cell ----
  const X = (x: number) => plot.L + x * plot.W;
  const yMax = 2 * n2 * 1.18;
  const Y = (v: number) => plot.T + plot.H - (v / yMax) * plot.H;
  PH.forEach((p, i) => {
    if (i < 3) return;
    ctx.fillStyle = alpha(C.blue, i % 2 ? 0.05 : 0.11);
    ctx.fillRect(X(p.a), plot.T, X(p.b) - X(p.a), plot.H);
    txt(p.name, (X(p.a) + X(p.b)) / 2, plot.T + plot.H + 13, C.mute, "center", "11px " + FF);
  });
  ctx.strokeStyle = alpha(C.mute, 0.5);
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 3]);
  for (const x of [PH[1].a, PH[2].a]) {
    ctx.beginPath();
    ctx.moveTo(X(x), plot.T);
    ctx.lineTo(X(x), plot.T + plot.H);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  txt("G₁", (X(0) + X(PH[1].a)) / 2, plot.T + plot.H + 13, C.mute, "center", "11px " + FF);
  txt("S", (X(PH[1].a) + X(PH[1].b)) / 2, plot.T + plot.H + 13, C.mute, "center", "11px " + FF);
  txt("G₂", (X(PH[2].a) + X(PH[2].b)) / 2, plot.T + plot.H + 13, C.mute, "center", "11px " + FF);
  txt("间期", (X(0) + X(PH[2].b)) / 2, plot.T + plot.H + 28, C.mute, "center", "11px " + FF);
  txt("分裂期", (X(PH[3].a) + X(1)) / 2, plot.T + plot.H + 28, C.mute, "center", "11px " + FF);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(plot.L, plot.T);
  ctx.lineTo(plot.L, plot.T + plot.H);
  ctx.lineTo(plot.L + plot.W, plot.T + plot.H);
  ctx.stroke();
  for (const v of [n2, 2 * n2]) {
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plot.L, Y(v));
    ctx.lineTo(plot.L + plot.W, Y(v));
    ctx.stroke();
    txt(v === n2 ? `2n=${n2}` : `4n=${2 * n2}`, plot.L - 5, Y(v), C.mute, "right", "11px " + FF);
  }
  txt("0", plot.L - 5, plot.T + plot.H, C.mute, "right", "11px " + FF);
  txt("一个细胞中的数目", plot.L, plot.T - 30, C.ink, "left", "600 12px " + FF);
  const series: { key: "chr" | "cht" | "dna"; col: string; name: string; dash?: number[]; dy: number }[] = [
    { key: "dna", col: C.blue, name: "核 DNA", dy: 2.5 },
    { key: "chr", col: C.red, name: "染色体", dy: -2.5 },
    { key: "cht", col: tone(C, "#7a6a2a", "#d6c27a"), name: "染色单体", dash: [6, 4], dy: 0 },
  ];
  let lx = plot.L;
  for (const s of series) {
    ctx.strokeStyle = s.col;
    ctx.lineWidth = 2.4;
    ctx.setLineDash(s.dash ?? []);
    ctx.beginPath();
    for (let i = 0; i <= 500; i++) {
      const x = i / 500;
      const v = counts(x, n2)[s.key];
      if (i) ctx.lineTo(X(x), Y(v) + s.dy);
      else ctx.moveTo(X(x), Y(v) + s.dy);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lx, plot.T - 12);
    ctx.lineTo(lx + 18, plot.T - 12);
    ctx.stroke();
    ctx.setLineDash([]);
    txt(s.name, lx + 22, plot.T - 12, s.col, "left", "600 11px " + FF);
    lx += 22 + ctx.measureText(s.name).width + 14;
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(X(t), plot.T);
  ctx.lineTo(X(t), plot.T + plot.H);
  ctx.stroke();
}

export type FlHandle = { at: (t: number, kind?: CellKind) => void };

const fmt = (v: number) => (Number.isInteger(v) ? String(v) : `${Math.round(v)}（复制中）`);

export function FenlieSim({ ref }: { ref?: React.Ref<FlHandle> }) {
  const [t, setT] = React.useState(0.1);
  const [kind, setKind] = React.useState<CellKind>("animal");
  const [n2, setN2] = React.useState(4);
  const [play, setPlay] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  useTicker(play, (dt) => setT((x) => (x + dt / 28) % 1));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, t, kind, n2), [t, kind, n2]);
  React.useImperativeHandle(ref, () => ({
    at(x, k) {
      setT(x);
      if (k) setKind(k);
      setPlay(false);
      bringIntoView(rootRef.current);
    },
  }));
  const c = counts(t, n2);
  const jump = (x: number) => (setT(x), setPlay(false));
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[600px] overflow-hidden rounded-lg border bg-background lg:h-[460px]">
          <canvas ref={canvasRef} role="img" aria-label={`有丝分裂示意：${phaseOf(t).name}，染色体 ${c.chr} 条，核 DNA ${Math.round(c.dna)} 个`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">红、蓝各是一对同源染色体（深色来自父方，浅色来自母方）。姐妹染色单体颜色相同，后期分到两极，两个子细胞各得一整套。右图（手机在下方）竖线是当前时刻。</p>
      </div>
      <div className="grid content-start gap-4">
        <Seg
          label="细胞"
          value={kind}
          options={[
            { value: "animal" as CellKind, label: "动物细胞" },
            { value: "plant" as CellKind, label: "高等植物细胞" },
          ]}
          onChange={setKind}
        />
        <Seg
          label="体细胞染色体数 2n"
          value={n2}
          options={[
            { value: 4, label: "4" },
            { value: 8, label: "8（果蝇）" },
            { value: 46, label: "46（人）" },
          ]}
          onChange={setN2}
        />
        <LabeledSlider label="细胞周期进程" value={Math.round(t * 1000)} display={phaseOf(t).name} min={0} max={999} step={1} onChange={(v) => jump(v / 1000)} ariaLabel="细胞周期进程" />
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setPlay(!play)}>{play ? "暂停" : "播放"}</Button>
          <Button variant="outline" size="sm" onClick={() => jump(mid("间期 S（DNA 复制）"))}>
            间期
          </Button>
          {PH.slice(3).map((p) => (
            <Button key={p.name} variant="outline" size="sm" onClick={() => jump((p.a + p.b) / 2)}>
              {p.name}
            </Button>
          ))}
        </div>
        <Readout
          cells={[
            { label: "染色体", value: fmt(c.chr), tone: "red" },
            { label: "染色单体", value: fmt(c.cht) },
            { label: "核 DNA", value: fmt(c.dna), tone: "blue" },
          ]}
          cols={3}
        />
      </div>
    </div>
  );
}
