"use client";

import { Button } from "@/components/ui/button";

export function PrintButton({ label = "打印 / 存为 PDF" }: { label?: string }) {
  return (
    <Button variant="fire" onClick={() => window.print()}>
      {label}
    </Button>
  );
}
