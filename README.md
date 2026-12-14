# K12 互动讲义

一个网站，六套课程：高中物理（人教版 2019）、Edexcel IAL Physics、高中化学（人教版 2019）、高中数学（人教 A 版 2019）、高中生物学（人教版 2019）、高中地理（人教版 2019），外加一个高考专区（大题专题、真题拆解、原创题库、模拟卷）。各学科共用同一套组件和页面结构。每一节都有三样东西：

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
    [course]/page.tsx         课程目录（/rjb 物理、/ial 物理、/chem 化学、/math 数学、/bio 生物、/geo 地理）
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
    math/                     数学课程
    bio/                      生物课程（_kit.ts 复用化学的画图与动画工具）
    geo/                      地理课程（_kit.tsx 另有选择题练习组件 ChoicePractice）
  lib/curriculum.ts           各课程的完整目录（RJB、IAL、CHEM、MATH、BIO）
```

## 新增一节课（各学科相同）

课程 id：人教版物理 `rjb`，IAL 物理 `ial`，人教版化学 `chem`，人教 A 版数学 `math`，人教版生物学 `bio`，人教版地理 `geo`。

1. 在 `src/lessons/<course>/<slug>/` 写课程组件（参考 `rjb/pingpao`），复用 `src/components/lesson/` 里的模拟画布、先猜后验和分步提示练习。
2. 在 `src/lessons/registry.ts` 注册。
3. 在 `src/lib/curriculum.ts` 对应章节加上 `slug`，目录页会自动标成“可以学”并加链接。

`src/proxy.ts` 按 `curriculum.ts` 里的 `slug` 判断课程网址是否存在，没有 `slug` 的课会返回 404（构建时会报错提醒）。

## 高考专区（/gaokao）

| 路由 | 文件 | 内容 |
| --- | --- | --- |
| `/gaokao` | `src/app/gaokao/page.tsx` | 总览：大题专题、真题拆解、题库、模拟卷 |
| `/gaokao/zhenti` | `src/app/gaokao/zhenti/page.tsx` | 真题拆解与仿题（数据在 `bank/zhenti.ts`） |
| `/gaokao/tiku/<id>` | `src/app/gaokao/tiku/[subject]/page.tsx` | 题库：筛选、判分、讲解、做题记录 |
| `/gaokao/moni/<id>` | `src/app/gaokao/moni/[paper]/page.tsx` | 模拟卷：计时、答题卡、自动判分、按评分标准自评、考点报告 |
| `/gaokao/moni/<id>/print` | `src/app/gaokao/moni/[paper]/print/page.tsx` | 打印版：试卷 + 另起一页的参考答案与评分标准 |
| `/gaokao/moni/<id>/jiangping` | `src/app/gaokao/moni/[paper]/jiangping/page.tsx` | 讲评：命题细目表（题型、考点、难度、命题依据）、难度与考点分布、逐题答案和讲解（`bank/review-paper.tsx`） |
| `/gaokao/cuoti` | `src/app/gaokao/cuoti/page.tsx` | 错题本：题库错题和模拟卷失分题，重做到对为止；可打印（附答案和讲解） |
| `/gaokao/zujuan` | `src/app/gaokao/zujuan/page.tsx` | 随机组卷：按学科、考点、题量抽题限时小测；组好后可复制分享链接（`?bank=…&ids=…&min=…`，见 `bank/share.ts`），打开同一链接的人做同一套题 |
| `/gaokao/yicuo` | `src/app/gaokao/yicuo/page.tsx` | 易错点清单：从讲解里自动汇总（讲解中写“易错：……”即可收录） |

大题专题仍是普通课程页（`/rjb/gk-*`、`/math/gk-*`、`/chem/gk-*`），在 `curriculum.ts` 的 `wl-gk`、`sx-gk`、`hx-gk` 三本“书”里，专题页的公共组件在 `src/lessons/gaokao/kit.tsx`。

题库与模拟卷的引擎在 `src/lessons/gaokao/bank/`：

- `types.ts`：`Question`、`Part`、`Paper` 类型；`parseExpr` / `checkNum` 判数值答案（支持 `3/4`、`2√3`、`π/6`、`1.0×10^-6`、`97.3%`）。
- `tex.tsx`：题目文本里 `$…$`、`$$…$$` 用 KaTeX 排版，化学式写 `$\ce{…}$`（mhchem），`____` 显示为填空横线。数据文件用 ``String.raw`…` `` 写，反斜杠不用转义。
- `figures.tsx`：“如图”的示意图（SVG），题目里写 `fig: "<key>"`。
- `practice.tsx` 题库页，`exam.tsx` 模拟卷，`review.tsx` 错题本，`score.ts` 判分，`store.ts` 本地记录（localStorage，读写都有 try/catch）。
- `math.ts`、`chem.ts`、`physics.ts`、`bio.ts` 是题库，`math-paper-*.ts`、`chem-paper-*.ts`、`physics-paper-*.ts`、`bio-paper-*.ts` 是模拟卷，都在 `index.ts` 的 `BANKS`、`PAPERS` 里注册；注册后总览页和静态路由自动出现。物理题的示意图在 `physics-figures.tsx`，并入 `FIGS`。

- `provinces.ts`：31 个省份各考哪套卷（数学新课标Ⅰ卷 / Ⅱ卷 / 京津沪自主命题，选考科目谁命题），每行标确定程度（官方、多源一致、未确认）和来源编号；`paperTags` 从题目 `ref` 里认出参照的真题卷别。`province-ui.tsx` 是省份选择、模拟卷卡片上的卷型标签和题库的“卷型”筛选，省份只存在 localStorage（`gk-province`）。每年新的分组公布后改 `PROVINCES` 和 `SOURCES`，再跑 `npm run check:provinces`。

页面之间的互相链接都是自动算出来的，不用手写：

- 讲评页支持 `…/jiangping#r-<题目 id>` 直达并自动展开那道题；题库每题讲解后列出“模拟卷里同考点的题”（`index.ts` 的 `relatedInPapers`，按 `subject` + `topic` 匹配）。
- 真题拆解里写 `paper("math-5", "模拟卷五第 15 题：……")`，页面会按“第 N 题”换算成讲评页的题目链接；考场和讲评页顶部列出本卷对照的真题拆解（`zhenti.ts` 的 `zhentiFor`）。
- 讲解里写“易错：……”的句子会自动进入易错点清单和该卷讲评页的“本卷易错点”。

**加一个题库**：新建 `<学科>.ts` 导出 `Question[]`，在 `BANKS` 里加一项（`id` 就是网址里的 `/gaokao/tiku/<id>`）。**加一张模拟卷**：写一个 `Paper`（`scheme` 里设单选、多选、填空每题分值，解答题分值由各问 `pts` 相加），在 `PAPERS` 里注册。

加题库或模拟卷后，把它的 `id` 也加进 `src/lib/known-routes.ts` 的 `BANK_IDS` 或 `PAPER_IDS`；新增 `src/app` 或 `src/app/gaokao` 下的页面文件夹时，同样加进 `STATIC_TOP` 或 `GAOKAO_STATIC`。漏加时 `npm run build` 会报错并指出要加什么。这张表给 `src/proxy.ts` 用：不存在的课程、题库、模拟卷网址在渲染前就返回真正的 404（开启 Cache Components 后，页面里的 `notFound()` 只能在已发出 200 之后渲染“找不到”）。

出题规矩：

1. 真题只标出处和考点，不转载原文；`kind` 只用“原创”或“改编”，`ref` 写清楚参照的是哪类题型、哪年哪卷的哪个位置。
2. 每个数值答案都用程序复算；解答题每一问 `steps` 的分值之和必须等于该问 `pts`。
3. 讲解写“为什么”和最常丢分的地方，并用 `lesson` 链接回对应的课或专题。
4. `npm run check:integrity` 检查题库、模拟卷和真题拆解：选择题下标、填空 `ansText` 能否被 `checkNum` 接受、解答题各步分值之和、图和课文链接、题目 `id` 是否重复、真题链接是否指向存在的题。`npm run build` 在生成高考页面时跑同一套检查，数据有问题会构建失败。GitHub Actions 在 push 和 pull request 上跑这条命令。`npm run check:integrity:fixtures` 用内存里的坏数据确认每条规则都会报错。

## 报错按钮和质量抽查

- **报错按钮**：题库、模拟卷讲评、错题本里每道题（题号那一行末尾）和每个课程页底部都有“报错”链接，打开一个预填好的反馈表单。表单地址从环境变量 `NEXT_PUBLIC_FEEDBACK_URL` 读（构建时写进页面，改了要重新部署）；没设或为空时不显示任何报错按钮。默认在地址后面加 `id`（题目 id，课程页是 `lesson:<课程>/<slug>`）、`page`（页面网址）、`subject`（学科）三个参数；如果表单要用自己的字段名预填，在地址里写 `{id}`、`{page}`、`{subject}`，会被替换成对应的值。表单要选大陆不用登录就能填的。
- **检查报错按钮**：`NEXT_PUBLIC_FEEDBACK_URL=https://example.com/form npm run build && npm run check:report` 统计构建出的页面里每道题、每个课程页是否各有一个报错按钮、链接是否带上了预填参数；不设变量构建后用 `npm run check:report -- --expect-none` 确认一个按钮都没有。
- **质量抽查样本**：`npm run review-sample` 用固定种子每科抽 20 道题和 3 个人教版课程页，写进 `docs/review-sample.md`，留出“审核人、结论、问题”三列给老师填；`npm run review-sample -- --check` 确认文件和当前数据一致。

## 协作约定

- 物理（`rjb`、`ial`、物理高考专题）和化学、数学由两个会话分别维护，都直接提交到 `main`，推送前先 `git pull --rebase origin main`。
- 提交作者统一为 `mammut001 <dongpei110@gmail.com>`，不加 `Co-Authored-By`。
- 共用文件（`src/app/page.tsx`、`src/components/site-header.tsx`、`src/app/gaokao/page.tsx`、`src/lessons/registry.ts`、`src/lib/curriculum.ts`）改动尽量小，只增加自己学科的条目。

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
