"use client";

import * as React from "react";

import { LabeledSlider, Seg } from "@/components/lesson/controls";
import { cn, fm, minus } from "@/lib/utils";

/** Velocity number line: u, v and Δv as arrows; a = (v − u)/t with its sign. */
export function AccelSign() {
  const [u, setU] = React.useState(15);
  const [v, setV] = React.useState(5);
  const [t, setT] = React.useState(4);
  const [preset, setPreset] = React.useState<string | null>(null);
  const boxRef = React.useRef<HTMLDivElement>(null);
  const [W, setW] = React.useState(0);
  React.useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const a = (v - u) / t;
  const H = 190,
    pad = 30,
    y0 = H - 34;
  const Xa = (x: number) => pad + ((x + 20) / 40) * (W - 2 * pad);
  const rows: [number, number, number, string, string][] = [
    [28, 0, u, "var(--mute)", `u = ${minus(u)}`],
    [64, 0, v, "var(--red)", `v = ${minus(v)}`],
    [100, u, v, "var(--ink)", `Δv = ${minus(v - u)}`],
  ];

  let kind: string;
  if (u === v) kind = "速度不变，加速度为 0。";
  else if (u === 0) kind = `从静止出发，往${v > 0 ? "右" : "左"}越来越快。`;
  else if (v === 0) kind = "物体停下来了：这是减速。";
  else if (u * v < 0) kind = "速度换了方向：物体先减速到 0，再反向加速。";
  else if (Math.abs(v) > Math.abs(u)) kind = "速率在变大：加速，a 和运动方向相同。";
  else kind = "速率在变小：减速（deceleration），a 和运动方向相反。";

  const presets: Record<string, [number, number, number]> = {
    刹车: [15, 5, 4],
    起步: [0, 12, 3],
    撞墙反弹: [10, -10, 5],
    向左减速: [-12, -4, 4],
  };

  return (
    <div className="mt-3 grid gap-2.5">
      <Seg
        value={preset}
        onChange={(k) => {
          const p = presets[k];
          setU(p[0]);
          setV(p[1]);
          setT(p[2]);
          setPreset(k);
        }}
        options={Object.keys(presets).map((k) => ({ value: k, label: k }))}
      />
      <div ref={boxRef} className="relative h-[190px] rounded-lg border bg-background">
        {W > 0 && (
          <svg className="absolute inset-0 size-full text-sm" aria-label="速度数轴：初速度、末速度和速度变化的箭头">
            {[-20, -15, -10, -5, 0, 5, 10, 15, 20].map((x) => (
              <g key={x}>
                <line x1={Xa(x)} y1={y0 - 4} x2={Xa(x)} y2={y0 + 4} stroke="var(--mute)" />
                {(x % 10 === 0 || W > 520) && (
                  <text x={Xa(x)} y={y0 + 20} textAnchor="middle" fill="var(--mute)">
                    {minus(x)}
                  </text>
                )}
              </g>
            ))}
            <line x1={pad} y1={y0} x2={W - pad} y2={y0} stroke="var(--mute)" />
            <line x1={Xa(0)} y1={10} x2={Xa(0)} y2={y0} stroke="var(--line)" strokeDasharray="4 4" />
            <text x={W - pad} y={y0 - 10} textAnchor="end" fill="var(--mute)">
              m s⁻¹ →
            </text>
            {rows.map(([y, from, to, c, label]) => {
              const x1 = Xa(from),
                x2 = Xa(to),
                right = to >= from,
                dir = right ? 1 : -1;
              return (
                <g key={y}>
                  {Math.abs(x2 - x1) < 2 ? (
                    <circle cx={x1} cy={y} r={4} fill={c} />
                  ) : (
                    <>
                      <line x1={x1} y1={y} x2={x2 - dir * 8} y2={y} stroke={c} strokeWidth={3} />
                      <path d={`M${x2} ${y}l${-dir * 11} -6v12z`} fill={c} />
                    </>
                  )}
                  <text
                    x={x2 + (right ? 10 : -10)}
                    y={y + 5}
                    textAnchor={right ? "start" : "end"}
                    fill={c}
                    style={{ paintOrder: "stroke", stroke: "var(--bg)", strokeWidth: 4 }}
                  >
                    {label}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>
      <LabeledSlider label={<>初速度 <i>u</i></>} ariaLabel="初速度" value={u} display={`${minus(u)} m s⁻¹`} min={-20} max={20} step={1} onChange={(x) => { setU(x); setPreset(null); }} />
      <LabeledSlider label={<>末速度 <i>v</i></>} ariaLabel="末速度" value={v} display={`${minus(v)} m s⁻¹`} min={-20} max={20} step={1} onChange={(x) => { setV(x); setPreset(null); }} />
      <LabeledSlider label={<>时间 <i>t</i></>} ariaLabel="时间" value={t} display={`${fm(t)} s`} min={0.5} max={10} step={0.5} onChange={(x) => { setT(x); setPreset(null); }} />
      <p className={cn("text-[clamp(22px,2.6vw,30px)] font-bold tabular-nums", a < 0 && "text-carmine", a > 0 && "text-prussian")}>
        a = ({minus(v)} − {u < 0 ? `(${minus(u)})` : u}) ÷ {fm(t)} = {minus(fm(a))} m&nbsp;s⁻²
      </p>
      <p className="text-[15px]">
        {kind} a 的正负只表示方向（这里向右为正），不能直接说成“加速”或“减速”：要看 a 和速度是否同向。
      </p>
    </div>
  );
}
