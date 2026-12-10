"use client";

import Link from "next/link";
import * as React from "react";

import { LabeledSlider } from "@/components/lesson/controls";
import { Button } from "@/components/ui/button";

import { useTicker } from "../chem/_kit";

export { alpha } from "../chem/_kit";
export const G = 10;
export const rad = (deg: number) => (deg * Math.PI) / 180;

/** Play a precomputed motion of length T seconds: a time cursor you can play, pause and drag. */
export function usePlayback(T: number, rate = 1) {
  const [t, setT] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const tr = React.useRef(0);
  useTicker(playing, (dt) => {
    const n = Math.min(T, tr.current + dt * rate);
    tr.current = n;
    setT(n);
    if (n >= T) setPlaying(false);
  });
  const seek = React.useCallback((x: number) => {
    tr.current = x;
    setT(x);
  }, []);
  const play = React.useCallback(() => {
    if (tr.current >= T - 1e-6) seek(0);
    setPlaying(true);
  }, [T, seek]);
  const restart = React.useCallback(
    (autoplay = false) => {
      seek(0);
      setPlaying(autoplay);
    },
    [seek],
  );
  return { t: Math.min(t, T), T, playing, play, pause: () => setPlaying(false), seek, restart };
}
export type Playback = ReturnType<typeof usePlayback>;

export function PlayBar({ pb, unit = "s" }: { pb: Playback; unit?: string }) {
  return (
    <div className="grid gap-2">
      <div className="flex gap-2">
        <Button variant="fire" size="lg" className="flex-1" onClick={() => (pb.playing ? pb.pause() : pb.play())}>
          {pb.playing ? "暂停" : pb.t >= pb.T - 1e-6 ? "再放一遍" : pb.t > 0 ? "继续" : "播放"}
        </Button>
        <Button variant="outline" size="lg" onClick={() => pb.restart()}>
          回到开头
        </Button>
      </div>
      <LabeledSlider label="拖动时间" ariaLabel="时间" value={pb.t} display={`t = ${pb.t.toFixed(2)} ${unit}`} min={0} max={pb.T} step={pb.T / 400} onChange={(x) => { pb.pause(); pb.seek(x); }} />
    </div>
  );
}

/** "用到：" line in a gaokao page header: links to the lessons the topic is built from. */
export function Uses({ items }: { items: [string, string][] }) {
  return (
    <>
      用到：
      {items.map(([slug, title], i) => (
        <React.Fragment key={slug}>
          {i > 0 && " · "}
          <Link className="underline" href={`/rjb/${slug}`}>
            {title}
          </Link>
        </React.Fragment>
      ))}
    </>
  );
}

/** Each part of the exam problem, the law it needs, and the lesson where that law was taught. */
export type Piece = { part: string; law: React.ReactNode; from: [string, string][] };
export function Breakdown({ rows }: { rows: Piece[] }) {
  return (
    <div className="mt-5 rounded-lg border">
      <div className="border-b bg-panel px-3.5 py-2 text-[15px] font-semibold">拆开看：每一步用的都是课里学过的东西</div>
      <ul className="divide-y">
        {rows.map((r, i) => (
          <li key={i} className="grid gap-1 px-3.5 py-2.5 text-[15px] sm:grid-cols-[3.2em_minmax(0,1fr)_minmax(0,15em)] sm:gap-3">
            <span className="text-muted-foreground">{r.part}</span>
            <span>{r.law}</span>
            <span className="text-sm">
              {r.from.map(([slug, title], j) => (
                <React.Fragment key={slug}>
                  {j > 0 && "、"}
                  <Link className="text-prussian underline" href={`/rjb/${slug}`}>
                    {title}
                  </Link>
                </React.Fragment>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A short note that a rung is a problem the student has already done in a lesson. */
export function Done({ slug, title, n }: { slug: string; title: string; n: string }) {
  return (
    <span className="mb-1 block text-sm text-muted-foreground">
      这就是《<Link className="underline" href={`/rjb/${slug}`}>{title}</Link>》例题{n}，你在课里做过。
    </span>
  );
}
