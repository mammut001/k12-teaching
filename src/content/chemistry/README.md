# 化学（人教版 2019）

化学部分自成一块，只占这几个目录，不改物理和共用文件：

| 目录 | 内容 |
| --- | --- |
| `src/app/chemistry/` | 路由：`/chemistry` 目录页、`/chemistry/<slug>` 每节课；`chemistry.css` 里是化学自己的强调色（全部限定在 `.chem` 下） |
| `src/components/chemistry/lesson/` | 化学用的通用块：章节地图、先猜后验、分步提示练习 |
| `src/components/chemistry/<topic>/` | 每节课的模型、模拟和组装（例：`equilibrium/`） |
| `src/content/chemistry/catalog.ts` | 五册章节表和每章计划的互动；有 `slug` 的章节已经上线 |

## 依赖的共用部分

- `@/components/ui/button`（shadcn Button）和 `@/lib/utils` 的 `cn`。
- shadcn 主题变量：`background`、`foreground`、`muted`、`muted-foreground`、`border`。深色模式跟随 `<html class="dark">`。
- 画布颜色运行时从 CSS 变量读，切换主题时自动重画。

## 新增一节课

1. 在 `src/components/chemistry/<topic>/` 写模型（纯函数，方便单独测数值）、模拟组件和课程组装组件。
2. 新建 `src/app/chemistry/<slug>/page.tsx`：页头、概念卡、组装组件、章节地图。
3. 在 `catalog.ts` 对应章节加上 `slug`，目录页和章节地图会自动出现“打开”。

## 以后和物理合并

`components/chemistry/lesson/` 里的先猜后验和分步提示练习，和物理的 `components/lesson/predict-quiz`、`step-practice` 做的是同一件事。等物理那边的接口稳定，可以把化学换成共用组件，再删掉这里的副本。

## 化学平衡这节的数值

- 反应 2NO₂ ⇌ N₂O₄，Δ*H* ≈ −57 kJ·mol⁻¹，25 ℃ 时 *K*c ≈ 167 L·mol⁻¹，温度用范特霍夫方程换算。
- 真实反应极快就能达到平衡，模拟把速率常数放慢了；逆反应活化能取 60 kJ·mol⁻¹（正反应 3 kJ·mol⁻¹），所以升温时两个方向都变快、逆向更快。
- 模型在 `equilibrium/model.ts`，平衡浓度用一元二次方程直接解，动力学用自适应步长积分。
