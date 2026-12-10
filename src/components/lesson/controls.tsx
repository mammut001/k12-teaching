"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

export function LabeledSlider({
  label,
  value,
  display,
  min,
  max,
  step,
  onChange,
  ariaLabel,
}: {
  label: React.ReactNode;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  ariaLabel: string;
}) {
  return (
    <div>
      <div className="flex justify-between gap-2 text-[15px]">
        <span>{label}</span>
        <span className="whitespace-nowrap tabular-nums">{display}</span>
      </div>
      <Slider
        aria-label={ariaLabel}
        min={min}
        max={max}
        step={step}
        value={[Math.min(max, Math.max(min, value))]}
        onValueChange={(v) => onChange(v[0])}
      />
    </div>
  );
}

export function Seg<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label?: React.ReactNode;
  options: { value: T; label: React.ReactNode }[];
  value: T | null;
  onChange: (v: T) => void;
}) {
  return (
    <div>
      {label && <div className="mb-1 text-[15px]">{label}</div>}
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <Button
            key={String(o.value)}
            variant="pill"
            size="sm"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
          >
            <span>{o.label}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}

export function Toggles<K extends string>({
  items,
  value,
  onChange,
}: {
  items: { key: K; label: React.ReactNode }[];
  value: Record<K, boolean>;
  onChange: (k: K, on: boolean) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((it) => (
        <Button
          key={it.key}
          variant="toggle"
          size="sm"
          aria-pressed={value[it.key]}
          onClick={() => onChange(it.key, !value[it.key])}
        >
          <span>{it.label}</span>
        </Button>
      ))}
    </div>
  );
}

export function Readout({
  cells,
  cols = 3,
}: {
  cells: { label: React.ReactNode; value: string; tone?: "red" | "blue" }[];
  cols?: 2 | 3;
}) {
  return (
    <div
      className={cn(
        "grid gap-x-3 gap-y-2 rounded-lg bg-panel p-3",
        cols === 3 ? "grid-cols-3" : "grid-cols-2",
      )}
    >
      {cells.map((c, i) => (
        <div key={i} className="grid">
          <span className="text-[13px] text-muted-foreground">{c.label}</span>
          <b
            className={cn(
              "whitespace-nowrap text-[17px] tabular-nums",
              c.tone === "red" && "text-carmine",
              c.tone === "blue" && "text-prussian",
            )}
          >
            {c.value}
          </b>
        </div>
      ))}
    </div>
  );
}

/** Scroll a simulation into view if it is mostly off-screen. */
export function bringIntoView(el: HTMLElement | null) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (r.top < -40 || r.top > window.innerHeight * 0.4) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
}
