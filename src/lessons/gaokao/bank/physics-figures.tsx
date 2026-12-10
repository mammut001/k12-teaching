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

export const PHYS_FIGS: Record<string, () => React.ReactElement> = {
  "ph-eb": ElecMag,
  "ph-rails": Rails,
  "ph-square": Square,
};
