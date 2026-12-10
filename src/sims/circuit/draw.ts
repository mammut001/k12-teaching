import type { Palette } from "@/components/lesson/palette";
import { FF } from "@/components/lesson/use-canvas";

import { fmtR, solve, type Circ, type Mode } from "./model";

type Pt = [number, number];
export type CLang = "zh" | "ial";

export function drawCircuit(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, mode: Mode, c: Circ, phase: number, lang: CLang) {
  const zh = lang === "zh";
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const s = Math.min(W / 620, H / 310),
    ox = (W - 620 * s) / 2,
    oy = (H - 310 * s) / 2;
  const T = (x: number, y: number): Pt => [ox + x * s, oy + y * s];
  const line = (pts: Pt[], col = C.ink, w = 2) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      const [X, Y] = T(x, y);
      if (i) ctx.lineTo(X, Y);
      else ctx.moveTo(X, Y);
    });
    ctx.stroke();
  };
  const text = (t: string, x: number, y: number, col = C.ink, al: CanvasTextAlign = "center", font = "12px ") => {
    const [X, Y] = T(x, y);
    ctx.font = font + FF;
    ctx.textAlign = al;
    ctx.textBaseline = "middle";
    ctx.lineWidth = 4;
    ctx.strokeStyle = C.bg;
    ctx.strokeText(t, X, Y);
    ctx.fillStyle = col;
    ctx.fillText(t, X, Y);
  };
  const res = (x: number, y: number, vert: boolean, label: string, kind: "plain" | "var" | "ldr" | "ntc" = "plain") => {
    const w = vert ? 16 : 46,
      h = vert ? 46 : 16;
    const [X, Y] = T(x - w / 2, y - h / 2);
    ctx.fillStyle = C.bg;
    ctx.fillRect(X, Y, w * s, h * s);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(X, Y, w * s, h * s);
    if (kind === "var" || kind === "ntc") line([[x - 26, y + 16], [x + 26, y - 16]], C.ink, 1.5);
    if (kind === "var") {
      const [ax, ay] = T(x + 26, y - 16);
      ctx.fillStyle = C.ink;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax - 9 * s, ay + 1 * s);
      ctx.lineTo(ax - 4 * s, ay + 8 * s);
      ctx.fill();
    }
    if (kind === "ldr") {
      const [cx, cy] = T(x, y);
      ctx.beginPath();
      ctx.arc(cx, cy, 25 * s, 0, 7);
      ctx.stroke();
      // light falling on it, from below-left (the space above holds the voltmeter)
      for (const [a, b] of [
        [-40, 34],
        [-26, 40],
      ]) {
        line([[x + a, y + b], [x + a + 14, y + b - 14]], C.red, 1.5);
        const [hx, hy] = T(x + a + 14, y + b - 14);
        ctx.fillStyle = C.red;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx - 7 * s, hy + 1.5 * s);
        ctx.lineTo(hx - 1.5 * s, hy + 7 * s);
        ctx.fill();
      }
    }
    text(label, x, vert ? y : y + (kind === "ldr" ? 50 : 22), C.ink, vert ? "left" : "center");
  };
  const meter = (x: number, y: number, L: string, reading: string, col: string) => {
    const [X, Y] = T(x, y);
    ctx.fillStyle = C.bg;
    ctx.beginPath();
    ctx.arc(X, Y, 14 * s, 0, 7);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(L, x, y, col, "center", "700 13px ");
    text(reading, x, y + 26, col, "center", "600 12px ");
  };
  const battery = (x: number, y: number, label: string) => {
    const [X, Y] = T(x, y);
    ctx.fillStyle = C.bg;
    ctx.fillRect(X - 22 * s, Y - 12 * s, 44 * s, 24 * s);
    line([[x - 20, y - 8], [x + 20, y - 8]], C.ink, 2);
    line([[x - 10, y + 8], [x + 10, y + 8]], C.ink, 5);
    text("+", x + 28, y - 10, C.red, "center", "700 14px ");
    text(label, x - 30, y, C.ink, "right");
  };
  const flow = (path: Pt[], I: number, speed: number) => {
    if (I <= 1e-9) return;
    let total = 0;
    const segs = path.slice(1).map((p, i) => {
      const L = Math.hypot(p[0] - path[i][0], p[1] - path[i][1]);
      total += L;
      return L;
    });
    const gap = 26,
      off = (phase * speed) % gap;
    ctx.fillStyle = C.red;
    for (let d = off; d < total; d += gap) {
      let acc = 0,
        k = 0;
      while (k < segs.length - 1 && acc + segs[k] < d) acc += segs[k++];
      const t = (d - acc) / segs[k];
      const x = path[k][0] + (path[k + 1][0] - path[k][0]) * t,
        y = path[k][1] + (path[k + 1][1] - path[k][1]) * t;
      const [X, Y] = T(x, y);
      ctx.beginPath();
      ctx.arc(X, Y, 3 * s, 0, 7);
      ctx.fill();
    }
  };
  const r = solve(mode, c);
  const A = (x: number) => `${x >= 0.1 ? x.toFixed(2) + " A" : (x * 1000).toFixed(x < 0.001 ? 3 : 1) + " mA"}`;
  const V = (x: number) => `${x.toFixed(2)} V`;
  const sp = (I: number) => Math.min(80, 6 + I * 60) * 1;

  if (mode === "series" || mode === "divider") {
    line([[80, 162], [80, 70], [520, 70], [520, 270], [80, 270], [80, 178]]);
    battery(80, 170, `${c.E} V`);
    flow([[80, 160], [80, 70], [520, 70], [520, 270], [80, 270], [80, 178]], r.I, sp(r.I));
    const sensorKind = mode === "divider" ? (c.sensor === "ldr" ? "ldr" : c.sensor === "ntc" ? "ntc" : "plain") : "plain";
    res(230, 70, false, `R₁ = ${fmtR(c.R1)}`);
    const R2v = mode === "divider" ? (r as { R2: number }).R2 : c.R2;
    res(390, 70, false, `${mode === "divider" && c.sensor !== "fixed" ? (c.sensor === "ldr" ? (zh ? "光敏电阻" : "LDR") : zh ? "热敏电阻" : "thermistor") : "R₂"} = ${fmtR(R2v)}`, sensorKind);
    meter(300, 270, "A", A(r.I), C.red);
    // voltmeters across R1 and R2
    line([[200, 70], [200, 24], [216, 24]], C.blue, 1.5);
    line([[244, 24], [260, 24], [260, 70]], C.blue, 1.5);
    meter(230, 24, "V", "", C.blue);
    text(V(r.V1), 266, 24, C.blue, "left", "600 12px ");
    line([[360, 70], [360, 24], [376, 24]], C.blue, 1.5);
    line([[404, 24], [420, 24], [420, 70]], C.blue, 1.5);
    meter(390, 24, "V", "", C.blue);
    text(`${mode === "divider" ? (zh ? "输出 " : "Vout ") : ""}${V(r.V2)}`, 426, 24, C.blue, "left", "600 12px ");
  } else if (mode === "parallel") {
    line([[80, 162], [80, 70], [300, 70], [500, 70], [500, 270], [80, 270], [80, 178]]);
    line([[300, 70], [300, 180], [500, 180], [500, 70]]);
    battery(80, 170, `${c.E} V`);
    flow([[80, 160], [80, 70], [300, 70]], r.I, sp(r.I));
    flow([[300, 70], [500, 70]], r.I1, sp(r.I1));
    flow([[300, 70], [300, 180], [500, 180], [500, 70]], r.I2, sp(r.I2));
    flow([[500, 70], [500, 270], [80, 270], [80, 178]], r.I, sp(r.I));
    meter(190, 70, "A", A(r.I), C.red);
    res(380, 70, false, `R₁ = ${fmtR(c.R1)}`);
    meter(455, 70, "A₁", "", C.red);
    text(A(r.I1), 455, 46, C.red, "center", "600 12px ");
    res(380, 180, false, `R₂ = ${fmtR(c.R2)}`);
    meter(455, 180, "A₂", "", C.red);
    text(A(r.I2), 455, 204, C.red, "center", "600 12px ");
    text(zh ? `两支路电压都等于 ${c.E} V` : `p.d. across each branch = ${c.E} V`, 400, 240, C.blue, "center", "600 12px ");
  } else {
    // emf with internal resistance; rheostat outside; U–I graph on the right
    ctx.setLineDash([4, 4]);
    line([[40, 120], [130, 120], [130, 230], [40, 230], [40, 120]], C.mute, 1);
    ctx.setLineDash([]);
    text(zh ? "电源" : "cell", 85, 112, C.mute);
    line([[80, 70], [80, 140]]);
    line([[80, 158], [80, 200]]);
    battery(80, 150, `E = ${c.E} V`);
    res(80, 200, true, `r = ${c.r} Ω`);
    line([[80, 223], [80, 270], [330, 270], [330, 70], [80, 70]]);
    flow([[80, 142], [80, 70], [330, 70], [330, 270], [80, 270], [80, 223]], r.I, sp(r.I));
    res(205, 70, false, `R = ${fmtR(c.R)}`, "var");
    meter(205, 270, "A", A(r.I), C.red);
    line([[80, 100], [175, 100], [175, 161]], C.blue, 1.5);
    line([[175, 189], [175, 250], [80, 250]], C.blue, 1.5);
    meter(175, 175, "V", "", C.blue);
    text(`${zh ? "路端电压" : "terminal p.d."} ${V(r.V1)}`, 190, 155, C.blue, "left", "600 12px ");
    // U–I graph
    const gx = 400,
      gy = 40,
      gw = 190,
      gh = 210,
      Imax = c.E / c.r;
    line([[gx, gy], [gx, gy + gh], [gx + gw, gy + gh]], C.mute, 1);
    text("U", gx - 10, gy + 6, C.ink, "center", "italic 600 14px ");
    text("I", gx + gw + 8, gy + gh, C.ink, "center", "italic 600 14px ");
    line([[gx, gy + 10], [gx + gw - 10, gy + gh]], C.red, 2);
    const px = gx + ((r.I / Imax) * (gw - 10)),
      py = gy + gh - ((r.V1 / c.E) * (gh - 10));
    ctx.setLineDash([3, 3]);
    line([[px, py], [px, gy + gh]], C.mute, 1);
    line([[px, py], [gx, py]], C.mute, 1);
    ctx.setLineDash([]);
    const [PX, PY] = T(px, py);
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(PX, PY, 5 * s, 0, 7);
    ctx.fill();
    text(`E = ${c.E} V`, gx + 6, gy + 4, C.red, "left", "600 11px ");
    text(zh ? `短路电流 E/r = ${Imax.toFixed(1)} A` : `max current E/r = ${Imax.toFixed(1)} A`, gx + gw - 6, gy + gh + 16, C.red, "right", "600 11px ");
    text(zh ? "斜率大小 = 内阻 r" : "gradient = −r", gx + gw / 2 + 10, gy + gh / 2 - 20, C.mute, "left", "11px ");
  }
}
