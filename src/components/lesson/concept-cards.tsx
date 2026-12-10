import * as React from "react";

import { Card, CardContent, CardTitle } from "@/components/ui/card";

export type Concept = { title: React.ReactNode; en?: string; body: React.ReactNode };

export function ConceptCards({ items }: { items: Concept[] }) {
  return (
    <div className="mt-5 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,14em),1fr))]">
      {items.map((c, i) => (
        <Card key={i}>
          <CardTitle>{c.title}</CardTitle>
          {c.en && <p className="-mt-1 text-sm text-muted-foreground">{c.en}</p>}
          <CardContent className="space-y-2">{c.body}</CardContent>
        </Card>
      ))}
    </div>
  );
}

/** A formula line: larger, never wrapping, scrolls if too wide. */
export function Fx({ children }: { children: React.ReactNode }) {
  return <div className="overflow-x-auto whitespace-nowrap text-xl">{children}</div>;
}
