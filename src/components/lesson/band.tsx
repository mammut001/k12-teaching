import * as React from "react";

import { cn } from "@/lib/utils";

/** Full-width band with the page gutter; content sits in a 1240px column. */
export function Band({
  className,
  inner,
  children,
  ruled,
  ...props
}: React.ComponentProps<"section"> & { inner?: string; ruled?: boolean }) {
  return (
    <section
      className={cn("px-[max(5vw,16px)] py-[clamp(28px,4vw,56px)]", ruled && "border-t", className)}
      {...props}
    >
      <div className={cn("mx-auto max-w-[1240px]", inner)}>{children}</div>
    </section>
  );
}

export function BandTitle({ title, sub }: { title: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <>
      <h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">{title}</h2>
      {sub && <p className="mt-2 max-w-[46em] text-muted-foreground">{sub}</p>}
    </>
  );
}
