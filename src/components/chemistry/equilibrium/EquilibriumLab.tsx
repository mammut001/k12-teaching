"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import * as M from "./model";

export type LabAction = "compress" | "heat" | "arV" | "catalyst";
export type LabHandle = { demo: (a: LabAction) => void };

type Sample = { t: number; cA: number; cB: number; vf: number; vr: number };
type Ev = { t: number; kind: string; from: number; label: string };
type Dot = { b: boolean; u: number; v: number; du: number; dv: number; a: number; da: number };
type RGBA = [number, number, number, number];

const PAL: Record<string, string> = {
  bg: "var(--background)",
  ink: "var(--foreground)",
  mute: "var(--muted-foreground)",
  line: "var(--border)",
  panel: "var(--muted)",
  red: "var(--c-red)",
  blue: "var(--c-blue)",
  gas: "var(--c-gas)",
  cold: "var(--c-cold)",
  hot: "var(--c-hot)",
};
const FONT = '-apple-system,"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
const DOT_MOL = 0.001;
const WINDOW = 30;
const VMIN = 0.5;
const VMAX = 2;
const SPEEDS = [0.25, 1, 4];

const rgba = (c: RGBA | undefined, a?: number) => (c ? `rgba(${c[0]},${c[1]},${c[2]},${a ?? c[3]})` : "#888");
const sig = (x: number, n = 3) => (isFinite(x) ? String(+x.toPrecision(n)) : "∞");
const clampV = (v: number) => Math.min(VMAX, Math.max(VMIN, Math.round(v * 100) / 100));

function niceStep(max: number, n = 4) {
  const raw = max / n;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}

function newDot(b: boolean, u = Math.random(), v = Math.random()): Dot {
  const ang = Math.random() * Math.PI * 2;
  return { b, u, v, du: Math.cos(ang) * 0.35, dv: Math.sin(ang) * 0.35, a: Math.random() * 6.28, da: (Math.random() - 0.5) * 3 };
}

export function EquilibriumLab({ ref, caption }: { ref?: Ref<LabHandle>; caption?: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const synRef = useRef<HTMLCanvasElement>(null);
  const grRef = useRef<HTMLCanvasElement>(null);
  const palRef = useRef<HTMLSpanElement>(null);
  const colors = useRef<Record<string, RGBA>>({});
  const sim = useRef({
    s: { ...M.BASE } as M.ChemState,
    t: 0,
    hist: [] as Sample[],
    evs: [] as Ev[],
    dots: [] as Dot[],
    lastSample: -1,
    running: true,
    speed: 1,
    raf: 0,
    last: 0,
    lastRead: 0,
  });

  const [Tc, setTc] = useState(25);
  const [V, setV] = useState(1);
  const [cat, setCat] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [running, setRunning] = useState(true);
  const [msg, setMsg] = useState("");
  const [read, setRead] = useState(() => snapshot(M.BASE));

  function snapshot(s: M.ChemState) {
    const { cA, cB } = M.conc(s);
    const { vf, vr } = M.rates(s);
    const K = M.Kc(s.T);
    const Q = M.quotient(s);
    const rel = (vf - vr) / Math.max(vf, vr, 1e-12);
    const state = Math.abs(rel) < 0.01 ? "eq" : rel > 0 ? "fwd" : "rev";
    return { cA, cB, vf, vr, K, Q, p: M.pressure(s), state };
  }

  /* ---------- colours ---------- */
  const readColors = useCallback(() => {
    const probe = palRef.current;
    if (!probe) return;
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    const x = cv.getContext("2d", { willReadFrequently: true });
    if (!x) return;
    for (const k in PAL) {
      probe.style.color = PAL[k];
      const c = getComputedStyle(probe).color;
      x.clearRect(0, 0, 1, 1);
      x.fillStyle = "#000";
      x.fillStyle = c;
      x.fillRect(0, 0, 1, 1);
      const d = x.getImageData(0, 0, 1, 1).data;
      colors.current[k] = [d[0], d[1], d[2], +(d[3] / 255).toFixed(3)];
    }
  }, []);

  /* ---------- molecules ---------- */
  function syncDots() {
    const S = sim.current;
    const tA = Math.round(S.s.nA / DOT_MOL);
    const tB = Math.round(S.s.nB / DOT_MOL);
    const A = () => S.dots.filter((d) => !d.b);
    const B = () => S.dots.filter((d) => d.b);
    let guard = 0;
    while (guard++ < 200) {
      const a = A(), b = B();
      if (a.length >= tA + 2 && b.length < tB) {
        const [d1, d2] = [a[0], a[1]];
        S.dots = S.dots.filter((d) => d !== d1 && d !== d2);
        S.dots.push(newDot(true, (d1.u + d2.u) / 2, (d1.v + d2.v) / 2));
      } else if (a.length <= tA - 2 && b.length > tB) {
        const d = b[0];
        S.dots = S.dots.filter((x) => x !== d);
        S.dots.push(newDot(false, d.u, d.v), newDot(false, Math.min(1, d.u + 0.03), d.v));
      } else break;
    }
    let a = A(), b = B();
    while (a.length < tA) { S.dots.push(newDot(false)); a = A(); }
    while (a.length > tA) { const d = a[a.length - 1]; S.dots = S.dots.filter((x) => x !== d); a = A(); }
    while (b.length < tB) { S.dots.push(newDot(true)); b = B(); }
    while (b.length > tB) { const d = b[b.length - 1]; S.dots = S.dots.filter((x) => x !== d); b = B(); }
  }

  function moveDots(dt: number) {
    for (const d of sim.current.dots) {
      d.u += d.du * dt * 0.5;
      d.v += d.dv * dt;
      d.a += d.da * dt;
      if (d.u < 0) { d.u = -d.u; d.du = Math.abs(d.du); }
      if (d.u > 1) { d.u = 2 - d.u; d.du = -Math.abs(d.du); }
      if (d.v < 0) { d.v = -d.v; d.dv = Math.abs(d.dv); }
      if (d.v > 1) { d.v = 2 - d.v; d.dv = -Math.abs(d.dv); }
    }
  }

  /* ---------- history & events ---------- */
  function sample() {
    const S = sim.current;
    const { cA, cB } = M.conc(S.s);
    const { vf, vr } = M.rates(S.s);
    S.hist.push({ t: S.t, cA, cB, vf, vr });
    S.lastSample = S.t;
    while (S.hist.length && S.hist[0].t < S.t - WINDOW - 6) S.hist.shift();
    while (S.evs.length && S.evs[0].t < S.t - WINDOW - 6) S.evs.shift();
  }

  function addEvent(kind: string, from: number, label: (from: number) => string) {
    const S = sim.current;
    const last = S.evs[S.evs.length - 1];
    if (last && last.kind === kind && S.t - last.t < 1.5 && (kind === "T" || kind === "V")) {
      last.label = label(last.from);
    } else {
      S.evs.push({ t: S.t, kind, from, label: label(from) });
    }
  }

  /* ---------- drawing ---------- */
  function txt(x: CanvasRenderingContext2D, s: string, px: number, py: number, color: string, align: CanvasTextAlign = "left", font = "12px " + FONT) {
    x.font = font;
    x.textAlign = align;
    x.textBaseline = "middle";
    x.lineJoin = "round";
    x.lineWidth = 4;
    x.strokeStyle = rgba(colors.current.bg);
    x.strokeText(s, px, py);
    x.fillStyle = color;
    x.fillText(s, px, py);
  }

  function rrect(x: CanvasRenderingContext2D, a: number, b: number, w: number, h: number, r: number) {
    x.beginPath();
    x.roundRect(a, b, w, h, r);
  }

  function drawSyringe() {
    const cv = synRef.current;
    const x = cv?.getContext("2d");
    const C = colors.current;
    if (!cv || !x || !C.ink) return;
    const W = cv.clientWidth, H = cv.clientHeight;
    const S = sim.current, s = S.s, tc = s.T - 273.15;
    x.fillStyle = rgba(C.bg);
    x.fillRect(0, 0, W, H);

    const bx0 = 50, bx1 = W - 34, gasMax = bx1 - 10, Lg = gasMax - bx0;
    const bh = Math.min(118, H * 0.44), cy = H * 0.47, by0 = cy - bh / 2, by1 = cy + bh / 2;
    const xp = bx0 + (Lg * s.V) / VMAX;

    // water bath
    const dT = tc - 25;
    const bath = dT < 0 ? C.cold : C.hot;
    const ba = dT < 0 ? Math.min(0.32, (-dT / 25) * 0.32) : Math.min(0.32, (dT / 55) * 0.32);
    rrect(x, bx0 - 30, by0 - 26, bx1 - bx0 + 34, bh + 52, 12);
    x.fillStyle = rgba(bath, ba);
    x.fill();
    x.strokeStyle = rgba(C.line);
    x.lineWidth = 1;
    x.stroke();
    const bathName = tc <= 10 ? "冰水浴" : tc >= 40 ? "热水浴" : "水浴";
    txt(x, `${bathName} ${Math.round(tc)} ℃`, bx0 - 22, by1 + 14, rgba(C.ink), "left", "600 13px " + FONT);

    // nozzle + cap
    x.fillStyle = rgba(C.panel);
    x.strokeStyle = rgba(C.ink);
    x.lineWidth = 1.5;
    rrect(x, bx0 - 20, cy - 7, 20, 14, 2);
    x.fill();
    x.stroke();
    x.fillStyle = rgba(C.mute);
    rrect(x, bx0 - 27, cy - 10, 8, 20, 2);
    x.fill();

    // gas
    const { cA } = M.conc(s);
    const alpha = Math.min(0.9, 1 - Math.exp(-cA * 45));
    x.fillStyle = rgba(C.bg);
    x.fillRect(bx0, by0, bx1 - bx0, bh);
    x.fillStyle = rgba(C.gas, alpha);
    x.fillRect(bx0, by0, xp - bx0, bh);

    // molecules
    const ix0 = bx0 + 8, ix1 = xp - 8, iy0 = by0 + 8, iy1 = by1 - 8;
    for (const d of S.dots) {
      const px = ix0 + d.u * Math.max(1, ix1 - ix0), py = iy0 + d.v * (iy1 - iy0);
      if (!d.b) {
        x.beginPath();
        x.arc(px, py, 4.6, 0, 7);
        x.fillStyle = rgba(C.gas, 1);
        x.fill();
        x.lineWidth = 1.6;
        x.strokeStyle = rgba(C.bg, 0.95);
        x.stroke();
      } else {
        const ox = Math.cos(d.a) * 3.6, oy = Math.sin(d.a) * 3.6;
        for (const sgn of [-1, 1]) {
          x.beginPath();
          x.arc(px + sgn * ox, py + sgn * oy, 4, 0, 7);
          x.fillStyle = rgba(C.bg, 0.9);
          x.fill();
          x.lineWidth = 1.3;
          x.strokeStyle = rgba(C.ink, 0.8);
          x.stroke();
        }
      }
    }

    // barrel outline + scale
    x.strokeStyle = rgba(C.ink);
    x.lineWidth = 1.6;
    x.strokeRect(bx0, by0, bx1 - bx0, bh);
    x.fillStyle = rgba(C.ink);
    x.fillRect(bx1 - 2, by0 - 12, 4, bh + 24);
    for (const vv of [0.5, 1, 1.5, 2]) {
      const tx = bx0 + (Lg * vv) / VMAX;
      x.strokeStyle = rgba(C.ink);
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(tx, by0);
      x.lineTo(tx, by0 + 9);
      x.stroke();
      txt(x, `${vv} L`, tx, by0 - 12, rgba(C.mute), "center");
    }

    // piston + rod
    x.fillStyle = rgba(C.mute);
    x.fillRect(xp, by0 + 1, 9, bh - 2);
    x.fillStyle = rgba(C.mute, 0.55);
    x.fillRect(xp + 9, cy - 5, W - xp - 9, 10);

    // legend
    const ly = by1 + 44;
    x.beginPath();
    x.arc(bx0 - 18, ly, 4.6, 0, 7);
    x.fillStyle = rgba(C.gas, 1);
    x.fill();
    txt(x, "NO₂（红棕色）", bx0 - 9, ly, rgba(C.ink));
    const lx = bx0 + 104;
    for (const sgn of [-1, 1]) {
      x.beginPath();
      x.arc(lx + sgn * 3.6, ly, 4, 0, 7);
      x.fillStyle = rgba(C.bg);
      x.fill();
      x.lineWidth = 1.3;
      x.strokeStyle = rgba(C.ink, 0.8);
      x.stroke();
    }
    txt(x, "N₂O₄（无色）", lx + 12, ly, rgba(C.ink));
    if (W > 520) txt(x, "每个点约 0.001 mol", W - 12, ly, rgba(C.mute), "right");
    const notes = [s.cat ? "已加催化剂" : "", s.nAr > 0 ? `Ar ${sig(s.nAr, 2)} mol（不参与反应，未画出）` : ""].filter(Boolean);
    if (notes.length) txt(x, notes.join(" · "), bx1 - 4, by1 + 14, rgba(C.ink), "right", "600 12px " + FONT);
  }

  function drawGraphs() {
    const cv = grRef.current;
    const x = cv?.getContext("2d");
    const C = colors.current;
    if (!cv || !x || !C.ink) return;
    const W = cv.clientWidth, H = cv.clientHeight;
    const S = sim.current;
    x.fillStyle = rgba(C.bg);
    x.fillRect(0, 0, W, H);
    const L = 54, Rm = 12, top1 = 30, gap = 46, bot = 26;
    const ph = (H - top1 - gap - bot) / 2;
    const t1 = Math.max(WINDOW, S.t), t0 = t1 - WINDOW;
    const X = (t: number) => L + ((t - t0) / WINDOW) * (W - L - Rm);
    const vis = S.hist.filter((h) => h.t >= t0 - 0.2);

    const panels = [
      {
        top: top1,
        title: "浓度–时间图",
        unit: "c / mol·L⁻¹",
        lines: [
          { get: (h: Sample) => h.cA, col: rgba(C.gas, 1), dash: [] as number[], name: "c(NO₂)" },
          { get: (h: Sample) => h.cB, col: rgba(C.blue), dash: [] as number[], name: "c(N₂O₄)" },
        ],
        scale: 1,
        floor: 0.01,
      },
      {
        top: top1 + ph + gap,
        title: "速率–时间图",
        unit: "v / 10⁻³ mol·L⁻¹·s⁻¹",
        lines: [
          { get: (h: Sample) => h.vf, col: rgba(C.red), dash: [] as number[], name: "v正" },
          { get: (h: Sample) => h.vr, col: rgba(C.blue), dash: [7, 5], name: "v逆" },
        ],
        scale: 1000,
        floor: 0.5,
      },
    ];

    for (const P of panels) {
      let mx = P.floor;
      for (const h of vis) for (const l of P.lines) mx = Math.max(mx, l.get(h) * P.scale);
      const step = niceStep(mx * 1.12);
      const ymax = Math.ceil((mx * 1.12) / step) * step;
      const Y = (v: number) => P.top + ph - (v / ymax) * ph;
      // title + legend
      txt(x, P.title, L, P.top - 16, rgba(C.ink), "left", "600 13px " + FONT);
      txt(x, P.unit, L + 92, P.top - 16, rgba(C.mute));
      let lx = W - Rm;
      for (const l of [...P.lines].reverse()) {
        x.font = "13px " + FONT;
        const w = x.measureText(l.name).width;
        txt(x, l.name, lx, P.top - 16, l.col, "right", "600 13px " + FONT);
        x.strokeStyle = l.col;
        x.lineWidth = 2.5;
        x.setLineDash(l.dash);
        x.beginPath();
        x.moveTo(lx - w - 28, P.top - 16);
        x.lineTo(lx - w - 6, P.top - 16);
        x.stroke();
        x.setLineDash([]);
        lx -= w + 40;
      }
      // grid
      x.lineWidth = 1;
      for (let v = 0; v <= ymax + 1e-12; v += step) {
        const yy = Y(v);
        x.strokeStyle = rgba(C.line);
        x.beginPath();
        x.moveTo(L, yy);
        x.lineTo(W - Rm, yy);
        x.stroke();
        txt(x, sig(v, 3), L - 6, yy, rgba(C.mute), "right", "11px " + FONT);
      }
      x.strokeStyle = rgba(C.ink);
      x.beginPath();
      x.moveTo(L, P.top);
      x.lineTo(L, P.top + ph);
      x.lineTo(W - Rm, P.top + ph);
      x.stroke();
      // curves
      x.save();
      x.beginPath();
      x.rect(L, P.top - 2, W - Rm - L, ph + 4);
      x.clip();
      for (const l of P.lines) {
        x.strokeStyle = l.col;
        x.lineWidth = 2.4;
        x.setLineDash(l.dash);
        x.beginPath();
        vis.forEach((h, i) => {
          const px = X(h.t), py = Y(l.get(h) * P.scale);
          if (i) x.lineTo(px, py);
          else x.moveTo(px, py);
        });
        x.stroke();
        x.setLineDash([]);
      }
      x.restore();
    }

    // x axis ticks
    for (let t = Math.ceil(t0 / 5) * 5; t <= t1 + 1e-9; t += 5) {
      if (X(t) > W - Rm - 34) continue;
      txt(x, `${t}`, X(t), H - bot + 13, rgba(C.mute), "center", "11px " + FONT);
    }
    txt(x, "t / s", W - Rm, H - bot + 13, rgba(C.mute), "right", "11px " + FONT);

    // events
    const evs = S.evs.filter((e) => e.t >= t0 && e.t <= t1);
    const rows: number[] = [];
    for (const e of evs) {
      const ex = X(e.t);
      x.strokeStyle = rgba(C.mute);
      x.lineWidth = 1;
      x.setLineDash([3, 4]);
      x.beginPath();
      x.moveTo(ex, top1);
      x.lineTo(ex, H - bot);
      x.stroke();
      x.setLineDash([]);
      x.font = "12px " + FONT;
      const w = x.measureText(e.label).width;
      let row = 0;
      while (rows[row] !== undefined && rows[row] > ex - 4) row++;
      rows[row] = ex + w + 8;
      const right = ex + w + 6 > W - Rm;
      txt(x, e.label, right ? ex - 4 : ex + 4, top1 + 10 + row * 15, rgba(C.ink), right ? "right" : "left");
    }
  }

  const draw = useCallback(() => {
    drawSyringe();
    drawGraphs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- simulation control ---------- */
  function pushRead(force = false) {
    const S = sim.current;
    const now = performance.now();
    if (!force && now - S.lastRead < 120) return;
    S.lastRead = now;
    setRead(snapshot(S.s));
  }

  /** Back to the 25 ℃, 1 L equilibrium with a few seconds of flat history. Touches only the ref. */
  function resetSim(warm = 3) {
    const S = sim.current;
    S.s = { ...M.BASE };
    S.t = 0;
    S.hist = [];
    S.evs = [];
    S.dots = [];
    sample();
    for (let i = 0; i < warm * 20; i++) {
      M.advance(S.s, 0.05);
      S.t += 0.05;
      sample();
    }
    syncDots();
    draw();
  }

  function reset(warm = 3) {
    resetSim(warm);
    setTc(25);
    setV(1);
    setCat(false);
    setMsg("");
    pushRead(true);
  }

  function change(mut: (s: M.ChemState) => void) {
    sample();
    mut(sim.current.s);
    sample();
    syncDots();
    pushRead(true);
    draw();
  }

  function applyT(c: number) {
    const from = sim.current.s.T - 273.15;
    change((s) => (s.T = c + 273.15));
    addEvent("T", from, (f) => (c === Math.round(f) ? `温度回到 ${c} ℃` : `${c > f ? "升温" : "降温"}至 ${c} ℃`));
    setTc(c);
    draw();
  }

  function applyV(v: number) {
    const nv = clampV(v);
    setMsg(nv !== v ? (v < VMIN ? "注射器最小只能压到 0.5 L。" : "注射器最大只能拉到 2 L。") : "");
    const from = sim.current.s.V;
    if (nv === from) return;
    change((s) => (s.V = nv));
    addEvent("V", from, (f) => `体积${nv < f ? "压缩" : "增大"}至 ${nv} L`);
    setV(nv);
    draw();
  }

  function addSubstance(which: "A" | "B") {
    if (which === "A") change((s) => (s.nA += 0.01));
    else change((s) => (s.nB += 0.005));
    addEvent("add" + which, 0, () => (which === "A" ? "+ NO₂" : "+ N₂O₄"));
    setMsg("");
    draw();
  }

  function addAr(constP: boolean) {
    const s = sim.current.s;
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
      addEvent("arP", 0, () => "恒压充 Ar");
      setV(Math.round(nv * 100) / 100);
    } else {
      change((st) => (st.nAr += 0.01));
      addEvent("arV", 0, () => "恒容充 Ar");
    }
    setMsg("");
    draw();
  }

  function toggleCat(on?: boolean) {
    const next = on ?? !sim.current.s.cat;
    change((s) => (s.cat = next));
    addEvent("cat", 0, () => (next ? "加催化剂" : "移走催化剂"));
    setCat(next);
    draw();
  }

  function setRun(on: boolean) {
    sim.current.running = on;
    setRunning(on);
  }

  /* ---------- loop ---------- */
  useEffect(() => {
    if (!running) return;
    const S = sim.current;
    S.last = performance.now();
    const tick = (now: number) => {
      const real = Math.min(0.05, (now - S.last) / 1000);
      S.last = now;
      const dt = real * S.speed;
      M.advance(S.s, dt);
      S.t += dt;
      if (S.t - S.lastSample >= 0.05) sample();
      syncDots();
      moveDots(real);
      draw();
      pushRead();
      S.raf = requestAnimationFrame(tick);
    };
    S.raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(S.raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  /* ---------- mount: colours, sizing, first state ---------- */
  useEffect(() => {
    readColors();
    resetSim();
    const fit = () => {
      for (const cv of [synRef.current, grRef.current]) {
        if (!cv) continue;
        const dpr = window.devicePixelRatio || 1;
        cv.width = Math.round(cv.clientWidth * dpr);
        cv.height = Math.round(cv.clientHeight * dpr);
        cv.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      draw();
    };
    const ro = new ResizeObserver(fit);
    if (synRef.current) ro.observe(synRef.current);
    if (grRef.current) ro.observe(grRef.current);
    const mo = new MutationObserver(() => {
      readColors();
      draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onMq = () => {
      readColors();
      draw();
    };
    mq.addEventListener?.("change", onMq);
    return () => {
      ro.disconnect();
      mo.disconnect();
      mq.removeEventListener?.("change", onMq);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({
    demo(a: LabAction) {
      reset(4);
      sim.current.speed = 1;
      setSpeed(1);
      if (a === "compress") applyV(0.5);
      else if (a === "heat") applyT(80);
      else if (a === "arV") addAr(false);
      else if (a === "catalyst") toggleCat(true);
      setRun(true);
      const r = rootRef.current?.getBoundingClientRect();
      if (r && (r.top < -40 || r.top > innerHeight * 0.4)) {
        rootRef.current?.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          block: "start",
        });
      }
    },
  }));

  /* ---------- UI ---------- */
  const status =
    read.state === "eq" ? (
      <>
        已达平衡：<i className="q">v</i>正 = <i className="q">v</i>逆，<i className="q">Q</i> = <i className="q">K</i>。
      </>
    ) : read.state === "fwd" ? (
      <>
        <i className="q">Q</i> &lt; <i className="q">K</i>：<i className="q">v</i>正 &gt; <i className="q">v</i>逆，反应正向进行，NO₂
        变少，颜色变浅。
      </>
    ) : (
      <>
        <i className="q">Q</i> &gt; <i className="q">K</i>：<i className="q">v</i>逆 &gt; <i className="q">v</i>正，反应逆向进行，NO₂
        变多，颜色变深。
      </>
    );

  const cells: [ReactNode, string, string?][] = [
    [<>温度 <i className="q">T</i></>, `${Tc} ℃`],
    [<>体积 <i className="q">V</i></>, `${V.toFixed(2)} L`],
    [<>总压 <i className="q">p</i></>, `${sig(read.p)} kPa`],
    [<>c(NO₂) mol·L⁻¹</>, sig(read.cA), "text-[var(--c-gas)]"],
    [<>c(N₂O₄) mol·L⁻¹</>, sig(read.cB), "text-[var(--c-blue)]"],
    [<>平衡常数 <i className="q">K</i></>, sig(read.K)],
    [<>浓度商 <i className="q">Q</i></>, sig(read.Q)],
    [<><i className="q">v</i>正 ×10⁻³</>, sig(read.vf * 1000), "text-[var(--c-red)]"],
    [<><i className="q">v</i>逆 ×10⁻³</>, sig(read.vr * 1000), "text-[var(--c-blue)]"],
  ];

  const pill =
    "inline-flex min-h-10 items-center rounded-full border border-border bg-background px-3 py-1.5 text-sm aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background";

  return (
    <div
      ref={rootRef}
      className="wrap grid gap-5 [grid-template-areas:'stage'_'panel'_'graphs'] lg:grid-cols-[minmax(0,1fr)_330px] lg:[grid-template-areas:'stage_panel'_'graphs_panel']"
    >
      <span ref={palRef} hidden />
      <div className="[grid-area:stage]">
        <div className="relative h-[clamp(240px,26vw,290px)] overflow-hidden rounded-[10px] border border-border">
          <canvas
            ref={synRef}
            className="absolute inset-0 h-full w-full"
            role="img"
            aria-label="装有 NO₂ 和 N₂O₄ 混合气体的注射器，放在水浴中；气体颜色随 NO₂ 浓度变化"
          />
        </div>
        {caption && <p className="mt-2 mb-0 text-[13px] text-muted-foreground">{caption}</p>}
      </div>

      <div className="[grid-area:graphs]">
        <div className="relative h-[clamp(330px,34vw,400px)] overflow-hidden rounded-[10px] border border-border">
          <canvas
            ref={grRef}
            className="absolute inset-0 h-full w-full"
            role="img"
            aria-label="浓度–时间图和速率–时间图，竖虚线标出每次改变条件的时刻"
          />
        </div>
        <p className="mt-2 mb-0 text-[13px] text-muted-foreground">
          竖虚线是改变条件的时刻。看速率图：改变瞬间哪条线突跳、哪条线连续，就能反推改变的是什么条件。
        </p>
      </div>

      <div className="grid content-start gap-3 [grid-area:panel]">
        <div className="flex gap-2">
          <Button
            className="h-12 flex-[2] border-transparent bg-[var(--c-btn)] text-base font-semibold text-white hover:bg-[var(--c-btn)]/90"
            onClick={() => setRun(!running)}
          >
            {running ? "暂停" : "继续"}
          </Button>
          <Button variant="outline" className="h-12 flex-1 border-foreground text-base font-semibold" onClick={() => reset()}>
            重置
          </Button>
        </div>

        <div>
          <label htmlFor="eq-t" className="mb-0.5 flex justify-between gap-2 text-[15px]">
            <span>
              温度 <i className="q">T</i>
            </span>
            <span className="num">{Tc} ℃</span>
          </label>
          <input id="eq-t" type="range" min={0} max={80} step={1} value={Tc} onChange={(e) => applyT(+e.target.value)} />
          <div className="mt-1 flex flex-wrap gap-1.5">
            {[
              ["冰水 0 ℃", 0],
              ["室温 25 ℃", 25],
              ["热水 80 ℃", 80],
            ].map(([l, v]) => (
              <button key={l} type="button" className={pill} aria-pressed={Tc === v} onClick={() => applyT(v as number)}>
                {l}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="eq-v" className="mb-0.5 flex justify-between gap-2 text-[15px]">
            <span>
              体积 <i className="q">V</i>（拉动活塞）
            </span>
            <span className="num">{V.toFixed(2)} L</span>
          </label>
          <input id="eq-v" type="range" min={VMIN} max={VMAX} step={0.05} value={V} onChange={(e) => applyV(+e.target.value)} />
          <div className="mt-1 flex flex-wrap gap-1.5">
            <button type="button" className={pill} onClick={() => applyV(V / 2)}>
              体积减半
            </button>
            <button type="button" className={pill} onClick={() => applyV(V * 2)}>
              体积加倍
            </button>
          </div>
        </div>

        <div>
          <span className="mb-1 block text-[15px]">加入物质</span>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className={pill} onClick={() => addSubstance("A")}>
              + NO₂
            </button>
            <button type="button" className={pill} onClick={() => addSubstance("B")}>
              + N₂O₄
            </button>
            <button type="button" className={pill} onClick={() => addAr(false)}>
              恒容充 Ar
            </button>
            <button type="button" className={pill} onClick={() => addAr(true)}>
              恒压充 Ar
            </button>
            <button type="button" className={pill} aria-pressed={cat} onClick={() => toggleCat()}>
              催化剂
            </button>
          </div>
        </div>

        <div>
          <span className="mb-1 block text-[15px]">播放速度</span>
          <div className="flex flex-wrap gap-1.5">
            {SPEEDS.map((sp) => (
              <button
                key={sp}
                type="button"
                className={pill}
                aria-pressed={speed === sp}
                onClick={() => {
                  sim.current.speed = sp;
                  setSpeed(sp);
                }}
              >
                ×{sp}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-x-3 gap-y-2 rounded-lg bg-muted p-3">
          {cells.map(([k, v, c], i) => (
            <div key={i} className="grid">
              <span className="text-[12.5px] leading-snug text-muted-foreground">{k}</span>
              <b className={cn("num text-[17px]", c)}>{v}</b>
            </div>
          ))}
        </div>
        <p className="m-0 text-sm leading-relaxed" aria-live="off">
          {status}
          {msg && <span className="mt-1 block text-[var(--c-red)]">{msg}</span>}
        </p>
      </div>
    </div>
  );
}
