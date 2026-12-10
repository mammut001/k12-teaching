import type { Metadata } from "next";
import "./chemistry.css";

export const metadata: Metadata = {
  title: {
    default: "高中化学 互动讲义",
    template: "%s · 高中化学 互动讲义",
  },
  description: "按人教版（2019）高中化学五册编排的互动讲义：每章一个能动手的模拟，加先猜后验和分步提示练习。",
};

export default function ChemistryLayout({ children }: LayoutProps<"/chemistry">) {
  return <div className="chem bg-background text-foreground">{children}</div>;
}
