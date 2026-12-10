import type { ComponentType } from "react";

import PinghengLesson from "./chem/pingheng";
import Ial1A1Lesson from "./ial/1a-1";
import LiLesson from "./rjb/li";
import NiudunLesson from "./rjb/niudun";
import PingpaoLesson from "./rjb/pingpao";
import YunbiansuLesson from "./rjb/yunbiansu";
import YundongLesson from "./rjb/yundong";

/** Every built lesson, keyed by course id and chapter slug (see lib/curriculum.ts). */
export const LESSONS: Record<string, Record<string, { title: string; description: string; Component: ComponentType }>> = {
  rjb: {
    yundong: {
      title: "运动的描述",
      description: "人教版必修第一册第一章：小车运动与 x–t、v–t 图像同步，割线与切线、平均速度与瞬时速度、位移与路程。",
      Component: YundongLesson,
    },
    yunbiansu: {
      title: "匀变速直线运动的研究",
      description: "人教版必修第一册第二章：打点计时器纸带模拟，Δx = aT²、逐差法、中间时刻速度，刹车问题分步练习。",
      Component: YunbiansuLesson,
    },
    li: {
      title: "相互作用——力",
      description: "人教版必修第一册第三章：拖动两个力看合力，斜面上分解重力与摩擦力，临界角 tanθ = μ。",
      Component: LiLesson,
    },
    niudun: {
      title: "运动和力的关系",
      description: "人教版必修第一册第四章：牛顿第二定律拉箱子模拟、电梯超重失重，已知力求运动练习。",
      Component: NiudunLesson,
    },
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
  chem: {
    pingheng: {
      title: "化学平衡的移动",
      description:
        "人教版选择性必修 1 第二章：在注射器里改变 2NO₂ ⇌ N₂O₄ 的温度、体积和浓度，同步看浓度–时间图和速率–时间图，用 Q 与 K 判断平衡移动方向。",
      Component: PinghengLesson,
    },
  },
};
