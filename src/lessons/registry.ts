import type { ComponentType } from "react";

import Ial1A1Lesson from "./ial/1a-1";
import PingpaoLesson from "./rjb/pingpao";

/** Every built lesson, keyed by course id and chapter slug (see lib/curriculum.ts). */
export const LESSONS: Record<string, Record<string, { title: string; description: string; Component: ComponentType }>> = {
  rjb: {
    pingpao: {
      title: "平抛运动",
      description: "人教版必修第二册第五章：拖动初速度和高度发射小球，看频闪点、分运动和速度分解，做先猜后验和分步提示例题。",
      Component: PingpaoLesson,
    },
  },
  ial: {
    "1a-1": {
      title: "1A.1 速度与加速度",
      description: "Edexcel IAL Physics 1A.1 Velocity and acceleration：在 400 m 跑道上对比路程与位移、速率与速度，弯道上的加速度，英文考试风格练习。",
      Component: Ial1A1Lesson,
    },
  },
};
