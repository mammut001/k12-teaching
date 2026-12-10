// 人教版（2019）普通高中教科书·化学，五册章节，以及每章计划做的互动。
// 有 slug 的章节已经做好，页面在 app/chemistry/<slug>/。

export type ChemChapter = {
  no: number;
  title: string;
  lab: string;
  slug?: string;
};

export type ChemBook = {
  id: string;
  name: string;
  sub?: string;
  chapters: ChemChapter[];
};

export const CHEM_BOOKS: ChemBook[] = [
  {
    id: "bx1",
    name: "必修第一册",
    chapters: [
      { no: 1, title: "物质及其变化", lab: "导电性实验与离子反应" },
      { no: 2, title: "海水中的重要元素——钠和氯", lab: "物质的量换算器" },
      { no: 3, title: "铁 金属材料", lab: "Fe²⁺ 与 Fe³⁺ 的转化和检验" },
      { no: 4, title: "物质结构 元素周期律", lab: "可点击的元素周期表" },
    ],
  },
  {
    id: "bx2",
    name: "必修第二册",
    chapters: [
      { no: 5, title: "化工生产中的重要非金属元素", lab: "硫、氮的价类转化图" },
      { no: 6, title: "化学反应与能量", lab: "搭一个铜锌原电池" },
      { no: 7, title: "有机化合物", lab: "甲烷、乙烯、乙醇的球棍模型" },
      { no: 8, title: "化学与可持续发展", lab: "海水提溴流程" },
    ],
  },
  {
    id: "xb1",
    name: "选择性必修 1",
    sub: "化学反应原理",
    chapters: [
      { no: 1, title: "化学反应的热效应", lab: "能量图与盖斯定律" },
      {
        no: 2,
        title: "化学反应速率与化学平衡",
        lab: "注射器里的 NO₂ ⇌ N₂O₄",
        slug: "chemical-equilibrium",
      },
      { no: 3, title: "水溶液中的离子反应与平衡", lab: "酸碱中和滴定曲线" },
      { no: 4, title: "化学反应与电能", lab: "电解池与电镀" },
    ],
  },
  {
    id: "xb2",
    name: "选择性必修 2",
    sub: "物质结构与性质",
    chapters: [
      { no: 1, title: "原子结构与性质", lab: "核外电子排布与轨道表示式" },
      { no: 2, title: "分子结构与性质", lab: "用价层电子对互斥模型预测分子构型" },
      { no: 3, title: "晶体结构与性质", lab: "晶胞与均摊法" },
    ],
  },
  {
    id: "xb3",
    name: "选择性必修 3",
    sub: "有机化学基础",
    chapters: [
      { no: 1, title: "有机化合物的结构特点与研究方法", lab: "核磁共振氢谱读图" },
      { no: 2, title: "烃", lab: "烯烃的加成反应" },
      { no: 3, title: "烃的衍生物", lab: "官能团转化地图" },
      { no: 4, title: "生物大分子", lab: "氨基酸脱水缩合" },
      { no: 5, title: "合成高分子", lab: "加聚与缩聚" },
    ],
  },
];

export const chemHref = (slug: string) => `/chemistry/${slug}`;

const CN = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
export const chapterLabel = (no: number) => `第${CN[no] ?? no}章`;
