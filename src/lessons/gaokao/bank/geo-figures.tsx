import type * as React from "react";

/* 地理题的示意图（SVG）。颜色用主题变量，深浅色都能看清；地图类图形都是示意，不代表真实地点。 */

const T = { fill: "var(--ink)", fontSize: 13, fontFamily: "sans-serif" } as const;
const S = { fill: "var(--mute)", fontSize: 11, fontFamily: "sans-serif" } as const;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const pts = (a: [number, number][]) => a.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

function Arrow({ x1, y1, x2, y2, color = "var(--ink)", w = 1.6 }: { x1: number; y1: number; x2: number; y2: number; color?: string; w?: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1),
    h = 7;
  const p1 = [x2 - h * Math.cos(a - 0.4), y2 - h * Math.sin(a - 0.4)],
    p2 = [x2 - h * Math.cos(a + 0.4), y2 - h * Math.sin(a + 0.4)];
  return (
    <>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} />
      <path d={`M${x2},${y2} L${p1} L${p2} Z`} fill={color} />
    </>
  );
}

/** 北极上空俯视，冬至日，0° 经线正值正午（太阳在图的下方）。 */
function SunPolar() {
  const cx = 170,
    cy = 165,
    R = 130;
  const P = (lat: number, dl: number) => {
    const r = (R * (90 - lat)) / 90;
    return [cx + r * Math.sin(rad(dl)), cy + r * Math.cos(rad(dl))] as [number, number];
  };
  const dec = -23.44;
  const half = (lat: number) => {
    const x = -Math.tan(rad(lat)) * Math.tan(rad(dec));
    return x >= 1 ? 0 : x <= -1 ? 180 : deg(Math.acos(x));
  };
  const night: [number, number][] = [];
  for (let d = 90; d <= 270; d += 3) night.push(P(0, d));
  for (let lat = 0; lat <= 66.5; lat += 1.5) night.push(P(lat, -half(lat)));
  for (let lat = 66.5; lat >= 0; lat -= 1.5) night.push(P(lat, half(lat)));
  const lon = [0, 30, 60, 90, 120, 150, 180, -150, -120, -90, -60, -30];
  const name = (l: number) => (l === 0 ? "0°" : l === 180 ? "180°" : `${Math.abs(l)}°${l > 0 ? "E" : "W"}`);
  return (
    <svg viewBox="0 0 340 345" className="h-auto w-full max-w-[380px]" role="img" aria-label="从北极上空俯视的光照图：阴影为夜半球，北极圈以内全部为夜，0° 经线位于图的下方、正对太阳">
      <path d={pts(night) + " Z"} fill="var(--ink)" opacity={0.28} />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--ink)" strokeWidth={1.6} />
      <circle cx={cx} cy={cy} r={(R * 23.44) / 90} fill="none" stroke="var(--ink)" strokeDasharray="4 4" />
      {lon.map((l) => {
        const [x, y] = P(0, l);
        const [lx, ly] = P(-9, l);
        return (
          <g key={l}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke="var(--mute)" strokeWidth={0.8} />
            <text x={lx} y={ly + 4} textAnchor="middle" {...S}>
              {name(l)}
            </text>
          </g>
        );
      })}
      <text x={cx + 4} y={cy - 4} {...T}>
        N
      </text>
      <Arrow x1={cx} y1={340} x2={cx} y2={cy + R + 20} color="var(--red)" />
      <text x={cx + 8} y={336} {...T} fill="var(--red)">
        太阳光
      </text>
      <text x={cx + 30} y={cy - 40} {...S}>
        北极圈
      </text>
    </svg>
  );
}

/** 北半球近地面等压线（hPa），低压中心在图中央；甲在中心以西，乙在中心以南，丙在中心以东。 */
function Isobar() {
  const cx = 190,
    cy = 140;
  const rings = [1004, 1008, 1012, 1016];
  return (
    <svg viewBox="0 0 380 280" className="h-auto w-full max-w-[440px]" role="img" aria-label="北半球某地近地面等压线图：中心为低压，东侧等压线较密，西侧较疏；甲在西侧，乙在南侧，丙在东侧">
      {rings.map((v, k) => {
        const rx = 40 + 36 * k,
          ry = 28 + 26 * k,
          x0 = cx - 14 * k;
        return (
          <g key={v}>
            <ellipse cx={x0} cy={cy} rx={rx} ry={ry} fill="none" stroke="var(--ink)" strokeWidth={1.3} />
            <text x={x0 - 8} y={cy - ry - 3} {...S}>
              {v}
            </text>
          </g>
        );
      })}
      <text x={cx - 6} y={cy + 5} {...T} fontWeight={700}>
        低
      </text>
      {[
        [cx - 120, cy, "甲"],
        [cx - 10, cy + 70, "乙"],
        [cx + 82, cy, "丙"],
      ].map(([x, y, t]) => (
        <g key={t as string}>
          <circle cx={x as number} cy={y as number} r={3.5} fill="var(--red)" />
          <text x={(x as number) + 6} y={(y as number) - 6} {...T} fill="var(--red)">
            {t}
          </text>
        </g>
      ))}
      <Arrow x1={350} y1={60} x2={350} y2={24} />
      <text x={345} y={76} {...T}>
        N
      </text>
      <text x={8} y={270} {...S}>
        单位：hPa
      </text>
    </svg>
  );
}

/** 某气象站各月平均气温（折线）和降水量（柱）。 */
const CT = [10, 11, 13, 15, 19, 23, 26, 26, 23, 19, 14, 11];
const CP = [90, 75, 60, 40, 20, 5, 2, 4, 20, 55, 85, 100];
function Climate() {
  const x0 = 46,
    x1 = 330,
    y0 = 230,
    y1 = 20;
  const bw = (x1 - x0) / 12;
  const YT = (t: number) => y0 - ((t + 10) / 40) * (y0 - y1);
  const YP = (p: number) => y0 - (p / 200) * (y0 - y1);
  return (
    <svg viewBox="0 0 380 260" className="h-auto w-full max-w-[440px]" role="img" aria-label="某气象站气候资料图：夏季气温约 26 ℃、降水很少，冬季气温约 10 ℃、降水较多">
      {CP.map((p, i) => (
        <rect key={i} x={x0 + i * bw + 3} y={YP(p)} width={bw - 6} height={y0 - YP(p)} fill="var(--blue)" opacity={0.55} />
      ))}
      <path d={pts(CT.map((t, i) => [x0 + (i + 0.5) * bw, YT(t)]))} fill="none" stroke="var(--red)" strokeWidth={2.2} />
      <line x1={x0} y1={y0} x2={x1} y2={y0} stroke="var(--ink)" />
      <line x1={x0} y1={y0} x2={x0} y2={y1} stroke="var(--ink)" />
      <line x1={x1} y1={y0} x2={x1} y2={y1} stroke="var(--ink)" />
      {[-10, 0, 10, 20, 30].map((t) => (
        <text key={t} x={x0 - 6} y={YT(t) + 4} textAnchor="end" {...S}>
          {t}
        </text>
      ))}
      {[0, 50, 100, 150, 200].map((p) => (
        <text key={p} x={x1 + 6} y={YP(p) + 4} {...S}>
          {p}
        </text>
      ))}
      {[1, 3, 5, 7, 9, 11].map((m) => (
        <text key={m} x={x0 + (m - 0.5) * bw} y={y0 + 15} textAnchor="middle" {...S}>
          {m}
        </text>
      ))}
      <text x={x0} y={12} {...S}>
        气温 / ℃
      </text>
      <text x={x1} y={12} textAnchor="end" {...S}>
        降水量 / mm
      </text>
      <text x={(x0 + x1) / 2} y={254} textAnchor="middle" {...S}>
        月份
      </text>
    </svg>
  );
}

/** 某小流域一次相同暴雨后的流量过程线：甲、乙分别为城市化前后（不说明哪条是哪条）。 */
function Hydro() {
  const x0 = 40,
    x1 = 350,
    y0 = 220,
    y1 = 30;
  const X = (t: number) => x0 + (t / 24) * (x1 - x0),
    Y = (q: number) => y0 - (q / 10) * (y0 - y1);
  const g = (t: number, tp: number, qp: number) => (t <= 0 ? 0 : qp * Math.pow(t / tp, 3) * Math.exp(3 * (1 - t / tp)));
  const curve = (tp: number, qp: number) => pts(Array.from({ length: 97 }, (_, i) => i / 4).map((t) => [X(t), Y(0.6 + g(t, tp, qp))]));
  return (
    <svg viewBox="0 0 380 250" className="h-auto w-full max-w-[440px]" role="img" aria-label="流量过程线：甲曲线洪峰较低、出现较晚；乙曲线洪峰较高、出现较早">
      <rect x={X(0)} y={y1} width={X(2) - X(0)} height={22} fill="var(--blue)" opacity={0.35} />
      <text x={X(2) + 4} y={y1 + 15} {...S}>
        暴雨
      </text>
      <path d={curve(9, 3)} fill="none" stroke="var(--blue)" strokeWidth={2.2} />
      <path d={curve(4, 7.5)} fill="none" stroke="var(--red)" strokeWidth={2.2} />
      <text x={X(10)} y={Y(4.1)} {...T} fill="var(--blue)">
        甲
      </text>
      <text x={X(4.6)} y={Y(8.4)} {...T} fill="var(--red)">
        乙
      </text>
      <line x1={x0} y1={y0} x2={x1} y2={y0} stroke="var(--ink)" />
      <line x1={x0} y1={y0} x2={x0} y2={y1 - 10} stroke="var(--ink)" />
      {[0, 6, 12, 18, 24].map((t) => (
        <text key={t} x={X(t)} y={y0 + 15} textAnchor="middle" {...S}>
          {t}
        </text>
      ))}
      <text x={x1} y={y0 + 30} textAnchor="end" {...S}>
        降雨开始后的时间 / h
      </text>
      <text x={x0 + 4} y={y1 - 14} {...S}>
        河流流量
      </text>
    </svg>
  );
}

/** 等高线地形图（m）：山顶甲；东侧 200、300、400 m 三条等高线重合成陡崖；西南侧有一条河谷。 */
function Contour() {
  const cx = 190,
    cy = 150;
  const vAng = (3 * Math.PI) / 4; // south-west (screen y down)
  const line = (k: number) => {
    const base = 150 - 27 * (k - 1);
    const a: [number, number][] = [];
    for (let i = 0; i <= 180; i++) {
      const th = (2 * Math.PI * i) / 180;
      let r = base * (1 + 0.08 * Math.sin(2 * th + 0.6));
      const dv = Math.atan2(Math.sin(th - vAng), Math.cos(th - vAng));
      r -= (10 + 9 * (5 - k)) * Math.exp(-Math.pow(dv / 0.22, 2));
      const de = Math.atan2(Math.sin(th), Math.cos(th));
      if (k >= 2 && k <= 4) {
        const w = Math.exp(-Math.pow(de / 0.3, 2));
        r = r + (96 - r) * w;
      }
      a.push([cx + r * Math.cos(th) * 1.15, cy + r * Math.sin(th) * 0.82]);
    }
    return pts(a) + " Z";
  };
  const river: [number, number][] = Array.from({ length: 30 }, (_, i) => {
    const r = 60 + i * 4.2;
    return [cx + r * Math.cos(vAng) * 1.15, cy + r * Math.sin(vAng) * 0.82];
  });
  return (
    <svg viewBox="0 0 380 290" className="h-auto w-full max-w-[440px]" role="img" aria-label="等高线地形图：等高距 100 米，最内一圈为 500 米，中央为山顶甲；东侧三条等高线重合处为陡崖；西南侧等高线向山顶方向弯曲，有一条河流">
      {[1, 2, 3, 4, 5].map((k) => (
        <path key={k} d={line(k)} fill="none" stroke="var(--ink)" strokeWidth={1.1} />
      ))}
      <path d={pts(river)} fill="none" stroke="var(--blue)" strokeWidth={2} />
      {[1, 2, 3, 4, 5].map((k) => {
        const r = (150 - 27 * (k - 1)) * (1 + 0.08 * Math.sin(-Math.PI + 0.6));
        return (
          <text key={k} x={cx - 6} y={cy - r * 0.82 * 0.93 + 4} {...S}>
            {k * 100}
          </text>
        );
      })}
      <text x={cx - 4} y={cy + 4} {...T} fill="var(--red)">
        ▲甲
      </text>
      <text x={cx + 118} y={cy - 6} {...S} fill="var(--red)">
        陡崖
      </text>
      <Arrow x1={350} y1={60} x2={350} y2={24} />
      <text x={345} y={76} {...T}>
        N
      </text>
      <text x={8} y={282} {...S}>
        等高距 100 m（示意）
      </text>
    </svg>
  );
}

/** 地质剖面：①最老 … ⑤最新；甲处为谷地，乙处为山岭。 */
function Fold() {
  const x0 = 20,
    x1 = 360;
  const th = (x: number) => (2 * Math.PI * (x - 110)) / 300; // anticline crest at x = 110, syncline trough at x = 260
  const top = (k: number, x: number) => 100 + (5 - k) * 24 - 34 * Math.cos(th(x));
  // the anticline crest wore down far more than the syncline trough: the land surface is inverted
  const surf = (x: number) => top(5, x) + 4 + 110 * Math.pow((1 + Math.cos(th(x))) / 2, 1.5);
  const xs = Array.from({ length: 69 }, (_, i) => x0 + (i * (x1 - x0)) / 68);
  const cols = ["#7d5f45", "#9c7a57", "#b99468", "#cfae7f", "#e8d3a8"];
  return (
    <svg viewBox="0 0 380 274" className="h-auto w-full max-w-[440px]" role="img" aria-label="地质剖面图：岩层编号从①到⑤由老到新；甲处中间为老岩层、两侧为新岩层，地表为谷地；乙处中间为新岩层，地表为山岭">
      <defs>
        <clipPath id="geo-fold-clip">
          <path d={pts([...xs.map((x) => [x, surf(x)] as [number, number]), [x1, 250], [x0, 250]]) + " Z"} />
        </clipPath>
      </defs>
      <g clipPath="url(#geo-fold-clip)">
        {[1, 2, 3, 4, 5].map((k) => (
          <path key={k} d={pts([...xs.map((x) => [x, top(k, x)] as [number, number]), ...[...xs].reverse().map((x) => [x, k === 1 ? 260 : top(k - 1, x)] as [number, number])]) + " Z"} fill={cols[k - 1]} stroke="var(--ink)" strokeWidth={0.6} />
        ))}
      </g>
      <path d={pts(xs.map((x) => [x, surf(x)]))} fill="none" stroke="var(--ink)" strokeWidth={1.8} />
      {[1, 2, 3, 4, 5].map((k) => {
        const x = 300;
        const mid = (top(k, x) + (k === 1 ? top(k, x) + 24 : top(k - 1, x))) / 2;
        return (
          <text key={k} x={x} y={Math.max(mid, surf(x) + 10) + 4} textAnchor="middle" fontSize={12} fill="var(--ink)">
            {"①②③④⑤"[k - 1]}
          </text>
        );
      })}
      <text x={110} y={surf(110) - 8} textAnchor="middle" {...T} fill="var(--red)">
        甲
      </text>
      <text x={260} y={surf(260) - 8} textAnchor="middle" {...T} fill="var(--red)">
        乙
      </text>
      <text x={8} y={268} {...S}>
        岩层 ① 最老 → ⑤ 最新（示意）
      </text>
    </svg>
  );
}

/** 某坡面土壤含水量等值线（%）：P 在坡顶，Q 在坡腰，R 在坡脚。 */
function Slope() {
  const prof = (x: number) => 60 + 140 / (1 + Math.exp(-(x - 190) / 45));
  const xs = Array.from({ length: 61 }, (_, i) => 20 + i * 5.7);
  const iso = [12, 16, 20, 24, 28];
  return (
    <svg viewBox="0 0 380 292" className="h-auto w-full max-w-[440px]" role="img" aria-label="坡面剖面图：土壤含水量等值线由坡顶的 12% 向坡脚递增到 28%；P 在坡顶，Q 在坡腰，R 在坡脚">
      <path d={pts([...xs.map((x) => [x, prof(x)] as [number, number]), [362, 270], [20, 270]]) + " Z"} fill="#c9b48a" opacity={0.6} />
      <path d={pts(xs.map((x) => [x, prof(x)]))} fill="none" stroke="var(--ink)" strokeWidth={1.8} />
      {iso.map((v, i) => {
        const x = 70 + i * 62;
        const y = prof(x);
        return (
          <g key={v}>
            <path d={`M${x},${y} Q${x + 10},${y + 35} ${x + 26},${y + 62}`} fill="none" stroke="var(--blue)" strokeDasharray="4 3" strokeWidth={1.3} />
            <text x={x + 28} y={y + 74} {...S} fill="var(--blue)">
              {v}%
            </text>
          </g>
        );
      })}
      {[
        [40, "P"],
        [190, "Q"],
        [340, "R"],
      ].map(([x, t]) => (
        <g key={t as string}>
          <circle cx={x as number} cy={prof(x as number)} r={3.5} fill="var(--red)" />
          <text x={x as number} y={prof(x as number) - 8} textAnchor="middle" {...T} fill="var(--red)">
            {t}
          </text>
        </g>
      ))}
      <text x={8} y={286} {...S}>
        虚线：土壤含水量等值线（示意）
      </text>
    </svg>
  );
}

/** 某湖泊多年平均的各月入湖、出湖流量（示意）：入湖流量季节变化大，出湖流量平缓且峰值推后。 */
const LAKE_IN = [3, 3.5, 5, 8, 12, 17, 22, 19, 12, 7, 4.5, 3.2];
const LAKE_OUT = [6, 5.6, 5.8, 7, 9, 11.5, 13.5, 14.5, 13, 10.5, 8.2, 6.8];
function Lake() {
  const x0 = 44,
    x1 = 360,
    y0 = 214,
    y1 = 28;
  const bw = (x1 - x0) / 12;
  const X = (m: number) => x0 + (m + 0.5) * bw,
    Y = (q: number) => y0 - (q / 25) * (y0 - y1);
  return (
    <svg viewBox="0 0 380 250" className="h-auto w-full max-w-[440px]" role="img" aria-label="某湖泊各月入湖和出湖流量：入湖流量 7 月最大、冬季很小，季节变化大；出湖流量 8 月最大，全年变化较平缓">
      {[0, 5, 10, 15, 20, 25].map((q) => (
        <g key={q}>
          <line x1={x0} y1={Y(q)} x2={x1} y2={Y(q)} stroke="var(--mute)" strokeWidth={0.5} opacity={0.5} />
          <text x={x0 - 6} y={Y(q) + 4} textAnchor="end" {...S}>
            {q}
          </text>
        </g>
      ))}
      <path d={pts(LAKE_IN.map((q, m) => [X(m), Y(q)]))} fill="none" stroke="var(--blue)" strokeWidth={2.2} />
      <path d={pts(LAKE_OUT.map((q, m) => [X(m), Y(q)]))} fill="none" stroke="var(--red)" strokeWidth={2.2} strokeDasharray="6 4" />
      <text x={X(6) + 8} y={Y(22) + 4} {...T} fill="var(--blue)">
        入湖流量
      </text>
      <text x={X(8) + 10} y={Y(14.5) - 6} {...T} fill="var(--red)">
        出湖流量
      </text>
      <line x1={x0} y1={y0} x2={x1} y2={y0} stroke="var(--ink)" />
      <line x1={x0} y1={y0} x2={x0} y2={y1 - 8} stroke="var(--ink)" />
      {[1, 3, 5, 7, 9, 11].map((m) => (
        <text key={m} x={X(m - 1)} y={y0 + 15} textAnchor="middle" {...S}>
          {m}
        </text>
      ))}
      <text x={x0} y={14} {...S}>
        流量 / (10³ m³/s)
      </text>
      <text x={x1} y={y0 + 30} textAnchor="end" {...S}>
        月份（示意数据）
      </text>
    </svg>
  );
}

/* ───────── 模拟卷三～六的示意图 ───────── */

type P2 = [number, number];
const quad = (a: P2, c: P2, b: P2, t: number): P2 => [
  (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0],
  (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1],
];
const quadD = (a: P2, c: P2, b: P2, t: number): P2 => [2 * (1 - t) * (c[0] - a[0]) + 2 * t * (b[0] - c[0]), 2 * (1 - t) * (c[1] - a[1]) + 2 * t * (b[1] - c[1])];

/** 锋线：沿二次曲线 a–c–b 画线，在 side 所指一侧画三角（冷锋）或半圆（暖锋），符号指向锋面移动方向。 */
function FrontLine({ a, c, b, kind, side, n = 4 }: { a: P2; c: P2; b: P2; kind: "cold" | "warm"; side: P2; n?: number }) {
  const color = kind === "cold" ? "var(--blue)" : "var(--red)";
  const marks = Array.from({ length: n }, (_, i) => {
    const t = (i + 0.7) / (n + 0.4);
    const p = quad(a, c, b, t);
    const d = quadD(a, c, b, t);
    const len = Math.hypot(d[0], d[1]);
    const u: P2 = [d[0] / len, d[1] / len];
    let v: P2 = [-u[1], u[0]];
    if (v[0] * side[0] + v[1] * side[1] < 0) v = [-v[0], -v[1]];
    if (kind === "cold")
      return (
        pts([
          [p[0] - 6 * u[0], p[1] - 6 * u[1]],
          [p[0] + 9 * v[0], p[1] + 9 * v[1]],
          [p[0] + 6 * u[0], p[1] + 6 * u[1]],
        ]) + " Z"
      );
    return (
      pts(
        Array.from({ length: 13 }, (_, j) => {
          const th = (Math.PI * j) / 12;
          return [p[0] + 6 * (Math.cos(th) * u[0] + Math.sin(th) * v[0]), p[1] + 6 * (Math.cos(th) * u[1] + Math.sin(th) * v[1])] as P2;
        }),
      ) + " Z"
    );
  });
  return (
    <g>
      <path d={pts(Array.from({ length: 41 }, (_, i) => quad(a, c, b, i / 40)))} fill="none" stroke={color} strokeWidth={2.2} />
      {marks.map((m, i) => (
        <path key={i} d={m} fill={color} />
      ))}
    </g>
  );
}

function Dot({ x, y, t, dx = 6, dy = -6 }: { x: number; y: number; t: string; dx?: number; dy?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={3.5} fill="var(--red)" />
      <text x={x + dx} y={y + dy} {...T} fill="var(--red)">
        {t}
      </text>
    </g>
  );
}

/** 卷三：北半球锋面气旋（向东移动）。甲在暖锋前方，乙在暖区，丙在冷锋后方。 */
function Front() {
  const L: P2 = [170, 118];
  return (
    <svg viewBox="0 0 360 272" className="h-auto w-full max-w-[440px]" role="img" aria-label="北半球锋面气旋示意图：中心为低压，气旋向东移动；暖锋从低压中心伸向东南，冷锋从低压中心伸向西南；甲在暖锋前方，乙在冷锋与暖锋之间，丙在冷锋后方的西侧">
      {[995, 1000, 1005, 1010].map((v, k) => {
        const ry = 25 + 25 * k;
        return (
          <g key={v}>
            <ellipse cx={L[0]} cy={L[1]} rx={36 + 37 * k} ry={ry} fill="none" stroke="var(--ink)" strokeWidth={1.2} />
            <text x={L[0] - 14} y={L[1] - ry - 3} {...S}>
              {v}
            </text>
          </g>
        );
      })}
      <FrontLine a={L} c={[132, 160]} b={[88, 240]} kind="cold" side={[1, 0.3]} />
      <FrontLine a={L} c={[250, 126]} b={[330, 178]} kind="warm" side={[0.3, -1]} />
      <text x={L[0] - 24} y={L[1] - 2} {...T} fontWeight={700}>
        低
      </text>
      <Dot x={282} y={92} t="甲" />
      <Dot x={205} y={200} t="乙" dx={7} dy={5} />
      <Dot x={58} y={126} t="丙" />
      <text x={20} y={24} {...S}>
        移动方向
      </text>
      <Arrow x1={20} y1={34} x2={70} y2={34} />
      <Arrow x1={340} y1={50} x2={340} y2={18} />
      <text x={335} y={64} {...T}>
        N
      </text>
      <FrontLine a={[14, 254]} c={[36, 254]} b={[58, 254]} kind="cold" side={[0, -1]} n={2} />
      <text x={64} y={258} {...S}>
        冷锋
      </text>
      <FrontLine a={[104, 254]} c={[126, 254]} b={[148, 254]} kind="warm" side={[0, -1]} n={2} />
      <text x={154} y={258} {...S}>
        暖锋
      </text>
      <text x={352} y={258} textAnchor="end" {...S}>
        单位：hPa（示意）
      </text>
    </svg>
  );
}

/** 卷三：河谷横剖面，左岸有两级阶地 T2（高）、T1（低）和河漫滩。 */
function Terrace() {
  const ground: P2[] = [
    [10, 38],
    [32, 38],
    [56, 76],
    [112, 76],
    [128, 114],
    [186, 114],
    [198, 142],
    [240, 142],
    [248, 154],
    [256, 164],
    [284, 164],
    [292, 154],
    [300, 124],
    [318, 74],
    [334, 38],
    [350, 38],
  ];
  const patches: P2[][] = [
    [
      [57, 76],
      [112, 76],
      [116, 87],
      [62, 87],
    ],
    [
      [129, 114],
      [186, 114],
      [190, 126],
      [134, 126],
    ],
    [
      [199, 142],
      [240, 142],
      [246, 151],
      [204, 151],
    ],
    [
      [256, 164],
      [284, 164],
      [281, 171],
      [259, 171],
    ],
  ];
  const dots = (p: P2[]) => {
    const out: P2[] = [];
    const [a, b, , d] = p;
    for (let y = a[1] + 3.5; y < d[1] - 1; y += 4.5) for (let x = a[0] + 4 + ((y - a[1]) % 9 > 4 ? 3 : 0); x < b[0] - 2; x += 6) out.push([x, y]);
    return out;
  };
  return (
    <svg viewBox="0 0 360 232" className="h-auto w-full max-w-[440px]" role="img" aria-label="河谷横剖面示意图：河流左岸从低到高依次是河漫滩、阶地 T1、阶地 T2，阶地面上覆盖着河流沉积的砾石和沙，下面是基岩；右岸为陡峭的谷坡">
      <path d={pts([...ground, [350, 196], [10, 196]]) + " Z"} fill="#b7a184" opacity={0.55} />
      {patches.map((p, i) => (
        <g key={i}>
          <path d={pts(p) + " Z"} fill="#ead9a8" stroke="var(--ink)" strokeWidth={0.5} />
          {dots(p).map(([x, y], j) => (
            <circle key={j} cx={x} cy={y} r={1.1} fill="#7d5f45" />
          ))}
        </g>
      ))}
      <path d={pts([[248, 154], [256, 162], [284, 162], [292, 154]]) + " Z"} fill="var(--blue)" opacity={0.5} />
      <path d={pts(ground)} fill="none" stroke="var(--ink)" strokeWidth={1.8} />
      <text x={84} y={68} textAnchor="middle" {...T} fontWeight={700}>
        T2
      </text>
      <text x={157} y={106} textAnchor="middle" {...T} fontWeight={700}>
        T1
      </text>
      <text x={219} y={135} textAnchor="middle" {...S}>
        河漫滩
      </text>
      <text x={270} y={150} textAnchor="middle" {...S} fill="var(--blue)">
        河流
      </text>
      <rect x={12} y={206} width={22} height={12} fill="#ead9a8" stroke="var(--ink)" strokeWidth={0.5} />
      {[16, 22, 28].map((x) => (
        <circle key={x} cx={x + 1} cy={212} r={1.1} fill="#7d5f45" />
      ))}
      <text x={40} y={216} {...S}>
        河流沉积物（磨圆的砾石和沙）
      </text>
      <rect x={214} y={206} width={22} height={12} fill="#b7a184" opacity={0.55} />
      <text x={242} y={216} {...S}>
        基岩
      </text>
      <text x={352} y={216} textAnchor="end" {...S}>
        示意
      </text>
    </svg>
  );
}

/** 卷三：弯曲河段 M—N 与人工开挖的新河道。 */
function Meander() {
  const n = 200,
    w = 1.35,
    k = 2;
  const raw: P2[] = [[0, 0]];
  for (let i = 0; i < n; i++) {
    const th = w * Math.cos(2 * Math.PI * k * ((i + 0.5) / n));
    const [x, y] = raw[raw.length - 1];
    raw.push([x + Math.cos(th) / n, y + Math.sin(th) / n]);
  }
  const span = raw[n][0];
  const M: P2 = [40, 104],
    N: P2 = [320, 104];
  const old = raw.map(([x, y]) => [M[0] + (x / span) * (N[0] - M[0]), M[1] - (y / span) * (N[0] - M[0])] as P2);
  return (
    <svg viewBox="0 0 360 214" className="h-auto w-full max-w-[440px]" role="img" aria-label="弯曲河段示意图：原河道在 M、N 之间来回弯曲，长约 60 千米；人工开挖的新河道较直，长约 36 千米，水流从 M 流向 N">
      <path d={pts(old)} fill="none" stroke="var(--blue)" strokeWidth={6} opacity={0.45} strokeLinecap="round" />
      <path d={`M${M[0]},${M[1]} L${N[0]},${N[1]}`} fill="none" stroke="var(--blue)" strokeWidth={2.4} strokeDasharray="7 5" />
      <circle cx={M[0]} cy={M[1]} r={3.5} fill="var(--red)" />
      <circle cx={N[0]} cy={N[1]} r={3.5} fill="var(--red)" />
      <text x={M[0] - 8} y={M[1] + 5} textAnchor="end" {...T} fill="var(--red)">
        M
      </text>
      <text x={N[0] + 8} y={N[1] + 5} {...T} fill="var(--red)">
        N
      </text>
      <text x={180} y={22} textAnchor="middle" {...S}>
        原河道（浅色宽线）长约 60 km
      </text>
      <text x={180} y={190} textAnchor="middle" {...S}>
        新河道（虚线）长约 36 km
      </text>
      <Arrow x1={40} y1={196} x2={90} y2={196} color="var(--blue)" />
      <text x={40} y={210} {...S}>
        水流方向
      </text>
      <text x={352} y={210} textAnchor="end" {...S}>
        示意
      </text>
    </svg>
  );
}

/** 卷四：甲国人口年龄—性别结构（占总人口的百分比，示意）。 */
const PYR_M = [4.2, 3.8, 3.4, 3.2, 5.8, 9.0, 9.5, 8.5, 6.4, 4.5, 2.8, 1.7, 1.1, 1.1];
const PYR_F = [3.9, 3.5, 3.2, 3.0, 3.1, 3.4, 3.2, 2.9, 2.3, 1.9, 1.5, 1.2, 0.8, 1.1];
function Pyramid() {
  const cx = 180,
    gap = 22,
    top = 26,
    h = 13,
    k = 14;
  const Yr = (i: number) => top + (13 - i) * h;
  const ages = ["0–4", "5–9", "10–14", "15–19", "20–24", "25–29", "30–34", "35–39", "40–44", "45–49", "50–54", "55–59", "60–64", "65+"];
  const base = top + 14 * h;
  return (
    <svg viewBox="0 0 360 252" className="h-auto w-full max-w-[440px]" role="img" aria-label="甲国人口金字塔：男性多于女性，20 至 49 岁男性的比重特别大，其中 30 至 34 岁男性约占总人口的 9.5%，同龄女性只有约 3.2%；少年儿童和老年人口比重较小">
      {PYR_M.map((m, i) => (
        <rect key={`m${i}`} x={cx - gap - m * k} y={Yr(i) + 1} width={m * k} height={h - 2} fill="var(--blue)" opacity={0.6} />
      ))}
      {PYR_F.map((f, i) => (
        <rect key={`f${i}`} x={cx + gap} y={Yr(i) + 1} width={f * k} height={h - 2} fill="var(--red)" opacity={0.55} />
      ))}
      {ages.map((a, i) =>
        i % 2 === 0 || i === 13 ? (
          <text key={a} x={cx} y={Yr(i) + h - 3} textAnchor="middle" {...S}>
            {a}
          </text>
        ) : null,
      )}
      <line x1={cx - gap} y1={base} x2={cx - gap - 10 * k} y2={base} stroke="var(--ink)" />
      <line x1={cx + gap} y1={base} x2={cx + gap + 8 * k} y2={base} stroke="var(--ink)" />
      {[0, 2, 4, 6, 8, 10].map((v) => (
        <text key={`lm${v}`} x={cx - gap - v * k} y={base + 14} textAnchor="middle" {...S}>
          {v}
        </text>
      ))}
      {[0, 2, 4, 6, 8].map((v) => (
        <text key={`lf${v}`} x={cx + gap + v * k} y={base + 14} textAnchor="middle" {...S}>
          {v}
        </text>
      ))}
      <text x={70} y={18} textAnchor="middle" {...T}>
        男
      </text>
      <text x={290} y={18} textAnchor="middle" {...T}>
        女
      </text>
      <text x={cx} y={14} textAnchor="middle" {...S}>
        年龄 / 岁
      </text>
      <text x={cx} y={246} textAnchor="middle" {...S}>
        占总人口的百分比 / %（示意）
      </text>
    </svg>
  );
}

/** 卷四：甲、乙两国城镇化率的变化（示意）。 */
const URB_A: P2[] = [
  [1900, 15],
  [1920, 20],
  [1940, 35],
  [1960, 60],
  [1980, 72],
  [2000, 77],
  [2020, 80],
];
const URB_B: P2[] = [
  [1950, 28],
  [1970, 45],
  [1990, 66],
  [2010, 78],
  [2020, 81],
];
function Urban() {
  const x0 = 46,
    x1 = 336,
    y0 = 206,
    y1 = 26;
  const X = (yr: number) => x0 + ((yr - 1900) / 120) * (x1 - x0),
    Y = (v: number) => y0 - (v / 100) * (y0 - y1);
  return (
    <svg viewBox="0 0 360 244" className="h-auto w-full max-w-[440px]" role="img" aria-label="甲、乙两国城镇化率变化折线图：甲国 1900 年约 15%，1940 至 1960 年由 35% 升到 60%，增长最快，2000 年后稳定在 80% 左右；乙国 1950 年约 28%，到 2010 年迅速升到 78%">
      {[0, 20, 40, 60, 80, 100].map((v) => (
        <g key={v}>
          <line x1={x0} y1={Y(v)} x2={x1} y2={Y(v)} stroke="var(--mute)" strokeWidth={0.5} opacity={0.5} />
          <text x={x0 - 6} y={Y(v) + 4} textAnchor="end" {...S}>
            {v}
          </text>
        </g>
      ))}
      {[1900, 1920, 1940, 1960, 1980, 2000, 2020].map((yr) => (
        <text key={yr} x={X(yr)} y={y0 + 15} textAnchor="middle" {...S}>
          {yr}
        </text>
      ))}
      <path d={pts(URB_A.map(([yr, v]) => [X(yr), Y(v)]))} fill="none" stroke="var(--blue)" strokeWidth={2.2} />
      {URB_A.map(([yr, v]) => (
        <circle key={yr} cx={X(yr)} cy={Y(v)} r={2.6} fill="var(--blue)" />
      ))}
      <path d={pts(URB_B.map(([yr, v]) => [X(yr), Y(v)]))} fill="none" stroke="var(--red)" strokeWidth={2.2} strokeDasharray="6 4" />
      {URB_B.map(([yr, v]) => (
        <circle key={yr} cx={X(yr)} cy={Y(v)} r={2.6} fill="var(--red)" />
      ))}
      <text x={X(1962)} y={Y(51)} {...T} fill="var(--blue)">
        甲国
      </text>
      <text x={X(1985)} y={Y(52)} {...T} fill="var(--red)">
        乙国
      </text>
      <line x1={x0} y1={y0} x2={x1} y2={y0} stroke="var(--ink)" />
      <line x1={x0} y1={y0} x2={x0} y2={y1 - 6} stroke="var(--ink)" />
      <text x={x0} y={14} {...S}>
        城镇化率 / %
      </text>
      <text x={x1} y={y0 + 32} textAnchor="end" {...S}>
        年份（示意数据）
      </text>
    </svg>
  );
}

/** 卷四：6 个城市的“点对点”与“轴辐式”航线网络。 */
function Hub() {
  const ring = (cx: number, cy: number, r: number, k: number, a0: number) =>
    Array.from({ length: k }, (_, i) => [cx + r * Math.cos(rad(a0 + (360 / k) * i)), cy - r * Math.sin(rad(a0 + (360 / k) * i))] as P2);
  const left = ring(90, 96, 60, 6, 90);
  const right = ring(272, 96, 60, 5, 90);
  const hub: P2 = [272, 96];
  return (
    <svg viewBox="0 0 360 206" className="h-auto w-full max-w-[440px]" role="img" aria-label="航线网络示意图：左图 6 个城市两两直飞，共 15 条航线；右图 5 个城市都只与中间的枢纽城市相连，共 5 条航线">
      {left.flatMap((p, i) =>
        left.slice(i + 1).map((q, j) => <line key={`${i}-${j}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="var(--ink)" strokeWidth={1} opacity={0.7} />),
      )}
      {left.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={6} fill="var(--blue)" />
      ))}
      {right.map(([x, y], i) => (
        <line key={i} x1={hub[0]} y1={hub[1]} x2={x} y2={y} stroke="var(--ink)" strokeWidth={1} opacity={0.7} />
      ))}
      {right.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={6} fill="var(--blue)" />
      ))}
      <circle cx={hub[0]} cy={hub[1]} r={10} fill="var(--red)" />
      <text x={hub[0]} y={hub[1] + 26} textAnchor="middle" {...S} fill="var(--red)">
        枢纽
      </text>
      <text x={90} y={180} textAnchor="middle" {...T}>
        点对点：两两直飞
      </text>
      <text x={90} y={197} textAnchor="middle" {...S}>
        6 个城市，15 条航线
      </text>
      <text x={272} y={180} textAnchor="middle" {...T}>
        轴辐式：经枢纽中转
      </text>
      <text x={272} y={197} textAnchor="middle" {...S}>
        6 个城市，5 条航线
      </text>
    </svg>
  );
}

/** 卷五：某河流干流纵剖面与 ①～⑤ 级水电站（示意）。 */
/** Round SVG coordinates so the server and the browser print identical attributes (Math.exp/log can differ in the last bit). */
const rd = (v: number) => Math.round(v * 100) / 100;

function Cascade() {
  const x0 = 50,
    x1 = 336,
    y0 = 196,
    y1 = 24;
  const X = (d: number) => x0 + (d / 1000) * (x1 - x0),
    Y = (hgt: number) => y0 - (hgt / 4000) * (y0 - y1);
  const elev = (d: number) => 3900 * Math.exp(-d / 260);
  const prof = pts(Array.from({ length: 101 }, (_, i) => [X(i * 10), Y(elev(i * 10))] as P2));
  const dams = [120, 210, 300, 390, 480];
  return (
    <svg viewBox="0 0 360 236" className="h-auto w-full max-w-[440px]" role="img" aria-label="河流纵剖面示意图：河源海拔约 3900 米，上游和中游河床陡降，下游平缓；①到⑤五座水电站集中在上中游，各级水库首尾相接">
      {dams.map((d) => {
        const level = elev(d) + 255;
        const up = -260 * Math.log(level / 3900);
        const poly: P2[] = [[X(up), Y(level)], [X(d), Y(level)], ...Array.from({ length: 11 }, (_, i) => [X(d - ((d - up) * i) / 10), Y(elev(d - ((d - up) * i) / 10))] as P2)];
        return <path key={`r${d}`} d={pts(poly) + " Z"} fill="var(--blue)" opacity={0.45} />;
      })}
      <path d={prof} fill="none" stroke="var(--ink)" strokeWidth={2} />
      {dams.map((d, i) => (
        <g key={d}>
          <rect x={rd(X(d) - 2)} y={rd(Y(elev(d) + 300))} width={4} height={rd(Y(elev(d)) - Y(elev(d) + 300))} fill="var(--ink)" />
          <text x={X(d) + 3} y={Y(elev(d) + 300) - 5} textAnchor="middle" {...T}>
            {"①②③④⑤"[i]}
          </text>
        </g>
      ))}
      {[350, 700].map((d) => (
        <line key={d} x1={X(d)} y1={y0} x2={X(d)} y2={y1 + 40} stroke="var(--mute)" strokeDasharray="3 4" />
      ))}
      {[
        [175, "上游"],
        [525, "中游"],
        [850, "下游"],
      ].map(([d, s]) => (
        <text key={s as string} x={X(d as number)} y={y0 - 8} textAnchor="middle" {...S}>
          {s}
        </text>
      ))}
      <line x1={x0} y1={y0} x2={x1} y2={y0} stroke="var(--ink)" />
      <line x1={x0} y1={y0} x2={x0} y2={y1 - 6} stroke="var(--ink)" />
      {[0, 1000, 2000, 3000, 4000].map((v) => (
        <text key={v} x={x0 - 5} y={Y(v) + 4} textAnchor="end" {...S}>
          {v}
        </text>
      ))}
      {[0, 200, 400, 600, 800, 1000].map((d) => (
        <text key={d} x={X(d)} y={y0 + 15} textAnchor="middle" {...S}>
          {d}
        </text>
      ))}
      <text x={x0} y={12} {...S}>
        海拔 / m
      </text>
      <text x={x1} y={y0 + 32} textAnchor="end" {...S}>
        距河源的距离 / km（示意）
      </text>
    </svg>
  );
}

/** 卷五：沿海国家管辖海域划分（不按比例）。 */
function Zones() {
  const base = 80,
    t12 = 140,
    t24 = 192,
    t200 = 300;
  return (
    <svg viewBox="0 0 360 188" className="h-auto w-full max-w-[440px]" role="img" aria-label="管辖海域划分示意图：从陆地向海依次为内水、领海基线、领海（12 海里）、毗连区（24 海里）、专属经济区（从领海外部界限到 200 海里，包括毗连区所在的海域），再向外为公海">
      <rect x={44} y={26} width={316} height={124} fill="var(--blue)" opacity={0.07} />
      <rect x={44} y={26} width={base - 44} height={124} fill="var(--blue)" opacity={0.16} />
      <rect x={base} y={26} width={t12 - base} height={124} fill="var(--blue)" opacity={0.36} />
      <rect x={t12} y={26} width={t24 - t12} height={124} fill="var(--blue)" opacity={0.22} />
      <rect x={t24} y={26} width={t200 - t24} height={124} fill="var(--blue)" opacity={0.13} />
      <path d={pts([[0, 26], [48, 26], [54, 60], [44, 96], [52, 130], [46, 150], [0, 150]]) + " Z"} fill="#c9b48a" />
      <text x={8} y={92} {...T} fill="#3b2f20">
        陆地
      </text>
      <line x1={base} y1={20} x2={base} y2={150} stroke="var(--red)" strokeWidth={1.8} strokeDasharray="5 3" />
      <text x={base} y={14} textAnchor="middle" {...S} fill="var(--red)">
        领海基线
      </text>
      <text x={64} y={62} textAnchor="middle" {...S}>
        内水
      </text>
      <text x={(base + t12) / 2} y={62} textAnchor="middle" {...T}>
        领海
      </text>
      <text x={(t12 + t24) / 2} y={62} textAnchor="middle" {...T}>
        毗连区
      </text>
      <text x={330} y={62} textAnchor="middle" {...T}>
        公海
      </text>
      <path d={`M${t12},${112} L${t12},${120} L${t200},${120} L${t200},${112}`} fill="none" stroke="var(--ink)" strokeWidth={1.3} />
      <text x={(t12 + t200) / 2} y={108} textAnchor="middle" {...T}>
        专属经济区
      </text>
      <line x1={base} y1={150} x2={352} y2={150} stroke="var(--ink)" />
      {[
        [base, "0"],
        [t12, "12"],
        [t24, "24"],
        [t200, "200"],
      ].map(([x, s]) => (
        <g key={s as string}>
          <line x1={x as number} y1={150} x2={x as number} y2={155} stroke="var(--ink)" />
          <text x={x as number} y={167} textAnchor="middle" {...S}>
            {s}
          </text>
        </g>
      ))}
      <path d="M240,144 L246,156 M246,144 L252,156" stroke="var(--ink)" strokeWidth={1.2} />
      <text x={352} y={184} textAnchor="end" {...S}>
        距领海基线 / n mile（不按比例）
      </text>
    </svg>
  );
}

/** 卷六：温带某深水湖泊夏季与冬季的水温垂直分布（示意）。 */
const LT_SUMMER: P2[] = [
  [24, 0],
  [23.6, 3],
  [22.6, 6],
  [19.5, 8],
  [14, 10],
  [9.5, 12],
  [7.2, 15],
  [6, 20],
  [5.4, 28],
  [5, 40],
];
const LT_WINTER: P2[] = [
  [0, 0],
  [1.2, 1],
  [2.5, 2.5],
  [3.3, 5],
  [3.8, 9],
  [3.95, 14],
  [4, 20],
  [4, 40],
];
function LakeTemp() {
  const x0 = 46,
    x1 = 318,
    y0 = 40,
    y1 = 230;
  const X = (tc: number) => x0 + (tc / 25) * (x1 - x0),
    Y = (z: number) => y0 + (z / 40) * (y1 - y0);
  return (
    <svg viewBox="0 0 340 244" className="h-auto w-full max-w-[440px]" role="img" aria-label="湖泊水温随深度变化示意图：夏季表层约 24 ℃，8 到 12 米深处水温迅速下降，深层约 5 ℃；冬季湖面结冰为 0 ℃，向下水温升高，20 米以下保持约 4 ℃">
      {[10, 20, 30].map((z) => (
        <line key={z} x1={x0} y1={Y(z)} x2={x1} y2={Y(z)} stroke="var(--mute)" strokeWidth={0.5} opacity={0.5} />
      ))}
      <line x1={X(4)} y1={y0} x2={X(4)} y2={y1} stroke="var(--mute)" strokeWidth={0.8} strokeDasharray="3 4" />
      <line x1={x0} y1={y0} x2={x1} y2={y0} stroke="var(--ink)" />
      <line x1={x0} y1={y0} x2={x0} y2={y1} stroke="var(--ink)" />
      {[0, 5, 10, 15, 20, 25].map((tc) => (
        <text key={tc} x={X(tc)} y={y0 - 6} textAnchor="middle" {...S}>
          {tc}
        </text>
      ))}
      {[0, 10, 20, 30, 40].map((z) => (
        <text key={z} x={x0 - 6} y={Y(z) + 4} textAnchor="end" {...S}>
          {z}
        </text>
      ))}
      <path d={pts(LT_SUMMER.map(([tc, z]) => [X(tc), Y(z)]))} fill="none" stroke="var(--red)" strokeWidth={2.2} />
      <path d={pts(LT_WINTER.map(([tc, z]) => [X(tc), Y(z)]))} fill="none" stroke="var(--blue)" strokeWidth={2.2} strokeDasharray="6 4" />
      <text x={X(10)} y={Y(17)} {...T} fill="var(--red)">
        夏季
      </text>
      <text x={X(4) - 6} y={Y(30)} textAnchor="end" {...T} fill="var(--blue)">
        冬季
      </text>
      <text x={X(5)} y={Y(3) + 4} {...S} fill="var(--blue)">
        冬季湖面结冰（0 ℃）
      </text>
      <text x={X(4) - 4} y={y1 - 4} textAnchor="end" {...S}>
        4 ℃
      </text>
      <text x={x1} y={14} textAnchor="end" {...S}>
        水温 / ℃
      </text>
      <text x={4} y={14} {...S}>
        水深 / m
      </text>
      <text x={x1} y={y1 - 4} textAnchor="end" {...S}>
        示意
      </text>
    </svg>
  );
}

/** 卷六：P 波、S 波到达时间与震中距（v_P = 6 km/s，v_S = 3.5 km/s，示意）。 */
function Quake() {
  const x0 = 44,
    x1 = 322,
    y0 = 212,
    y1 = 26;
  const X = (d: number) => x0 + (d / 150) * (x1 - x0),
    Y = (s: number) => y0 - (s / 45) * (y0 - y1);
  return (
    <svg viewBox="0 0 340 250" className="h-auto w-full max-w-[440px]" role="img" aria-label="地震波走时图：横轴为震中距 0 到 150 千米，纵轴为到达时间；P 波直线较缓，150 千米处约 25 秒；S 波直线较陡，150 千米处约 43 秒；震后 10 秒处有一条表示发出警报的虚线">
      {[25, 50, 75, 100, 125, 150].map((d) => (
        <line key={d} x1={X(d)} y1={y0} x2={X(d)} y2={y1} stroke="var(--mute)" strokeWidth={0.5} opacity={0.5} />
      ))}
      {[10, 20, 30, 40].map((s) => (
        <line key={s} x1={x0} y1={Y(s)} x2={x1} y2={Y(s)} stroke="var(--mute)" strokeWidth={0.5} opacity={0.5} />
      ))}
      <line x1={x0} y1={Y(10)} x2={x1} y2={Y(10)} stroke="var(--red)" strokeWidth={1.4} strokeDasharray="6 4" />
      <text x={x1 - 2} y={Y(10) + 15} textAnchor="end" {...S} fill="var(--red)">
        警报发出（震后 10 s）
      </text>
      <line x1={X(0)} y1={Y(0)} x2={X(150)} y2={Y(25)} stroke="var(--blue)" strokeWidth={2.2} />
      <line x1={X(0)} y1={Y(0)} x2={X(150)} y2={Y(150 / 3.5)} stroke="var(--ink)" strokeWidth={2.2} />
      <text x={X(150) - 2} y={Y(25) - 7} textAnchor="end" {...T} fill="var(--blue)">
        P 波
      </text>
      <text x={X(128)} y={Y(128 / 3.5) - 7} textAnchor="end" {...T}>
        S 波
      </text>
      <line x1={x0} y1={y0} x2={x1} y2={y0} stroke="var(--ink)" />
      <line x1={x0} y1={y0} x2={x0} y2={y1 - 6} stroke="var(--ink)" />
      {[0, 25, 50, 75, 100, 125, 150].map((d) => (
        <text key={d} x={X(d)} y={y0 + 15} textAnchor="middle" {...S}>
          {d}
        </text>
      ))}
      {[0, 10, 20, 30, 40].map((s) => (
        <text key={s} x={x0 - 6} y={Y(s) + 4} textAnchor="end" {...S}>
          {s}
        </text>
      ))}
      <text x={x0} y={14} {...S}>
        到达时间 / s
      </text>
      <text x={x1} y={y0 + 32} textAnchor="end" {...S}>
        震中距 / km（示意）
      </text>
    </svg>
  );
}

export const GEO_FIGS: Record<string, () => React.ReactElement> = {
  "gp3-front": Front,
  "gp3-terrace": Terrace,
  "gp3-meander": Meander,
  "gp4-pyramid": Pyramid,
  "gp4-urban": Urban,
  "gp4-hub": Hub,
  "gp5-cascade": Cascade,
  "gp5-zones": Zones,
  "gp6-laketemp": LakeTemp,
  "gp6-quake": Quake,
  "gp-lake": Lake,
  "g-sun": SunPolar,
  "g-isobar": Isobar,
  "g-climate": Climate,
  "g-hydro": Hydro,
  "g-contour": Contour,
  "g-fold": Fold,
  "g-slope": Slope,
};
