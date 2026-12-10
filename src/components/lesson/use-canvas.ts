"use client";

import { useEffect, useRef, useState } from "react";

import { readPalette, type Palette } from "./palette";

export type DrawFn = (ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette) => void;

const KEYS = ["bg", "ink", "mute", "line", "grid", "panel", "red", "blue", "track", "field", "lane"] as const;

/**
 * Sizes a canvas to its wrapper (with devicePixelRatio), resolves the theme palette,
 * and calls draw whenever size, theme or deps change.
 */
export function useCanvas(draw: DrawFn, deps: unknown[]) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const palRef = useRef<Palette | null>(null);
  const [palVer, setPalVer] = useState(0);

  // Re-read theme colours whenever the <html> class or colour scheme changes.
  useEffect(() => {
    const refresh = () => {
      palRef.current = readPalette(KEYS);
      setPalVer((v) => v + 1);
    };
    const raf = requestAnimationFrame(refresh);
    const mo = new MutationObserver(refresh);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", refresh);
    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      mq.removeEventListener("change", refresh);
    };
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !size.w) return;
    const dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(size.w * dpr);
    cv.height = Math.round(size.h * dpr);
  }, [size]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !size.w) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    if (!palRef.current) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(ctx, size.w, size.h, palRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, palVer, ...deps]);

  return { wrapRef, canvasRef, size };
}

/** Small canvas helpers shared by the simulations. */
export const FF = '-apple-system,"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';

export function makePen(ctx: CanvasRenderingContext2D, C: Palette) {
  const seg = (a: number, b: number, c: number, d: number) => {
    ctx.beginPath();
    ctx.moveTo(a, b);
    ctx.lineTo(c, d);
    ctx.stroke();
  };
  const dot = (x: number, y: number, r: number, fill?: string, stroke?: string) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  };
  const txt = (s: string, x: number, y: number, c: string, al: CanvasTextAlign = "left", font = "12px " + FF) => {
    ctx.font = font;
    ctx.textAlign = al;
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 4;
    ctx.strokeStyle = C.bg;
    ctx.strokeText(s, x, y);
    ctx.fillStyle = c;
    ctx.fillText(s, x, y);
  };
  const arrow = (x1: number, y1: number, x2: number, y2: number, c: string, w = 2, halo = false) => {
    const L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 3) return;
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.lineCap = "round";
    if (halo) {
      ctx.strokeStyle = C.bg;
      ctx.lineWidth = w + 3;
      seg(x1, y1, x2 - 6 * Math.cos(a), y2 - 6 * Math.sin(a));
    }
    ctx.strokeStyle = c;
    ctx.fillStyle = c;
    ctx.lineWidth = w;
    seg(x1, y1, x2 - 6 * Math.cos(a), y2 - 6 * Math.sin(a));
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 10.5 * Math.cos(a - 0.38), y2 - 10.5 * Math.sin(a - 0.38));
    ctx.lineTo(x2 - 10.5 * Math.cos(a + 0.38), y2 - 10.5 * Math.sin(a + 0.38));
    ctx.closePath();
    ctx.fill();
  };
  /** Italic physics symbol with an optional subscript, e.g. v_y. */
  const sym = (m: string, sb: string, x: number, y: number, c: string) => {
    const TF = 'italic 15px "Times New Roman",Times,serif';
    ctx.font = TF;
    const w = ctx.measureText(m).width;
    txt(m, x, y, c, "left", TF);
    if (sb) txt(sb, x + w, y + 5, c, "left", 'italic 11px "Times New Roman",Times,serif');
  };
  return { seg, dot, txt, arrow, sym };
}
