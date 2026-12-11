import type * as React from "react";

/* 物理题的示意图（SVG）。颜色用主题变量，深浅色都能看清。 */

const ink = { stroke: "var(--ink)", strokeWidth: 1.6, fill: "none" } as const;
const lab = { fill: "var(--ink)", fontSize: 15, fontStyle: "italic", fontFamily: "serif" } as const;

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

/** xOy：第一象限电场沿 −y，第四象限磁场垂直纸面向外；P(0,h) 射入，Q(2h,0) 进入磁场，圆心 (0,−2h) */
function ElecMag() {
  const u = 46; // px per h
  const O = [70, 120];
  const X = (x: number) => O[0] + x * u,
    Y = (y: number) => O[1] - y * u;
  // parabola from P(0,1) to Q(2,0): y = 1 − x²/4
  const para = Array.from({ length: 21 }, (_, i) => {
    const x = (2 * i) / 20;
    return `${i ? "L" : "M"}${X(x).toFixed(1)},${Y(1 - (x * x) / 4).toFixed(1)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 330 380" className="h-auto w-full" role="img" aria-label="坐标系：第一象限有向下的匀强电场，第四象限有垂直纸面向外的匀强磁场，粒子从 P 点射入，经 Q 点进入磁场">
      {[0.6, 1.4, 2.2, 3.0].map((x) => (
        <Arrow key={x} x1={X(x)} y1={Y(1.9)} x2={X(x)} y2={Y(0.25)} color="var(--mute)" w={1} />
      ))}
      <text x={X(3.25)} y={Y(1.2)} {...lab}>
        E
      </text>
      {Array.from({ length: 4 }, (_, i) =>
        Array.from({ length: 5 }, (_, j) => <circle key={`${i}-${j}`} cx={X(0.7 + i * 0.9)} cy={Y(-0.6 - j * 1.05)} r={2.4} fill="var(--blue)" />),
      )}
      <text x={X(3.35)} y={Y(-1.2)} {...lab}>
        B
      </text>
      <Arrow x1={O[0] - 40} y1={O[1]} x2={322} y2={O[1]} />
      <Arrow x1={O[0]} y1={372} x2={O[0]} y2={12} />
      <text x={316} y={O[1] + 18} {...lab}>
        x
      </text>
      <text x={O[0] + 8} y={20} {...lab}>
        y
      </text>
      <text x={O[0] - 16} y={O[1] + 16} {...lab}>
        O
      </text>
      <path d={para} stroke="var(--red)" strokeWidth={1.8} fill="none" />
      <Arrow x1={X(0)} y1={Y(1)} x2={X(0.55)} y2={Y(1)} color="var(--red)" />
      <text x={X(0.2)} y={Y(1) - 8} {...lab}>
        v₀
      </text>
      <circle cx={X(0)} cy={Y(1)} r={2.4} fill="var(--ink)" />
      <text x={X(0) - 16} y={Y(1) + 5} {...lab}>
        P
      </text>
      <circle cx={X(2)} cy={Y(0)} r={2.4} fill="var(--ink)" />
      <text x={X(2) + 4} y={Y(0) - 8} {...lab}>
        Q
      </text>
    </svg>
  );
}

/** 俯视图：左端接 R 的水平导轨，MN 右侧有竖直向下的磁场，导体棒以 v₀ 从 MN 进入 */
function Rails() {
  const y1 = 40,
    y2 = 150,
    xM = 120;
  return (
    <svg viewBox="0 0 340 190" className="h-auto w-full" role="img" aria-label="俯视图：水平导轨左端接电阻 R，MN 右侧有竖直向下的匀强磁场，导体棒以速度 v₀ 进入磁场">
      <rect x={xM} y={y1 - 14} width={210} height={y2 - y1 + 28} fill="var(--blue)" opacity={0.07} />
      {Array.from({ length: 6 }, (_, i) =>
        Array.from({ length: 4 }, (_, j) => (
          <text key={`${i}-${j}`} x={xM + 22 + i * 34} y={y1 + 12 + j * 30} fill="var(--blue)" fontSize={13} textAnchor="middle">
            ×
          </text>
        )),
      )}
      <line x1={20} y1={y1} x2={330} y2={y1} {...ink} strokeWidth={2.4} />
      <line x1={20} y1={y2} x2={330} y2={y2} {...ink} strokeWidth={2.4} />
      <line x1={20} y1={y1} x2={20} y2={78} {...ink} />
      <line x1={20} y1={112} x2={20} y2={y2} {...ink} />
      <rect x={13} y={78} width={14} height={34} {...ink} />
      <text x={34} y={100} {...lab}>
        R
      </text>
      <line x1={xM} y1={y1 - 22} x2={xM} y2={y2 + 22} stroke="var(--mute)" strokeWidth={1.2} strokeDasharray="5 4" />
      <text x={xM - 6} y={y1 - 26} {...lab}>
        M
      </text>
      <text x={xM - 6} y={y2 + 36} {...lab}>
        N
      </text>
      <line x1={xM + 6} y1={y1 - 8} x2={xM + 6} y2={y2 + 8} stroke="#b87333" strokeWidth={5} />
      <Arrow x1={xM + 18} y1={(y1 + y2) / 2} x2={xM + 70} y2={(y1 + y2) / 2} color="var(--red)" />
      <text x={xM + 76} y={(y1 + y2) / 2 + 5} {...lab}>
        v₀
      </text>
      <text x={300} y={y1 - 20} {...lab}>
        B
      </text>
    </svg>
  );
}

/** 正方形 abcd（a 左下、b 右下、c 右上、d 左上），磁场垂直纸面向里，质子从 a 沿 ab 方向射入 */
function Square() {
  const s = 180,
    x0 = 60,
    y0 = 30;
  const a = [x0, y0 + s],
    b = [x0 + s, y0 + s],
    c = [x0 + s, y0],
    d = [x0, y0];
  return (
    <svg viewBox="0 0 300 250" className="h-auto w-full" role="img" aria-label="正方形 abcd 区域内有垂直纸面向里的匀强磁场，质子从 a 点沿 ab 方向射入">
      <rect x={x0} y={y0} width={s} height={s} fill="var(--blue)" opacity={0.07} />
      {Array.from({ length: 4 }, (_, i) =>
        Array.from({ length: 4 }, (_, j) => (
          <text key={`${i}-${j}`} x={x0 + 24 + i * 44} y={y0 + 30 + j * 44} fill="var(--blue)" fontSize={13} textAnchor="middle">
            ×
          </text>
        )),
      )}
      <path d={`M${a} L${b} L${c} L${d} Z`} {...ink} />
      <Arrow x1={a[0] - 46} y1={a[1]} x2={a[0] - 4} y2={a[1]} color="var(--red)" />
      <text x={a[0] - 34} y={a[1] - 8} {...lab}>
        v
      </text>
      <text x={a[0] - 8} y={a[1] + 18} {...lab}>
        a
      </text>
      <text x={b[0] + 4} y={b[1] + 18} {...lab}>
        b
      </text>
      <text x={c[0] + 6} y={c[1] - 4} {...lab}>
        c
      </text>
      <text x={d[0] - 14} y={d[1] - 4} {...lab}>
        d
      </text>
      <text x={c[0] + 10} y={(c[1] + b[1]) / 2} {...lab}>
        B
      </text>
    </svg>
  );
}

/* ---------------- 模拟卷三～六的示意图 ---------------- */

/** round to 0.01 px: trig results can differ in the last bit between the server and the browser,
 *  which would break hydration if the raw floats were written into SVG attributes */
const r2 = (v: number) => Math.round(v * 100) / 100;
/** Arrow with rounded coordinates (same look as Arrow) */
function Arw({ x1, y1, x2, y2, color = "var(--ink)", w = 1.6 }: { x1: number; y1: number; x2: number; y2: number; color?: string; w?: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1),
    h = 7;
  const p = (k: number) => `${r2(x2 - h * Math.cos(a + k))},${r2(y2 - h * Math.sin(a + k))}`;
  return (
    <>
      <line x1={r2(x1)} y1={r2(y1)} x2={r2(x2)} y2={r2(y2)} stroke={color} strokeWidth={w} />
      <path d={`M${r2(x2)},${r2(y2)} L${p(-0.4)} L${p(0.4)} Z`} fill={color} />
    </>
  );
}


type XY = [number, number];
/** a tick: value, or [value, label], or [value, label, dx] to nudge the label sideways */
type Tick = number | [number, string] | [number, string, number];
const tick = (v: Tick): [number, string, number] => (typeof v === "number" ? [v, String(v), 0] : [v[0], v[1], v[2] ?? 0]);
const num = { fill: "var(--ink)", fontSize: 12, fontFamily: "sans-serif" } as const;
const zh = { fill: "var(--ink)", fontSize: 13, fontFamily: "sans-serif" } as const;
const copper = "#b87333";

type PlotLine = { d: XY[]; c?: string; w?: number; dash?: boolean; smooth?: boolean };
type PlotText = { at: XY; t: string; c?: string; a?: "start" | "middle" | "end"; dx?: number; dy?: number; plain?: boolean };

/** Catmull–Rom spline through points (already in px), as an SVG path */
function spline(p: XY[]) {
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)],
      p1 = p[i],
      p2 = p[i + 1],
      p3 = p[Math.min(p.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1.map((v) => v.toFixed(1))} ${c2.map((v) => v.toFixed(1))} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

/** A graph drawn into a box [left, top, width, height] of the parent SVG: axes with arrows through the data origin,
 *  ticks, optional light grid, data lines, dots and labels given in data coordinates. */
function PlotG({
  box,
  x,
  y,
  xl,
  yl,
  xt = [],
  yt = [],
  lines = [],
  dots = [],
  texts = [],
  grid,
  xlAbove,
}: {
  box: [number, number, number, number];
  x: [number, number];
  y: [number, number];
  xl: string;
  yl: string;
  xt?: Tick[];
  yt?: Tick[];
  lines?: PlotLine[];
  dots?: XY[];
  texts?: PlotText[];
  /** grid step and extent: [dx, dy, xmax, ymax] */
  grid?: [number, number, number, number];
  xlAbove?: boolean;
}) {
  const [bx, by, bw, bh] = box;
  const X = (v: number) => bx + ((v - x[0]) / (x[1] - x[0])) * bw;
  const Y = (v: number) => by + bh - ((v - y[0]) / (y[1] - y[0])) * bh;
  const ax = Y(Math.min(Math.max(0, y[0]), y[1]));
  const ay = X(Math.min(Math.max(0, x[0]), x[1]));
  const px = (d: XY[]) => d.map(([u, v]) => [X(u), Y(v)] as XY);
  const path = (d: XY[]) => px(d).map(([u, v], i) => `${i ? "L" : "M"}${u.toFixed(1)},${v.toFixed(1)}`).join(" ");
  const gx: number[] = [],
    gy: number[] = [];
  if (grid) {
    for (let v = Math.max(0, x[0]); v <= grid[2] + 1e-9; v += grid[0]) gx.push(v);
    for (let v = Math.max(0, y[0]); v <= grid[3] + 1e-9; v += grid[1]) gy.push(v);
  }
  return (
    <g>
      {grid && (
        <g stroke="var(--line)" strokeWidth={0.8}>
          {gx.map((v) => (
            <line key={`gx${v}`} x1={X(v)} y1={Y(gy[0])} x2={X(v)} y2={Y(gy[gy.length - 1])} />
          ))}
          {gy.map((v) => (
            <line key={`gy${v}`} x1={X(gx[0])} y1={Y(v)} x2={X(gx[gx.length - 1])} y2={Y(v)} />
          ))}
        </g>
      )}
      <Arw x1={x[0] < 0 ? X(x[0]) : ay - 6} y1={ax} x2={bx + bw + 14} y2={ax} />
      <Arw x1={ay} y1={y[0] < 0 ? Y(y[0]) : ax + 6} x2={ay} y2={by - 14} />
      <text x={bx + bw + 14} y={xlAbove ? ax - 7 : ax + 17} {...lab} fontSize={14} textAnchor="end">
        {xl}
      </text>
      <text x={ay + 7} y={by - 4} {...lab} fontSize={14}>
        {yl}
      </text>
      <text x={ay - 4} y={ax + 15} {...lab} fontSize={14} textAnchor="end">
        O
      </text>
      {xt.map(tick).map(([v, s, dx]) => (
        <g key={`xt${v}`}>
          <line x1={X(v)} y1={ax} x2={X(v)} y2={ax - 4} stroke="var(--ink)" strokeWidth={1.2} />
          <text x={X(v) + dx} y={ax + 15} {...num} textAnchor={dx < 0 ? "end" : dx > 0 ? "start" : "middle"}>
            {s}
          </text>
        </g>
      ))}
      {yt.map(tick).map(([v, s]) => (
        <g key={`yt${v}`}>
          <line x1={ay} y1={Y(v)} x2={ay + 4} y2={Y(v)} stroke="var(--ink)" strokeWidth={1.2} />
          <text x={ay - 5} y={Y(v) + 4} {...num} textAnchor="end">
            {s}
          </text>
        </g>
      ))}
      {lines.map((l, i) => (
        <path
          key={`l${i}`}
          d={l.smooth ? spline(px(l.d)) : path(l.d)}
          stroke={l.c ?? (l.dash ? "var(--mute)" : "var(--red)")}
          strokeWidth={l.w ?? (l.dash ? 1 : 1.8)}
          strokeDasharray={l.dash ? "4 3" : undefined}
          fill="none"
        />
      ))}
      {dots.map(([u, v], i) => (
        <circle key={`d${i}`} cx={X(u)} cy={Y(v)} r={2.6} fill="var(--ink)" />
      ))}
      {texts.map((s, i) => (
        <text key={`t${i}`} x={X(s.at[0]) + (s.dx ?? 0)} y={Y(s.at[1]) + (s.dy ?? 0)} {...(s.plain ? zh : lab)} fill={s.c ?? "var(--ink)"} textAnchor={s.a ?? "middle"}>
          {s.t}
        </text>
      ))}
    </g>
  );
}

/** a ⊙ (out of page) or ⊗ (into page) marker */
function OutDot({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r={2.2} fill="var(--blue)" />;
}
function InX({ x, y }: { x: number; y: number }) {
  return (
    <text x={x} y={y + 4.5} fill="var(--blue)" fontSize={13} textAnchor="middle">
      ×
    </text>
  );
}
/** zigzag spring between two points on a vertical line */
function SpringV({ x, y1, y2, n = 8, w = 9 }: { x: number; y1: number; y2: number; n?: number; w?: number }) {
  const h = (y2 - y1 - 12) / n;
  let d = `M${x},${y1} L${x},${y1 + 6}`;
  for (let i = 0; i < n; i++) d += ` L${x + (i % 2 ? -w : w)},${y1 + 6 + h * (i + 0.5)}`;
  d += ` L${x},${y2 - 6} L${x},${y2}`;
  return <path d={d} {...ink} strokeWidth={1.4} />;
}
/** hatched support line (ceiling or ground); `below` hatches under the line */
function Hatch({ x1, x2, y, below }: { x1: number; x2: number; y: number; below?: boolean }) {
  const s = below ? 1 : -1;
  return (
    <g>
      <line x1={x1} y1={y} x2={x2} y2={y} {...ink} />
      {Array.from({ length: Math.floor((x2 - x1) / 10) }, (_, i) => (
        <line key={i} x1={x1 + 4 + i * 10} y1={y} x2={x1 + i * 10 - 2} y2={y + s * 7} stroke="var(--ink)" strokeWidth={1} />
      ))}
    </g>
  );
}

/** 卷三 3：弹簧下挂 A，A 下用细线挂 B */
function PP3Cut() {
  return (
    <svg viewBox="0 0 300 200" className="h-auto w-full" role="img" aria-label="轻弹簧上端固定在天花板上，下端挂物块 A，A 下面用细线挂着物块 B">
      <Hatch x1={110} x2={190} y={18} />
      <SpringV x={150} y1={18} y2={88} />
      <rect x={128} y={88} width={44} height={26} {...ink} fill="var(--blue)" fillOpacity={0.12} />
      <text x={150} y={106} {...lab} textAnchor="middle">
        A
      </text>
      <line x1={150} y1={114} x2={150} y2={146} stroke="var(--ink)" strokeWidth={1.2} />
      <text x={158} y={134} {...zh} fontSize={12} fill="var(--mute)">
        细线
      </text>
      <rect x={124} y={146} width={52} height={34} {...ink} fill="var(--blue)" fillOpacity={0.12} />
      <text x={150} y={168} {...lab} textAnchor="middle">
        B
      </text>
    </svg>
  );
}

/** 卷三 4：两杆间的晾衣绳，光滑挂钩挂在绳上；两段绳与竖直方向夹角相等 */
function PP3Hanger() {
  const A: XY = [40, 50],
    B: XY = [260, 80],
    H: XY = [176, 128.5];
  return (
    <svg viewBox="0 0 300 215" className="h-auto w-full" role="img" aria-label="两根竖直杆之间系一根轻绳，左端在 A 点，右端在 B 点，衣架的光滑挂钩挂在绳上，下面挂着衣服">
      <Hatch x1={15} x2={285} y={200} below />
      <line x1={40} y1={18} x2={40} y2={200} stroke="var(--ink)" strokeWidth={3} />
      <line x1={260} y1={18} x2={260} y2={200} stroke="var(--ink)" strokeWidth={3} />
      <path d={`M${A} L${H} L${B}`} {...ink} strokeWidth={1.4} />
      <circle cx={A[0]} cy={A[1]} r={2.6} fill="var(--ink)" />
      <circle cx={B[0]} cy={B[1]} r={2.6} fill="var(--ink)" />
      <text x={30} y={A[1] + 5} {...lab} textAnchor="end">
        A
      </text>
      <text x={270} y={B[1] + 5} {...lab}>
        B
      </text>
      {/* hanger: hook, triangle, shirt */}
      <path d={`M${H[0]},${H[1]} q6,0 6,6 t-6,6 L${H[0]},${H[1] + 16}`} {...ink} strokeWidth={1.3} />
      <path d={`M${H[0]},${H[1] + 16} L${H[0] - 30},${H[1] + 32} L${H[0] + 30},${H[1] + 32} Z`} {...ink} strokeWidth={1.3} />
      <path
        d={`M${H[0] - 28},${H[1] + 33} L${H[0] - 40},${H[1] + 44} L${H[0] - 32},${H[1] + 52} L${H[0] - 24},${H[1] + 46} L${H[0] - 24},${H[1] + 66} L${H[0] + 24},${H[1] + 66} L${H[0] + 24},${H[1] + 46} L${H[0] + 32},${H[1] + 52} L${H[0] + 40},${H[1] + 44} L${H[0] + 28},${H[1] + 33} Z`}
        stroke="var(--blue)"
        strokeWidth={1.3}
        fill="var(--blue)"
        fillOpacity={0.12}
      />
    </svg>
  );
}

/** 卷三 8：无人机 v–t 图 */
function PP3Vt() {
  return (
    <svg viewBox="0 0 300 215" className="h-auto w-full" role="img" aria-label="无人机的速度–时间图像：0 到 2 秒速度从 0 均匀增大到 4 米每秒，2 到 5 秒保持 4 米每秒，5 到 7 秒均匀减小到 0，7 到 8 秒反向增大到 2 米每秒">
      <PlotG
        box={[44, 26, 232, 150]}
        x={[0, 8.8]}
        y={[-2.8, 5.2]}
        xl="t/s"
        yl="v/(m·s⁻¹)"
        xt={[2, 5, [7, "7", -4], 8]}
        yt={[4, [-2, "−2"]]}
        lines={[
          { d: [[0, 4], [2, 4]], dash: true },
          { d: [[2, 4], [2, 0]], dash: true },
          { d: [[5, 4], [5, 0]], dash: true },
          { d: [[0, -2], [8, -2]], dash: true },
          { d: [[0, 0], [2, 4], [5, 4], [7, 0], [8, -2]] },
        ]}
      />
    </svg>
  );
}

/** 卷三 14：圆锥摆，O′ 在 O 正下方的地面上 */
function PP3Cone() {
  const O: XY = [150, 28],
    P: XY = [234, 140],
    gy = 174;
  return (
    <svg viewBox="0 0 300 200" className="h-auto w-full" role="img" aria-label="细绳一端固定在 O 点，小球在水平面内做匀速圆周运动，绳与竖直方向夹角为 θ，圆周平面离地面高 H，O′ 在 O 点正下方的地面上">
      <Hatch x1={120} x2={180} y={O[1]} />
      <ellipse cx={150} cy={P[1]} rx={84} ry={14} stroke="var(--mute)" strokeWidth={1.1} strokeDasharray="5 4" fill="none" />
      <line x1={O[0]} y1={O[1]} x2={O[0]} y2={gy} stroke="var(--mute)" strokeWidth={1.1} strokeDasharray="5 4" />
      <line x1={O[0]} y1={O[1]} x2={P[0]} y2={P[1]} {...ink} strokeWidth={1.4} />
      <path d={`M${O[0]},${O[1] + 30} A30,30 0 0,0 ${O[0] + 30 * 0.6},${O[1] + 30 * 0.8}`} {...ink} strokeWidth={1} />
      <text x={O[0] + 9} y={O[1] + 48} {...lab}>
        θ
      </text>
      <text x={196} y={80} {...lab}>
        l
      </text>
      <circle cx={P[0]} cy={P[1]} r={7} fill="var(--red)" />
      <Hatch x1={20} x2={280} y={gy} below />
      <text x={O[0] - 7} y={O[1] + 19} {...lab} textAnchor="end">
        O
      </text>
      <text x={O[0]} y={gy + 22} {...lab} textAnchor="middle">
        O′
      </text>
      <line x1={266} y1={P[1]} x2={266} y2={gy} stroke="var(--ink)" strokeWidth={1} />
      <line x1={258} y1={P[1]} x2={274} y2={P[1]} stroke="var(--ink)" strokeWidth={1} />
      <text x={274} y={(P[1] + gy) / 2 + 5} {...lab}>
        H
      </text>
    </svg>
  );
}

/** 卷三 15：摆球 A、物块 B、粗糙段 PQ、带四分之一圆弧的滑块 C */
function PP3Track() {
  const O: XY = [60, 26],
    fy = 172,
    xP = 72,
    xQ = 206;
  return (
    <svg viewBox="0 0 340 200" className="h-auto w-full" role="img" aria-label="轻绳一端固定在 O 点，另一端系小球 A，从绳水平处释放；最低点处的物块 B 放在 P 点，PQ 段粗糙，Q 点右侧光滑水平面上放着左侧有四分之一圆弧面的滑块 C">
      <Hatch x1={34} x2={86} y={O[1]} />
      <path d={`M${O[0] + 132},${O[1]} A132,132 0 0,1 ${O[0]},${O[1] + 132}`} stroke="var(--mute)" strokeWidth={1} strokeDasharray="4 4" fill="none" />
      <line x1={O[0]} y1={O[1]} x2={O[0] + 132} y2={O[1]} stroke="var(--mute)" strokeWidth={1.1} strokeDasharray="5 4" />
      <circle cx={O[0] + 132} cy={O[1]} r={9} stroke="var(--mute)" strokeWidth={1.1} strokeDasharray="3 3" fill="none" />
      <line x1={O[0]} y1={O[1]} x2={O[0]} y2={O[1] + 132} {...ink} strokeWidth={1.3} />
      <circle cx={O[0]} cy={O[1] + 132} r={9} fill="var(--red)" />
      <text x={O[0] + 6} y={O[1] + 19} {...lab}>
        O
      </text>
      <text x={O[0] - 13} y={O[1] + 82} {...lab}>
        L
      </text>
      <text x={O[0] - 22} y={O[1] + 138} {...lab}>
        A
      </text>
      <line x1={10} y1={fy} x2={335} y2={fy} {...ink} />
      <rect x={xP} y={fy} width={xQ - xP} height={5} fill="var(--mute)" opacity={0.45} />
      <rect x={xP} y={fy - 22} width={22} height={22} {...ink} fill="var(--blue)" fillOpacity={0.15} />
      <text x={xP + 11} y={fy - 27} {...lab} textAnchor="middle">
        B
      </text>
      <text x={xP} y={fy + 20} {...lab} textAnchor="middle">
        P
      </text>
      <text x={xQ} y={fy + 20} {...lab} textAnchor="middle">
        Q
      </text>
      <path d={`M250,${fy} A56,56 0 0,0 306,${fy - 56} L330,${fy - 56} L330,${fy} Z`} {...ink} fill="var(--blue)" fillOpacity={0.12} />
      <text x={318} y={fy - 12} {...lab} textAnchor="middle">
        C
      </text>
    </svg>
  );
}

/** 卷四 2：正点电荷的电场线与粒子轨迹（轨迹向远离 Q 的一侧弯曲） */
function PP4Traj() {
  const Q: XY = [60, 120];
  const curve = Array.from({ length: 41 }, (_, i) => {
    const yy = 18 + (i * (222 - 18)) / 40;
    return `${i ? "L" : "M"}${(140 + 0.012 * (yy - 120) ** 2).toFixed(1)},${yy.toFixed(1)}`;
  }).join(" ");
  const angles = [0, 35, 70, 110, 145, 180, 215, 250, 290, 325];
  return (
    <svg viewBox="0 0 300 240" className="h-auto w-full" role="img" aria-label="正点电荷 Q 的几条电场线由 Q 向外发散；虚线为带电粒子的轨迹，先经过较远的 a 点，再经过离 Q 较近的 b 点，轨迹向远离 Q 的一侧弯曲">
      {angles.map((a) => {
        const r = (a * Math.PI) / 180,
          c = Math.cos(r),
          s = Math.sin(r);
        const far = 260;
        return (
          <g key={a}>
            <line x1={r2(Q[0] + 13 * c)} y1={r2(Q[1] + 13 * s)} x2={r2(Q[0] + far * c)} y2={r2(Q[1] + far * s)} stroke="var(--mute)" strokeWidth={1} />
            <Arw x1={Q[0] + 34 * c} y1={Q[1] + 34 * s} x2={Q[0] + 44 * c} y2={Q[1] + 44 * s} color="var(--mute)" w={1} />
          </g>
        );
      })}
      <circle cx={Q[0]} cy={Q[1]} r={11} fill="var(--red)" />
      <text x={Q[0]} y={Q[1] + 5} fill="#fff" fontSize={16} fontWeight={700} textAnchor="middle">
        +
      </text>
      <text x={Q[0]} y={Q[1] - 26} {...lab} textAnchor="middle">
        Q
      </text>
      <path d={curve} stroke="var(--red)" strokeWidth={1.8} strokeDasharray="6 4" fill="none" />
      <Arw x1={177.6} y1={64} x2={167.6} y2={72} color="var(--red)" />
      <circle cx={248.3} cy={25} r={3} fill="var(--ink)" />
      <text x={256} y={30} {...lab}>
        a
      </text>
      <circle cx={141.2} cy={130} r={3} fill="var(--ink)" />
      <text x={150} y={142} {...lab}>
        b
      </text>
    </svg>
  );
}

/** 卷四 4：两根垂直纸面的长直导线，a 中电流向里，b 中电流向外 */
function PP4Wires() {
  return (
    <svg viewBox="0 0 300 120" className="h-auto w-full" role="img" aria-label="两根垂直纸面的长直导线 a、b，a 中电流垂直纸面向里，b 中电流垂直纸面向外，O 为两者连线的中点">
      <line x1={84} y1={58} x2={216} y2={58} stroke="var(--mute)" strokeWidth={1} strokeDasharray="5 4" />
      <circle cx={70} cy={58} r={14} {...ink} />
      <path d="M61,49 L79,67 M79,49 L61,67" stroke="var(--ink)" strokeWidth={1.6} />
      <circle cx={230} cy={58} r={14} {...ink} />
      <circle cx={230} cy={58} r={3.2} fill="var(--ink)" />
      <circle cx={150} cy={58} r={2.8} fill="var(--ink)" />
      <text x={150} y={82} {...lab} textAnchor="middle">
        O
      </text>
      <text x={70} y={98} {...lab} textAnchor="middle">
        a
      </text>
      <text x={230} y={98} {...lab} textAnchor="middle">
        b
      </text>
    </svg>
  );
}

/** 卷四 5：线圈 L 与灯泡 A 并联，经开关 S 接电池 */
function PP4Coil() {
  const top = 30,
    bot = 176,
    xl = 130,
    xa = 222;
  const bumps = Array.from({ length: 5 }, () => "a7,7 0 0,1 0,14").join(" ");
  return (
    <svg viewBox="0 0 300 205" className="h-auto w-full" role="img" aria-label="电路图：线圈 L 与灯泡 A 并联，再与开关 S 和电池串联">
      <path d={`M40,${top} L${xa},${top} M40,${top} L40,96 M40,106 L40,${bot} L70,${bot} M100,${bot} L${xa},${bot}`} {...ink} />
      <line x1={28} y1={96} x2={52} y2={96} stroke="var(--ink)" strokeWidth={1.6} />
      <line x1={34} y1={106} x2={46} y2={106} stroke="var(--ink)" strokeWidth={3.4} />
      <text x={20} y={86} {...lab} textAnchor="end">
        E
      </text>
      <circle cx={70} cy={bot} r={2.6} fill="var(--ink)" />
      <circle cx={100} cy={bot} r={2.6} fill="var(--ink)" />
      <line x1={70} y1={bot} x2={97} y2={bot - 16} stroke="var(--ink)" strokeWidth={1.6} />
      <text x={85} y={bot + 22} {...lab} textAnchor="middle">
        S
      </text>
      <path d={`M${xl},${top} L${xl},70 ${bumps} L${xl},${bot}`} {...ink} />
      <text x={xl + 18} y={108} {...lab}>
        L
      </text>
      <circle cx={xl} cy={top} r={2.6} fill="var(--ink)" />
      <circle cx={xl} cy={bot} r={2.6} fill="var(--ink)" />
      <path d={`M${xa},${top} L${xa},89 M${xa},121 L${xa},${bot}`} {...ink} />
      <circle cx={xa} cy={105} r={16} {...ink} />
      <path d={`M${xa - 11},94 L${xa + 11},116 M${xa + 11},94 L${xa - 11},116`} stroke="var(--ink)" strokeWidth={1.2} />
      <text x={xa + 24} y={110} {...lab}>
        A
      </text>
    </svg>
  );
}

/** 卷四 7：圆形磁场区域，粒子从 A 点沿半径方向射入 */
function PP4Circle() {
  const O: XY = [165, 110],
    R = 85;
  const marks: XY[] = [];
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 3; j++) {
      const x = O[0] + i * 26,
        y = O[1] + j * 26;
      if (Math.hypot(x - O[0], y - O[1]) < R - 10 && !(j === 0 && i < 0) && !(i === 0 && j === 0)) marks.push([x, y]);
    }
  return (
    <svg viewBox="0 0 300 220" className="h-auto w-full" role="img" aria-label="半径为 R 的圆形区域内有垂直纸面向里的匀强磁场，带电粒子以速率 v 从边界上的 A 点沿半径方向射入">
      <circle cx={O[0]} cy={O[1]} r={R} {...ink} fill="var(--blue)" fillOpacity={0.07} />
      {marks.map(([x, y]) => (
        <InX key={`${x}-${y}`} x={x} y={y} />
      ))}
      <line x1={O[0] - R} y1={O[1]} x2={O[0]} y2={O[1]} stroke="var(--mute)" strokeWidth={1} strokeDasharray="5 4" />
      <circle cx={O[0]} cy={O[1]} r={2.6} fill="var(--ink)" />
      <text x={O[0] + 6} y={O[1] + 18} {...lab}>
        O
      </text>
      <text x={O[0] - R / 2} y={O[1] - 7} {...lab} textAnchor="middle">
        R
      </text>
      <Arw x1={22} y1={O[1]} x2={O[0] - R - 2} y2={O[1]} color="var(--red)" />
      <text x={44} y={O[1] - 8} {...lab}>
        v
      </text>
      <text x={O[0] - R - 8} y={O[1] + 20} {...lab} textAnchor="end">
        A
      </text>
    </svg>
  );
}

/** 卷四 11：电容器放电的 I–t 图像（每小格 0.1 mA × 1 s） */
function PP4It() {
  const curve = Array.from({ length: 65 }, (_, i) => [i / 4, 0.8 * Math.exp(-i / 16)] as XY);
  return (
    <svg viewBox="0 0 300 215" className="h-auto w-full" role="img" aria-label="电容器放电电流随时间变化的图像：电流从 0.8 毫安开始随时间逐渐减小并趋近于零，背景为每小格 0.1 毫安乘 1 秒的方格">
      <PlotG
        box={[40, 30, 238, 156]}
        x={[0, 17]}
        y={[0, 0.85]}
        xl="t/s"
        yl="I/mA"
        xlAbove
        xt={[4, 8, 12, 16]}
        yt={[0.2, 0.4, 0.6, 0.8]}
        grid={[1, 0.1, 16, 0.8]}
        lines={[{ d: curve }]}
      />
    </svg>
  );
}

/** 卷四 12：1/U–1/R 图线 */
function PP4Inv() {
  return (
    <svg viewBox="0 0 300 215" className="h-auto w-full" role="img" aria-label="以 1/R 为横轴、1/U 为纵轴的图像：一条直线，纵截距 0.50，经过横坐标 2.00、纵坐标 1.00 的点">
      <PlotG
        box={[48, 30, 222, 150]}
        x={[0, 2.4]}
        y={[0, 1.2]}
        xl="R⁻¹/Ω⁻¹"
        yl="U⁻¹/V⁻¹"
        xlAbove
        xt={[[0.5, "0.50"], [1, "1.00"], [1.5, "1.50"], [2, "2.00"]]}
        yt={[[0.5, "0.50"], [1, "1.00"]]}
        grid={[0.25, 0.1, 2, 1.1]}
        lines={[
          { d: [[0, 0.5], [2.3, 1.075]] },
          { d: [[2, 1], [2, 0]], dash: true },
          { d: [[0, 1], [2, 1]], dash: true },
        ]}
        dots={[
          [0.4, 0.61],
          [0.8, 0.69],
          [1.2, 0.8],
          [1.6, 0.91],
          [2, 1],
        ]}
      />
    </svg>
  );
}

/** 卷四 14：俯视图，导轨左端接 R，棒 ab 在距左端 d 处，磁场竖直向上 */
function PP4Loop() {
  const y1 = 40,
    y2 = 130,
    xr = 208;
  const marks: XY[] = [];
  for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) marks.push([62 + i * 34, 60 + j * 25]);
  return (
    <svg viewBox="0 0 300 175" className="h-auto w-full" role="img" aria-label="俯视图：水平导轨左端接电阻 R，导体棒 ab 放在距左端 d 处，回路处在竖直向上的磁场中">
      <rect x={30} y={y1 - 14} width={262} height={y2 - y1 + 28} fill="var(--blue)" opacity={0.06} />
      {marks
        .filter(([x]) => Math.abs(x - xr) > 14)
        .map(([x, y]) => (
          <OutDot key={`${x}-${y}`} x={x} y={y} />
        ))}
      <line x1={30} y1={y1} x2={290} y2={y1} {...ink} strokeWidth={2.4} />
      <line x1={30} y1={y2} x2={290} y2={y2} {...ink} strokeWidth={2.4} />
      <line x1={30} y1={y1} x2={30} y2={68} {...ink} />
      <line x1={30} y1={102} x2={30} y2={y2} {...ink} />
      <rect x={23} y={68} width={14} height={34} {...ink} />
      <text x={44} y={90} {...lab}>
        R
      </text>
      <line x1={xr} y1={y1 - 9} x2={xr} y2={y2 + 9} stroke={copper} strokeWidth={5} />
      <text x={xr + 8} y={y1 - 12} {...lab}>
        a
      </text>
      <text x={xr + 8} y={y2 + 22} {...lab}>
        b
      </text>
      <Arw x1={110} y1={156} x2={30} y2={156} w={1} />
      <Arw x1={130} y1={156} x2={xr} y2={156} w={1} />
      <text x={120} y={161} {...lab} textAnchor="middle">
        d
      </text>
      <text x={268} y={y1 - 14} {...lab}>
        B
      </text>
    </svg>
  );
}

/** 卷四 15：y 轴左侧电场沿 +x，右侧磁场垂直纸面向里，A 点在 x 轴负半轴 */
function PP4Em() {
  const O: XY = [112, 205];
  const marks: XY[] = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) marks.push([140 + i * 28, 40 + j * 28]);
  return (
    <svg viewBox="0 0 300 240" className="h-auto w-full" role="img" aria-label="坐标系：y 轴左侧有沿 x 轴正方向的匀强电场，y 轴右侧有垂直纸面向里的匀强磁场，粒子从 x 轴负半轴上的 A 点由静止释放">
      <rect x={O[0]} y={14} width={178} height={O[1] - 14} fill="var(--blue)" opacity={0.06} />
      {marks.map(([x, y]) => (
        <InX key={`${x}-${y}`} x={x} y={y} />
      ))}
      {[48, 90, 132, 174].map((y) => (
        <Arw key={y} x1={22} y1={y} x2={O[0] - 12} y2={y} color="var(--mute)" w={1} />
      ))}
      <text x={30} y={34} {...lab}>
        E
      </text>
      <text x={276} y={30} {...lab}>
        B
      </text>
      <Arw x1={10} y1={O[1]} x2={292} y2={O[1]} />
      <Arw x1={O[0]} y1={232} x2={O[0]} y2={8} />
      <text x={286} y={O[1] + 20} {...lab}>
        x
      </text>
      <text x={O[0] + 8} y={16} {...lab}>
        y
      </text>
      <text x={O[0] + 5} y={O[1] + 19} {...lab}>
        O
      </text>
      <circle cx={O[0] - 34} cy={O[1]} r={3} fill="var(--red)" />
      <text x={O[0] - 34} y={O[1] + 22} {...lab} textAnchor="middle">
        A
      </text>
    </svg>
  );
}

/** 卷五 8：甲 波形图，乙 质点 P 的振动图像 */
function PP5Wave() {
  const wave = Array.from({ length: 45 }, (_, i) => [i / 10, 10 * Math.sin((Math.PI * i) / 20)] as XY);
  const vib = Array.from({ length: 45 }, (_, i) => [i / 100, 10 * Math.sin((2 * Math.PI * i) / 40)] as XY);
  return (
    <svg viewBox="0 0 300 330" className="h-auto w-full" role="img" aria-label="图甲：t 等于 0 时的波形图，波长 4 米、振幅 10 厘米，P 点在 x 等于 2 米处；图乙：质点 P 的振动图像，周期 0.4 秒，t 等于 0 时 P 在平衡位置向上运动">
      <PlotG
        box={[44, 26, 226, 108]}
        x={[0, 4.6]}
        y={[-13, 13]}
        xl="x/m"
        yl="y/cm"
        xlAbove
        xt={[1, [2, "2", -5], 3, [4, "4", 5]]}
        yt={[10, [-10, "−10"]]}
        lines={[{ d: wave }]}
        dots={[[2, 0]]}
        texts={[{ at: [2, 0], t: "P", dx: 9, dy: -6 }]}
      />
      <text x={150} y={158} {...zh} textAnchor="middle">
        甲
      </text>
      <PlotG
        box={[44, 192, 226, 108]}
        x={[0, 0.46]}
        y={[-13, 13]}
        xl="t/s"
        yl="y/cm"
        xlAbove
        xt={[0.1, [0.2, "0.2", -4], 0.3, [0.4, "0.4", 4]]}
        yt={[10, [-10, "−10"]]}
        lines={[{ d: vib, c: "var(--blue)" }]}
      />
      <text x={150} y={325} {...zh} textAnchor="middle">
        乙
      </text>
    </svg>
  );
}

/** 卷五 10：复色光经三棱镜分成 a、b 两束（按 n_a = 1.60、n_b = 1.50 计算的光路） */
function PP5Prism() {
  return (
    <svg viewBox="0 0 300 200" className="h-auto w-full" role="img" aria-label="一束复色光从左侧射向三棱镜，从右侧射出后分成 a、b 两束，a 光的偏折程度比 b 光大">
      <path d="M150,25 L55,185 L245,185 Z" {...ink} fill="var(--blue)" fillOpacity={0.08} />
      <line x1={8} y1={151.5} x2={93} y2={121} stroke="var(--ink)" strokeWidth={1.8} />
      <Arw x1={40} y1={140} x2={56} y2={134.3} color="var(--ink)" />
      <line x1={93} y1={121} x2={206.7} y2={120.5} stroke="var(--blue)" strokeWidth={1.3} />
      <line x1={93} y1={121} x2={209.2} y2={124.8} stroke="var(--red)" strokeWidth={1.3} />
      <line x1={206.7} y1={120.5} x2={282.4} y2={146.2} stroke="var(--blue)" strokeWidth={1.8} />
      <line x1={209.2} y1={124.8} x2={279.4} y2={163.3} stroke="var(--red)" strokeWidth={1.8} />
      <text x={287} y={150} {...lab}>
        b
      </text>
      <text x={283} y={175} {...lab}>
        a
      </text>
    </svg>
  );
}

/** 卷五 14：半圆形玻璃砖，光从 P 点垂直 AB 射入，OP = R/2 */
function PP5Semi() {
  const O: XY = [150, 160],
    R = 100,
    xp = 200,
    ym = 160 - Math.sqrt(R * R - 50 * 50);
  return (
    <svg viewBox="0 0 300 215" className="h-auto w-full" role="img" aria-label="半圆形玻璃砖，O 为圆心，AB 为直径所在平面；一束光从 AB 面上的 P 点垂直 AB 向上射入，OP 等于半径的一半">
      <path d={`M${O[0] - R},${O[1]} A${R},${R} 0 0,1 ${O[0] + R},${O[1]} Z`} {...ink} fill="var(--blue)" fillOpacity={0.08} />
      <circle cx={O[0]} cy={O[1]} r={2.6} fill="var(--ink)" />
      <line x1={xp} y1={205} x2={xp} y2={ym} stroke="var(--red)" strokeWidth={1.8} />
      <Arw x1={xp} y1={200} x2={xp} y2={180} color="var(--red)" />
      <Arw x1={xp} y1={128} x2={xp} y2={110} color="var(--red)" />
      <text x={O[0] - R - 6} y={O[1] + 18} {...lab} textAnchor="end">
        A
      </text>
      <text x={O[0] + R + 6} y={O[1] + 18} {...lab}>
        B
      </text>
      <text x={O[0]} y={O[1] + 20} {...lab} textAnchor="middle">
        O
      </text>
      <text x={xp + 8} y={O[1] + 18} {...lab}>
        P
      </text>
    </svg>
  );
}

/** 卷六 1：飞机着陆滑行的 v²–x 图 */
function PP6V2x() {
  return (
    <svg viewBox="0 0 300 210" className="h-auto w-full" role="img" aria-label="速度平方随位移变化的图像：一条直线从纵轴上的 3600 降到横轴上的 900 米处">
      <PlotG
        box={[52, 30, 220, 145]}
        x={[0, 1050]}
        y={[0, 4000]}
        xl="x/m"
        yl="v²/(m²·s⁻²)"
        xt={[900]}
        yt={[3600]}
        lines={[{ d: [[0, 3600], [900, 0]] }]}
      />
    </svg>
  );
}

/** 卷六 2：下蹲过程中力传感器示数 F–t（示意） */
function PP6Squat() {
  const F = (t: number) => (t < 0.2 || t > 1.4 ? 500 : t < 0.8 ? 500 - 200 * Math.sin((Math.PI * (t - 0.2)) / 0.6) : 500 + 200 * Math.sin((Math.PI * (t - 0.8)) / 0.6));
  const curve = Array.from({ length: 81 }, (_, i) => [i / 40, F(i / 40)] as XY);
  return (
    <svg viewBox="0 0 300 210" className="h-auto w-full" role="img" aria-label="下蹲过程中力传感器示数随时间变化的图像：示数从 500 牛先减小到约 300 牛，再回到 500 牛，接着增大到约 700 牛，最后回到 500 牛">
      <PlotG
        box={[46, 30, 226, 150]}
        x={[0, 2.2]}
        y={[0, 820]}
        xl="t/s"
        yl="F/N"
        xt={[0.5, [1, "1.0"], 1.5, [2, "2.0"]]}
        yt={[300, 500, 700]}
        lines={[{ d: [[0, 500], [2.1, 500]], dash: true }, { d: [[0, 300], [0.5, 300]], dash: true }, { d: [[0, 700], [1.1, 700]], dash: true }, { d: curve }]}
      />
    </svg>
  );
}

/** 卷六 3：两颗行星周围卫星的 v²–1/r 图线 */
function PP6V2r() {
  return (
    <svg viewBox="0 0 300 200" className="h-auto w-full" role="img" aria-label="卫星线速度平方与轨道半径倒数的关系：两条过原点的直线 P 和 Q，P 的斜率是 Q 的 2 倍，右端点在同一横坐标 1/R 处">
      <PlotG
        box={[40, 30, 226, 140]}
        x={[0, 1.25]}
        y={[0, 1.12]}
        xl="1/r"
        yl="v²"
        xt={[[1, "1/R"]]}
        lines={[
          { d: [[1, 1], [1, 0]], dash: true },
          { d: [[0, 0], [1, 1]] },
          { d: [[0, 0], [1, 0.5]], c: "var(--blue)" },
        ]}
        texts={[
          { at: [1, 1], t: "P", dx: 10, dy: 5 },
          { at: [1, 0.5], t: "Q", dx: 10, dy: 5 },
        ]}
      />
    </svg>
  );
}

/** 卷六 4：φ–x 图，V 字形，关于 φ 轴对称 */
function PP6Phix() {
  return (
    <svg viewBox="0 0 300 185" className="h-auto w-full" role="img" aria-label="电势随 x 变化的图像：在 O 点电势为零，向两侧线性增大，x 等于正负 2 厘米处电势为 4 伏，图线关于纵轴对称">
      <PlotG
        box={[30, 30, 240, 120]}
        x={[-2.6, 2.8]}
        y={[0, 5]}
        xl="x/cm"
        yl="φ/V"
        xt={[[-2, "−2"], [-1, "−1"], 1, 2]}
        yt={[4]}
        lines={[
          { d: [[-2, 4], [-0.4, 4]], dash: true },
          { d: [[0, 4], [2, 4]], dash: true },
          { d: [[-2, 4], [-2, 0]], dash: true },
          { d: [[2, 4], [2, 0]], dash: true },
          { d: [[-2.4, 4.8], [0, 0], [2.4, 4.8]] },
        ]}
      />
    </svg>
  );
}

/** 卷六 5：B–t 图 */
function PP6Bt() {
  return (
    <svg viewBox="0 0 300 190" className="h-auto w-full" role="img" aria-label="磁感应强度随时间变化的图像：0 到 2 秒从 0 均匀增大到 0.4 特，2 到 4 秒保持不变，4 到 5 秒均匀减小到 0">
      <PlotG
        box={[46, 30, 226, 125]}
        x={[0, 5.8]}
        y={[0, 0.5]}
        xl="t/s"
        yl="B/T"
        xt={[1, 2, 3, 4, 5]}
        yt={[0.4]}
        lines={[
          { d: [[0, 0.4], [2, 0.4]], dash: true },
          { d: [[2, 0.4], [2, 0]], dash: true },
          { d: [[4, 0.4], [4, 0]], dash: true },
          { d: [[0, 0], [2, 0.4], [4, 0.4], [5, 0], [5.6, 0]] },
        ]}
      />
    </svg>
  );
}

/** 卷六 6：碰撞前后两球的 x–t 图 */
function PP6Xt() {
  return (
    <svg viewBox="0 0 300 215" className="h-auto w-full" role="img" aria-label="位移时间图像：a 球 0 到 2 秒从 0 运动到 6 米，碰后 2 到 4 秒从 6 米退回到 4 米；b 球 0 到 2 秒静止在 6 米处，碰后 2 到 4 秒从 6 米运动到 10 米">
      <PlotG
        box={[44, 30, 226, 156]}
        x={[0, 4.7]}
        y={[0, 11.2]}
        xl="t/s"
        yl="x/m"
        xt={[2, 4]}
        yt={[4, 6, 10]}
        lines={[
          { d: [[0, 10], [4, 10]], dash: true },
          { d: [[0, 4], [4, 4]], dash: true },
          { d: [[2, 6], [2, 0]], dash: true },
          { d: [[4, 10], [4, 0]], dash: true },
          { d: [[0, 0], [2, 6], [4, 4]] },
          { d: [[0, 6], [2, 6], [4, 10]], c: "var(--blue)" },
        ]}
        texts={[
          { at: [1.2, 3.6], t: "a", dx: 8, dy: 6, c: "var(--red)" },
          { at: [2.9, 5.1], t: "a", dy: -6, c: "var(--red)" },
          { at: [1, 6], t: "b", dy: -6, c: "var(--blue)" },
          { at: [2.6, 7.2], t: "b", dx: -4, dy: -8, c: "var(--blue)" },
        ]}
      />
    </svg>
  );
}

/** 卷六 7：沿斜面上滑、下滑的 Ek–x 图 */
function PP6Ekx() {
  return (
    <svg viewBox="0 0 300 210" className="h-auto w-full" role="img" aria-label="动能随位置变化的图像：上滑时动能从 50 焦沿直线减小到 x 等于 5 米处的 0；下滑时动能从 x 等于 5 米处的 0 沿直线增大到底端的 10 焦">
      <PlotG
        box={[44, 30, 226, 150]}
        x={[0, 5.9]}
        y={[0, 57]}
        xl="x/m"
        yl="Eₖ/J"
        xt={[5]}
        yt={[10, 50]}
        lines={[
          { d: [[0, 50], [5, 0]] },
          { d: [[5, 0], [0, 10]], c: "var(--blue)" },
        ]}
        texts={[
          { at: [2.6, 24], t: "上滑", dx: 8, dy: -10, plain: true, a: "start", c: "var(--red)" },
          { at: [1.3, 7.4], t: "下滑", dy: -8, plain: true, c: "var(--blue)" },
        ]}
      />
      <Arw x1={44 + (2.2 / 5.9) * 226} y1={30 + 150 - (28 / 57) * 150} x2={44 + (2.5 / 5.9) * 226} y2={30 + 150 - (25 / 57) * 150} color="var(--red)" />
      <Arw x1={44 + (3.2 / 5.9) * 226} y1={30 + 150 - (3.6 / 57) * 150} x2={44 + (2.9 / 5.9) * 226} y2={30 + 150 - (4.2 / 57) * 150} color="var(--blue)" />
    </svg>
  );
}

/** 卷六 8：x 轴上方磁场垂直纸面向外，O 点粒子源向上方各方向发射 */
function PP6Source() {
  const O: XY = [150, 150];
  const marks: XY[] = [];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) marks.push([30 + i * 30, 30 + j * 30]);
  return (
    <svg viewBox="0 0 300 180" className="h-auto w-full" role="img" aria-label="x 轴上方有垂直纸面向外的匀强磁场，O 点处的粒子源向 x 轴上方各个方向发射速率相同的粒子">
      <rect x={14} y={14} width={276} height={O[1] - 14} fill="var(--blue)" opacity={0.06} />
      {marks
        .filter(([x, y]) => Math.hypot(x - O[0], y - O[1]) > 62 && Math.abs(x - O[0]) > 8 && !(x > 255 && y < 45))
        .map(([x, y]) => (
          <OutDot key={`${x}-${y}`} x={x} y={y} />
        ))}
      <Arw x1={14} y1={O[1]} x2={292} y2={O[1]} />
      <Arw x1={O[0]} y1={174} x2={O[0]} y2={8} />
      <text x={286} y={O[1] + 20} {...lab}>
        x
      </text>
      <text x={O[0] + 8} y={18} {...lab}>
        y
      </text>
      <text x={O[0] - 4} y={O[1] + 20} {...lab} textAnchor="end">
        O
      </text>
      <text x={270} y={30} {...lab}>
        B
      </text>
      {[20, 55, 90, 125, 160].map((a) => {
        const r = (a * Math.PI) / 180;
        return <Arw key={a} x1={O[0]} y1={O[1]} x2={O[0] + 48 * Math.cos(r)} y2={O[1] - 48 * Math.sin(r)} color="var(--red)" />;
      })}
    </svg>
  );
}

/** 卷六 9：俯视图，双导体棒，磁场竖直向下 */
function PP6Rods() {
  const y1 = 45,
    y2 = 135;
  const marks: XY[] = [];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) marks.push([34 + i * 34, 62 + j * 28]);
  return (
    <svg viewBox="0 0 300 175" className="h-auto w-full" role="img" aria-label="俯视图：光滑平行导轨处在竖直向下的匀强磁场中，导体棒 a 以速度 v₀ 向右运动，导体棒 b 静止">
      <rect x={14} y={y1 - 14} width={280} height={y2 - y1 + 28} fill="var(--blue)" opacity={0.06} />
      {marks
        .filter(([x, y]) => Math.abs(x - 80) > 14 && Math.abs(x - 200) > 14 && !(y === 90 && x > 80 && x < 150))
        .map(([x, y]) => (
          <InX key={`${x}-${y}`} x={x} y={y} />
        ))}
      <line x1={14} y1={y1} x2={294} y2={y1} {...ink} strokeWidth={2.4} />
      <line x1={14} y1={y2} x2={294} y2={y2} {...ink} strokeWidth={2.4} />
      <line x1={80} y1={y1 - 9} x2={80} y2={y2 + 9} stroke={copper} strokeWidth={5} />
      <line x1={200} y1={y1 - 9} x2={200} y2={y2 + 9} stroke={copper} strokeWidth={5} />
      <text x={80} y={y1 - 16} {...lab} textAnchor="middle">
        a
      </text>
      <text x={200} y={y1 - 16} {...lab} textAnchor="middle">
        b
      </text>
      <Arw x1={88} y1={90} x2={140} y2={90} color="var(--red)" />
      <text x={114} y={84} {...lab} textAnchor="middle">
        v₀
      </text>
      <text x={276} y={y1 - 18} {...lab}>
        B
      </text>
    </svg>
  );
}

/** 卷六 12：小灯泡的 I–U 图线（示意） */
function PP6Iu() {
  const pts: XY[] = [
    [0, 0],
    [0.5, 0.1],
    [1, 0.15],
    [1.5, 0.18],
    [2, 0.2],
    [2.5, 0.22],
  ];
  return (
    <svg viewBox="0 0 300 220" className="h-auto w-full" role="img" aria-label="小灯泡的电流–电压图像：电流随电压增大而增大，但增大得越来越慢，经过 2.0 伏、0.20 安等数据点">
      <PlotG
        box={[48, 30, 222, 160]}
        x={[0, 3.25]}
        y={[0, 0.32]}
        xl="U/V"
        yl="I/A"
        xlAbove
        xt={[[0.5, "0.5"], [1, "1.0"], [1.5, "1.5"], [2, "2.0"], [2.5, "2.5"], [3, "3.0"]]}
        yt={[[0.05, "0.05"], [0.1, "0.10"], [0.15, "0.15"], [0.2, "0.20"], [0.25, "0.25"], [0.3, "0.30"]]}
        grid={[0.25, 0.025, 3, 0.3]}
        lines={[{ d: pts, smooth: true }]}
        dots={pts.slice(1)}
      />
    </svg>
  );
}

/** 卷六 13：甲 F–t 图，乙 v–t 图 */
function PP6Ftvt() {
  return (
    <svg viewBox="0 0 300 350" className="h-auto w-full" role="img" aria-label="图甲：拉力随时间变化，0 到 2 秒为 6 牛，2 到 4 秒为 2 牛；图乙：速度随时间变化，0 到 2 秒从 0 均匀增大到 4 米每秒，2 到 4 秒保持 4 米每秒">
      <PlotG
        box={[44, 28, 226, 108]}
        x={[0, 5.3]}
        y={[0, 7.4]}
        xl="t/s"
        yl="F/N"
        xt={[2, 4]}
        yt={[2, 6]}
        lines={[
          { d: [[2, 6], [2, 0]], dash: true },
          { d: [[0, 2], [2, 2]], dash: true },
          { d: [[4, 2], [4, 0]], dash: true },
          { d: [[0, 6], [2, 6]] },
          { d: [[2, 2], [4, 2]] },
        ]}
      />
      <text x={150} y={170} {...zh} textAnchor="middle">
        甲
      </text>
      <PlotG
        box={[44, 206, 226, 108]}
        x={[0, 5.3]}
        y={[0, 5.4]}
        xl="t/s"
        yl="v/(m·s⁻¹)"
        xt={[2, 4]}
        yt={[4]}
        lines={[
          { d: [[0, 4], [2, 4]], dash: true },
          { d: [[2, 4], [2, 0]], dash: true },
          { d: [[4, 4], [4, 0]], dash: true },
          { d: [[0, 0], [2, 4], [4, 4]], c: "var(--blue)" },
        ]}
      />
      <text x={150} y={344} {...zh} textAnchor="middle">
        乙
      </text>
    </svg>
  );
}

/** 卷六 14：俯视图，导轨左端接电容器，恒力 F 拉导体棒，磁场竖直向下 */
function PP6Cap() {
  const y1 = 45,
    y2 = 135,
    xr = 170;
  const marks: XY[] = [];
  for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) marks.push([78 + i * 32, 62 + j * 28]);
  return (
    <svg viewBox="0 0 300 175" className="h-auto w-full" role="img" aria-label="俯视图：光滑平行导轨左端接电容器 C，处在竖直向下的匀强磁场中，导体棒受到水平向右的恒力 F">
      <rect x={60} y={y1 - 14} width={234} height={y2 - y1 + 28} fill="var(--blue)" opacity={0.06} />
      {marks
        .filter(([x, y]) => Math.abs(x - xr) > 14 && !(y === 90 && x > xr && x < 250))
        .map(([x, y]) => (
          <InX key={`${x}-${y}`} x={x} y={y} />
        ))}
      <line x1={40} y1={y1} x2={294} y2={y1} {...ink} strokeWidth={2.4} />
      <line x1={40} y1={y2} x2={294} y2={y2} {...ink} strokeWidth={2.4} />
      <line x1={40} y1={y1} x2={40} y2={84} {...ink} />
      <line x1={40} y1={96} x2={40} y2={y2} {...ink} />
      <line x1={26} y1={84} x2={54} y2={84} stroke="var(--ink)" strokeWidth={2.4} />
      <line x1={26} y1={96} x2={54} y2={96} stroke="var(--ink)" strokeWidth={2.4} />
      <text x={20} y={95} {...lab} textAnchor="end">
        C
      </text>
      <line x1={xr} y1={y1 - 9} x2={xr} y2={y2 + 9} stroke={copper} strokeWidth={5} />
      <Arw x1={xr + 6} y1={90} x2={xr + 62} y2={90} color="var(--red)" w={2} />
      <text x={xr + 68} y={95} {...lab}>
        F
      </text>
      <text x={276} y={y1 - 18} {...lab}>
        B
      </text>
    </svg>
  );
}

/** 卷六 15：竖直弹簧连接 A 与地面上的 C，B 从 A 正上方 h 高处下落 */
function PP6Spring() {
  return (
    <svg viewBox="0 0 300 260" className="h-auto w-full" role="img" aria-label="竖直轻弹簧下端连着放在地面上的物块 C，上端连着物块 A，物块 B 在 A 正上方 h 高处">
      <Hatch x1={70} x2={230} y={240} below />
      <rect x={110} y={210} width={80} height={30} {...ink} fill="var(--blue)" fillOpacity={0.12} />
      <text x={150} y={231} {...lab} textAnchor="middle">
        C
      </text>
      <SpringV x={150} y1={132} y2={210} n={10} w={10} />
      <rect x={120} y={106} width={60} height={26} {...ink} fill="var(--blue)" fillOpacity={0.12} />
      <text x={150} y={124} {...lab} textAnchor="middle">
        A
      </text>
      <rect x={124} y={30} width={52} height={26} {...ink} fill="var(--red)" fillOpacity={0.12} />
      <text x={150} y={48} {...lab} textAnchor="middle">
        B
      </text>
      <line x1={180} y1={56} x2={226} y2={56} stroke="var(--mute)" strokeWidth={1} strokeDasharray="4 3" />
      <line x1={184} y1={106} x2={226} y2={106} stroke="var(--mute)" strokeWidth={1} strokeDasharray="4 3" />
      <Arw x1={218} y1={80} x2={218} y2={58} w={1} />
      <Arw x1={218} y1={82} x2={218} y2={104} w={1} />
      <text x={226} y={86} {...lab}>
        h
      </text>
    </svg>
  );
}

export const PHYS_FIGS: Record<string, () => React.ReactElement> = {
  "ph-eb": ElecMag,
  "ph-rails": Rails,
  "ph-square": Square,
  "pp3-cut": PP3Cut,
  "pp3-hanger": PP3Hanger,
  "pp3-vt": PP3Vt,
  "pp3-cone": PP3Cone,
  "pp3-track": PP3Track,
  "pp4-traj": PP4Traj,
  "pp4-wires": PP4Wires,
  "pp4-coil": PP4Coil,
  "pp4-circle": PP4Circle,
  "pp4-it": PP4It,
  "pp4-inv": PP4Inv,
  "pp4-loop": PP4Loop,
  "pp4-em": PP4Em,
  "pp5-wave": PP5Wave,
  "pp5-prism": PP5Prism,
  "pp5-semi": PP5Semi,
  "pp6-v2x": PP6V2x,
  "pp6-squat": PP6Squat,
  "pp6-v2r": PP6V2r,
  "pp6-phix": PP6Phix,
  "pp6-bt": PP6Bt,
  "pp6-xt": PP6Xt,
  "pp6-ekx": PP6Ekx,
  "pp6-source": PP6Source,
  "pp6-rods": PP6Rods,
  "pp6-iu": PP6Iu,
  "pp6-ftvt": PP6Ftvt,
  "pp6-cap": PP6Cap,
  "pp6-spring": PP6Spring,
};
