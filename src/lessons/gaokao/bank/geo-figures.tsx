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

export const GEO_FIGS: Record<string, () => React.ReactElement> = {
  "gp-lake": Lake,
  "g-sun": SunPolar,
  "g-isobar": Isobar,
  "g-climate": Climate,
  "g-hydro": Hydro,
  "g-contour": Contour,
  "g-fold": Fold,
  "g-slope": Slope,
};
