"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg, Toggles } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";
import { fm } from "@/lib/utils";

import { alpha, useTicker } from "../_kit";

/* ---------------- typhoon (northern hemisphere) ---------------- */

const TRACK = { a: [820, 120], b: [230, 640] } as const; // km, x east, y north
export const trackAt = (t: number) => [TRACK.a[0] + (TRACK.b[0] - TRACK.a[0]) * t, TRACK.a[1] + (TRACK.b[1] - TRACK.a[1]) * t];
const dirX = TRACK.b[0] - TRACK.a[0],
  dirY = TRACK.b[1] - TRACK.a[1];
const dl = Math.hypot(dirX, dirY);
const RIGHT = [dirY / dl, -dirX / dl]; // to the right of the direction of motion
export const cityPos = (side: "R" | "L") => {
  const m = trackAt(0.5);
  const s = side === "R" ? 1 : -1;
  return [m[0] + s * 110 * RIGHT[0], m[1] + s * 110 * RIGHT[1]];
};
const EYE = 25,
  RMAX = 60,
  VMAX = 50; // km, km, m/s
export function windAt(px: number, py: number, t: number) {
  const [cx, cy] = trackAt(t);
  const rx = px - cx,
    ry = py - cy;
  const r = Math.hypot(rx, ry);
  const v = r < EYE ? (VMAX * 0.15 * r) / EYE : r < RMAX ? VMAX * (0.15 + (0.85 * (r - EYE)) / (RMAX - EYE)) : VMAX * Math.pow(RMAX / r, 0.6);
  const ux = rx / (r || 1),
    uy = ry / (r || 1);
  const a = (20 * Math.PI) / 180; // inflow angle
  // anticlockwise tangent (-uy, ux), turned inward by a
  const wx = Math.cos(a) * -uy - Math.sin(a) * ux,
    wy = Math.cos(a) * ux - Math.sin(a) * uy;
  return { r, v, wx, wy };
}
const DIR8 = ["东", "东北", "北", "西北", "西", "西南", "南", "东南"];
/** Name of the direction the wind blows FROM (e.g. 北风). */
export function windName(wx: number, wy: number) {
  const ang = Math.atan2(-wy, -wx); // where it comes from
  const k = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
  return `${DIR8[k]}风`;
}
export const beaufort = (v: number) => (v < 0.3 ? 0 : v < 1.6 ? 1 : v < 3.4 ? 2 : v < 5.5 ? 3 : v < 8 ? 4 : v < 10.8 ? 5 : v < 13.9 ? 6 : v < 17.2 ? 7 : v < 20.8 ? 8 : v < 24.5 ? 9 : v < 28.5 ? 10 : v < 32.7 ? 11 : v < 37 ? 12 : v < 41.5 ? 13 : v < 46.2 ? 14 : v < 51 ? 15 : 16);

/* ---------------- earthquake early warning ---------------- */

export const VP = 6,
  VS = 3.5; // km/s

/* ---------------- landslides and debris flows ---------------- */

export function riskOf(slope: number, rain: number, veg: boolean, loose: boolean) {
  const s = Math.max(0, Math.min(1, (slope - 10) / 30));
  const r = Math.max(0, Math.min(1, rain / 150));
  let x = 0.55 * s + 0.55 * r + (veg ? -0.25 : 0.1) + (loose ? 0.3 : 0);
  if (slope < 8) x = Math.min(x, 0.2);
  return Math.max(0, Math.min(1, x));
}
export const riskName = (x: number) => (x < 0.35 ? "低" : x < 0.6 ? "中" : x < 0.8 ? "高" : "极高");

type Mode = "typhoon" | "quake" | "slide";
export type ZhCfg = { mode: Mode; t: number; side: "R" | "L"; dist: number; t0: number; slope: number; rain: number; veg: boolean; loose: boolean };
export const START: ZhCfg = { mode: "typhoon", t: 0.2, side: "R", dist: 120, t0: 10, slope: 30, rain: 60, veg: true, loose: false };

function drawTyphoon(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: ZhCfg) {
  const { txt, seg, dot, arrow } = makePen(ctx, C);
  const sc = Math.min((W - 20) / 1000, (H - 110) / 760);
  const ox = (W - 1000 * sc) / 2,
    oy = 30;
  const X = (x: number) => ox + x * sc,
    Y = (y: number) => oy + (760 - y) * sc;
  ctx.fillStyle = alpha("#5aa0e0", 0.14);
  ctx.fillRect(X(0), Y(760), 1000 * sc, 760 * sc);
  // track
  ctx.strokeStyle = alpha(C.ink, 0.5);
  ctx.setLineDash([6, 5]);
  ctx.lineWidth = 1.5;
  seg(X(TRACK.a[0]), Y(TRACK.a[1]), X(TRACK.b[0]), Y(TRACK.b[1]));
  ctx.setLineDash([]);
  const [cx, cy] = trackAt(c.t);
  // cloud spiral
  for (let k = 0; k < 3; k++) {
    ctx.strokeStyle = alpha("#7d8ea3", 0.55 - k * 0.12);
    ctx.lineWidth = 10 - k * 2;
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const th = (i / 120) * Math.PI * 2.2 + (k * Math.PI * 2) / 3;
      const r = (EYE + i * 1.6) * sc;
      const x = X(cx) + r * Math.cos(th),
        y = Y(cy) - r * Math.sin(th);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  ctx.fillStyle = alpha("#7d8ea3", 0.35);
  ctx.beginPath();
  ctx.arc(X(cx), Y(cy), RMAX * sc * 1.3, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(X(cx), Y(cy), EYE * sc * 0.6, 0, 7);
  ctx.fill();
  txt("台风眼", X(cx), Y(cy) + RMAX * sc * 1.3 + 12, C.ink, "center", "600 11px " + FF);
  // wind field arrows
  for (let gx = 50; gx < 1000; gx += 100)
    for (let gy = 50; gy < 760; gy += 100) {
      const w = windAt(gx, gy, c.t);
      if (w.r < EYE) continue;
      const L = Math.min(34, 6 + w.v * 0.6) * (sc / 0.6);
      arrow(X(gx) - (w.wx * L) / 2, Y(gy) + (w.wy * L) / 2, X(gx) + (w.wx * L) / 2, Y(gy) - (w.wy * L) / 2, alpha(C.blue, 0.5), 1.5);
    }
  // the city and its wind history
  const [px, py] = cityPos(c.side);
  const w = windAt(px, py, c.t);
  dot(X(px), Y(py), 7, C.red, "#ffffff");
  const L = 40;
  arrow(X(px) - w.wx * L, Y(py) + w.wy * L, X(px), Y(py), C.red, 3, true);
  txt("观测点", X(px) + 10, Y(py) + 14, C.red, "left", "700 12px " + FF);
  txt("移动方向", X(TRACK.b[0]) + 6, Y(TRACK.b[1]) + 14, C.mute, "left", "11px " + FF);
  arrow(X(trackAt(0.9)[0]), Y(trackAt(0.9)[1]), X(TRACK.b[0]), Y(TRACK.b[1]), C.ink, 2);
  // timeline of wind direction at the city
  const ty = H - 40;
  const n = 11;
  txt("观测点的风向变化（箭头表示风吹去的方向）：", 10, ty - 30, C.ink, "left", "600 12px " + FF);
  for (let i = 0; i < n; i++) {
    const tt = i / (n - 1);
    const ww = windAt(px, py, tt);
    const x = 24 + (i * (W - 48)) / (n - 1);
    const on = Math.abs(tt - c.t) < 0.05;
    arrow(x - ww.wx * 12, ty + ww.wy * 12, x + ww.wx * 12, ty - ww.wy * 12, on ? C.red : C.ink, on ? 3 : 1.8);
    if (i % 2 === 0) txt(windName(ww.wx, ww.wy), x, ty + 24, on ? C.red : C.mute, "center", "11px " + FF);
  }
  txt("N ↑", W - 10, 14, C.ink, "right", "700 12px " + FF);
  txt("台风过境（北半球，逆时针旋转）", 10, 14, C.ink, "left", "600 13px " + FF);
}

function drawQuake(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: ZhCfg, t: number) {
  const { txt, seg, dot } = makePen(ctx, C);
  const R = 320; // km shown
  const sc = Math.min(W - 30, H - 90) / (2 * R);
  const cx = W * 0.5 - Math.min(W * 0.25, 200),
    cy = H * 0.46;
  const blind = VS * c.t0;
  ctx.fillStyle = alpha(C.red, 0.12);
  ctx.beginPath();
  ctx.arc(cx, cy, blind * sc, 0, 7);
  ctx.fill();
  ctx.strokeStyle = alpha(C.red, 0.6);
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(cx, cy, blind * sc, 0, 7);
  ctx.stroke();
  ctx.setLineDash([]);
  txt("预警盲区", cx, cy - blind * sc - 8, C.red, "center", "600 11px " + FF);
  // wave fronts
  const wave = (v: number, col: string, name: string) => {
    const r = v * t * sc;
    if (r <= 0) return;
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 7);
    ctx.stroke();
    txt(name, cx + r * 0.7, cy - r * 0.7 - 6, col, "left", "700 12px " + FF);
  };
  wave(VP, C.blue, "纵波 P");
  wave(VS, C.red, "横波 S");
  dot(cx, cy, 6, "#222");
  txt("震中", cx, cy + 16, C.ink, "center", "700 12px " + FF);
  // city
  const ccx = cx + c.dist * sc;
  ctx.strokeStyle = alpha(C.ink, 0.3);
  ctx.lineWidth = 1;
  seg(cx, cy, ccx, cy);
  txt(`${c.dist} km`, (cx + ccx) / 2, cy - 10, C.mute, "center", "11px " + FF);
  const tS = c.dist / VS;
  const warned = t >= c.t0;
  const hit = t >= tS;
  ctx.fillStyle = hit ? C.red : warned ? "#d99a00" : C.ink;
  ctx.fillRect(ccx - 8, cy - 8, 16, 16);
  const msg = hit ? "横波到达，强烈晃动" : warned ? "收到预警，赶快避险！" : "城市";
  const mcol = hit ? C.red : warned ? "#9a6b12" : C.ink;
  if (W < 560) txt(msg, Math.min(ccx, W - 70), cy + 24, mcol, "center", "700 12px " + FF);
  else txt(msg, ccx + 12, cy + 2, mcol, "left", "700 12px " + FF);
  // time bar
  const by = H - 34,
    bx0 = 20,
    bx1 = W - 20;
  const T = Math.max(tS * 1.2, c.t0 * 1.5, 20);
  const BX = (s: number) => bx0 + (s / T) * (bx1 - bx0);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  seg(bx0, by, bx1, by);
  const mark = (s: number, col: string, name: string, up: boolean) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    seg(BX(s), by - 8, BX(s), by + 8);
    txt(name, BX(s), up ? by - 16 : by + 18, col, "center", "600 11px " + FF);
  };
  ctx.fillStyle = alpha("#d99a00", 0.35);
  if (tS > c.t0) ctx.fillRect(BX(c.t0), by - 6, BX(tS) - BX(c.t0), 12);
  mark(0, C.ink, "地震发生", false);
  mark(c.t0, "#9a6b12", "发出预警", true);
  mark(tS, C.red, "横波到达城市", false);
  dot(BX(Math.min(t, T)), by, 5, C.blue);
  txt(`t = ${fm(t)} s`, 10, 16, C.ink, "left", "600 13px " + FF);
  if (W >= 560) txt("地震预警（示意）：预警信息以电磁波传播，几乎瞬间到达", W - 10, 16, C.mute, "right", "12px " + FF);
}

function drawSlide(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: ZhCfg) {
  const { txt, seg } = makePen(ctx, C);
  const risk = riskOf(c.slope, c.rain, c.veg, c.loose);
  const gy = H - 30;
  const x0 = W * 0.08,
    x1 = W * 0.72;
  const ang = (c.slope * Math.PI) / 180;
  const topY = Math.max(60, gy - (x1 - x0) * Math.tan(ang));
  const slopeY = (x: number) => gy - (x - x0) * ((gy - topY) / (x1 - x0));
  // rain
  ctx.strokeStyle = alpha(C.blue, 0.55);
  ctx.lineWidth = 1.2;
  const drops = Math.round(c.rain / 3);
  for (let i = 0; i < drops; i++) {
    const x = ((i * 97) % 1000) / 1000 * W,
      y = 20 + (((i * 61) % 1000) / 1000) * (H * 0.5);
    seg(x, y, x - 3, y + 10);
  }
  // bedrock and the loose layer
  ctx.fillStyle = "#9a8f80";
  ctx.beginPath();
  ctx.moveTo(x0, gy);
  ctx.lineTo(x1, topY + 26);
  ctx.lineTo(W, topY + 26);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.lineTo(0, gy);
  ctx.closePath();
  ctx.fill();
  const slip = risk >= 0.8 ? 0.35 : risk >= 0.6 ? 0.12 : 0;
  ctx.fillStyle = c.loose ? "#b98d5c" : "#c9a878";
  ctx.beginPath();
  ctx.moveTo(x0, gy);
  for (let i = 0; i <= 40; i++) {
    const x = x0 + ((x1 - x0) * i) / 40;
    ctx.lineTo(x, slopeY(x) - 2);
  }
  ctx.lineTo(W, topY - 2);
  ctx.lineTo(W, topY + 26);
  ctx.lineTo(x1, topY + 26);
  ctx.closePath();
  ctx.fill();
  if (slip > 0) {
    // a slab detaches and moves down-slope; debris piles at the foot
    const sx0 = x0 + (x1 - x0) * (0.35 - slip),
      sx1 = x0 + (x1 - x0) * (0.75 - slip);
    ctx.fillStyle = "#8a6440";
    ctx.beginPath();
    ctx.moveTo(sx0, slopeY(sx0) - 2);
    ctx.lineTo(sx1, slopeY(sx1) - 2);
    ctx.lineTo(sx1, slopeY(sx1) - 18);
    ctx.lineTo(sx0 + 10, slopeY(sx0) - 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#8a6440";
    ctx.beginPath();
    ctx.ellipse(x0 - 10, gy - 6, 60 * slip * 3, 12 * slip * 3, 0, Math.PI, 0);
    ctx.fill();
    txt(risk >= 0.8 ? "滑坡、泥石流发生" : "坡体开始蠕动、出现裂缝", x0 + 20, gy - 40, C.red, "left", "700 13px " + FF);
  }
  if (c.veg) {
    for (let i = 1; i < 9; i++) {
      const x = x0 + ((x1 - x0) * i) / 9;
      const y = slopeY(x) - 2;
      ctx.fillStyle = "#6b4a2b";
      ctx.fillRect(x - 2, y - 18, 4, 18);
      ctx.fillStyle = "#3f8a4a";
      ctx.beginPath();
      ctx.ellipse(x, y - 22, 10, 8, 0, 0, 7);
      ctx.fill();
      ctx.strokeStyle = "#6b4a2b";
      ctx.lineWidth = 1;
      seg(x, y, x - 8, y + 12);
      seg(x, y, x + 8, y + 12);
    }
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  seg(0, gy, x0, gy);
  seg(x0, gy, x1, topY);
  seg(x1, topY, W, topY);
  txt(`坡度 ${c.slope}°`, x0 + 60, gy - 10, C.ink, "left", "600 12px " + FF);
  // risk gauge
  const gx = W - 30,
    gh = H * 0.5,
    gt = 40;
  ctx.fillStyle = alpha(C.ink, 0.08);
  ctx.fillRect(gx - 8, gt, 16, gh);
  ctx.fillStyle = risk < 0.35 ? "#4f9a58" : risk < 0.6 ? "#d99a00" : C.red;
  ctx.fillRect(gx - 8, gt + gh * (1 - risk), 16, gh * risk);
  txt("风险", gx, gt - 12, C.ink, "center", "600 12px " + FF);
  txt("滑坡、泥石流（示意）", 10, 16, C.ink, "left", "600 13px " + FF);
}

export type ZhHandle = { go: (c: Partial<ZhCfg>) => void };

export function ZaihaiSim({ ref }: { ref?: React.Ref<ZhHandle> }) {
  const [c, setC] = React.useState<ZhCfg>(START);
  const [qt, setQt] = React.useState(0);
  const [run, setRun] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const tEnd = Math.max((c.dist / VS) * 1.2, c.t0 * 1.5, 20);
  const playing = run && c.mode === "quake" && qt < tEnd;
  useTicker(playing, (dt) => setQt((x) => Math.min(tEnd, x + dt * (tEnd / 8))));
  const set = (p: Partial<ZhCfg>) => {
    setC((o) => ({ ...o, ...p }));
    setQt(0);
    setRun(false);
  };
  React.useImperativeHandle(ref, () => ({
    go(p) {
      setC((o) => ({ ...o, ...p }));
      setQt(0);
      setRun(p.mode === "quake");
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.mode === "typhoon") drawTyphoon(ctx, W, H, C, c);
      else if (c.mode === "quake") drawQuake(ctx, W, H, C, c, qt);
      else drawSlide(ctx, W, H, C, c);
    },
    [c, qt],
  );
  const [px, py] = cityPos(c.side);
  const w = windAt(px, py, c.t);
  const tS = c.dist / VS;
  const risk = riskOf(c.slope, c.rain, c.veg, c.loose);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[540px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(440px,46vw,540px)]">
          <canvas ref={canvasRef} role="img" aria-label="自然灾害示意图：台风过境、地震预警或滑坡泥石流" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意图：台风风场、地震波速度和滑坡风险都是简化模型。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "typhoon", label: "台风" }, { value: "quake", label: "地震预警" }, { value: "slide", label: "滑坡泥石流" }]} />
        {c.mode === "typhoon" && (
          <>
            <Seg label="观测点在台风路径的" value={c.side} onChange={(side) => set({ side })} options={[{ value: "R", label: "右侧" }, { value: "L", label: "左侧" }]} />
            <LabeledSlider label="台风移动的进程" ariaLabel="台风进程" value={c.t} display={`${Math.round(c.t * 100)}%`} min={0} max={1} step={0.01} onChange={(t) => set({ t })} />
            <Readout
              cols={2}
              cells={[
                { label: "观测点风向", value: windName(w.wx, w.wy), tone: "red" },
                { label: "风力（约）", value: `${beaufort(w.v)} 级`, tone: "blue" },
                { label: "距台风中心", value: `${Math.round(w.r)} km` },
              ]}
            />
            <p className="text-[14px] leading-relaxed">北半球台风是逆时针旋转、向中心辐合的气旋。路径右侧的风向顺时针转变，左侧的风向逆时针转变；台风眼经过时风雨骤停，之后风向突变、风雨再起。</p>
          </>
        )}
        {c.mode === "quake" && (
          <>
            <LabeledSlider label="城市到震中的距离" ariaLabel="震中距" value={c.dist} display={`${c.dist} km`} min={20} max={300} step={5} onChange={(dist) => set({ dist })} />
            <LabeledSlider label="从地震发生到发出预警" ariaLabel="预警发出时间" value={c.t0} display={`${c.t0} s`} min={3} max={20} step={1} onChange={(t0) => set({ t0 })} />
            <Button
              variant="fire"
              size="lg"
              onClick={() => {
                if (qt >= tEnd) {
                  setQt(0);
                  setRun(true);
                } else setRun(!playing);
              }}
            >
              {playing ? "暂停" : qt >= tEnd ? "再放一遍" : "发生地震"}
            </Button>
            <Readout
              cols={2}
              cells={[
                { label: "横波到达城市", value: `${fm(tS)} s`, tone: "red" },
                { label: "预警时间", value: tS > c.t0 ? `${fm(tS - c.t0)} s` : "没有（在盲区内）", tone: "blue" },
                { label: "盲区半径", value: `${fm(VS * c.t0)} km` },
              ]}
            />
            <p className="text-[14px] leading-relaxed">纵波传得快但破坏小，横波慢但破坏大。台站测到纵波后迅速算出震级和位置，用电磁波发出预警，抢在横波之前通知远处的城市；离震中太近的地方来不及预警，叫盲区。</p>
          </>
        )}
        {c.mode === "slide" && (
          <>
            <LabeledSlider label="坡度" ariaLabel="坡度" value={c.slope} display={`${c.slope}°`} min={5} max={45} step={1} onChange={(slope) => set({ slope })} />
            <LabeledSlider label="日降水量" ariaLabel="日降水量" value={c.rain} display={`${c.rain} mm`} min={0} max={200} step={5} onChange={(rain) => set({ rain })} />
            <Toggles
              items={[
                { key: "veg", label: "植被覆盖好" },
                { key: "loose", label: "有大量松散物质（如地震后）" },
              ]}
              value={{ veg: c.veg, loose: c.loose }}
              onChange={(k, on) => set({ [k]: on } as Partial<ZhCfg>)}
            />
            <Readout cols={2} cells={[{ label: "滑坡、泥石流风险", value: riskName(risk), tone: risk >= 0.6 ? "red" : "blue" }]} />
            <p className="text-[14px] leading-relaxed">泥石流形成需要三个条件：地形陡峻；有大量松散的固体物质；短时间内有大量水（暴雨、冰雪融水）。植被可以固土、截留雨水，降低风险。</p>
          </>
        )}
      </div>
    </div>
  );
}
