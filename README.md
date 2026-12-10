# K12 互动讲义

一个网站，三套课程：高中物理（人教版 2019）、Edexcel IAL Physics、高中化学（人教版 2019）。物理和化学共用同一套组件和页面结构。每一节都有三样东西：

1. **一个能动手的模拟**：canvas 绘制，拖滑块、按按钮，读数区实时更新。
2. **先猜后验**：先选答案，再让模拟跳到对应的实验场景。
3. **分步提示练习**：参数化题目，答案用公式精确算出；每问三级提示，答错时诊断错在哪一步，答对或提示用完才给解析。

## 技术栈

- Next.js 16（App Router，Cache Components）+ React 19 + TypeScript
- Tailwind CSS v4 + shadcn/ui 风格组件（`src/components/ui`，`components.json` 已配好，可继续 `npx shadcn add`）
- next-themes 深浅色主题
- 全部页面静态预渲染，可直接部署到 Vercel

## 目录结构

```
src/
  app/
    page.tsx                  首页
    [course]/page.tsx         课程目录（/rjb 物理、/ial 物理、/chem 化学）
    [course]/[lesson]/page.tsx  课程页（/rjb/pingpao、/ial/1a-1、/chem/<slug>）
  components/
    ui/                       shadcn 组件
    lesson/                   通用课程组件
      step-practice.tsx       分步提示练习引擎
      predict-quiz.tsx        先猜后验
      use-canvas.ts           画布尺寸、主题配色、绘图工具
      controls.tsx            滑块、分段按钮、开关、读数区
      chapter-map.tsx         章节地图
  lessons/
    registry.ts               已上线课程的注册表
    rjb/pingpao/              物理：平抛运动
    ial/1a-1/                 物理：IAL 1A.1 Velocity and acceleration
    chem/                     化学课程放这里
  lib/curriculum.ts           三套课程的完整目录（RJB、IAL、CHEM）
```

## 新增一节课（物理、化学相同）

课程 id：人教版物理 `rjb`，IAL 物理 `ial`，人教版化学 `chem`。

1. 在 `src/lessons/<course>/<slug>/` 写课程组件（参考 `rjb/pingpao`），复用 `src/components/lesson/` 里的模拟画布、先猜后验和分步提示练习。
2. 在 `src/lessons/registry.ts` 注册。
3. 在 `src/lib/curriculum.ts` 对应章节加上 `slug`，目录页会自动标成“可以学”并加链接。

## 本地开发

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # 生产构建
```

## 部署

在 Vercel 导入这个 GitHub 仓库即可，框架自动识别为 Next.js，不需要额外配置。

## 版权说明

讲解、图示和练习题均为原创。章节顺序参照人教版（2019）教材和 Pearson Edexcel IAL Physics Student Book 1，未收录教材原文或图片。
