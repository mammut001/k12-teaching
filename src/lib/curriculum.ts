export type Chapter = {
  /** Number shown before the title, e.g. "第五章" or "1A.1". */
  no: string;
  title: string;
  en?: string;
  /** The planned (or built) interactive for this chapter. */
  interactive: string;
  /** Set when the lesson page exists: /{course}/{slug}. */
  slug?: string;
};

export type Book = { id: string; title: string; en?: string; chapters: Chapter[] };

export type Course = {
  id: "rjb" | "ial";
  title: string;
  short: string;
  blurb: string;
  books: Book[];
};

const CN = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三"];
const zh = (i: number) => `第${CN[i]}章`;

type Raw = [string, string, string?];
function rjbBook(id: string, title: string, start: number, list: Raw[]): Book {
  return {
    id,
    title,
    chapters: list.map(([t, inter, slug], i) => ({ no: zh(start + i), title: t, interactive: inter, slug })),
  };
}

export const RJB: Course = {
  id: "rjb",
  title: "高中物理（人教版 2019）",
  short: "人教版",
  blurb: "必修三册加选择性必修三册，每章一个能动手的实验，加先猜后验和分步提示例题。",
  books: [
    rjbBook("bx1", "必修第一册", 0, [
      ["运动的描述", "位移、速度图像同步绘制"],
      ["匀变速直线运动的研究", "打点计时器纸带分析"],
      ["相互作用——力", "拖动力的平行四边形"],
      ["运动和力的关系", "斜面与传送带受力分析"],
    ]),
    rjbBook("bx2", "必修第二册", 4, [
      ["抛体运动", "平抛发射器", "pingpao"],
      ["圆周运动", "转盘与向心力"],
      ["万有引力与宇宙航行", "卫星轨道与变轨"],
      ["机械能守恒定律", "过山车能量条"],
    ]),
    rjbBook("bx3", "必修第三册", 8, [
      ["静电场及其应用", "电场线与试探电荷"],
      ["静电场中的能量", "等势面与带电粒子偏转"],
      ["电路及其应用", "可接线的电路板"],
      ["电能 能量守恒定律", "闭合电路的 U–I 图像"],
      ["电磁感应与电磁波初步", "磁通量变化与感应电流"],
    ]),
    rjbBook("xb1", "选择性必修第一册", 0, [
      ["动量守恒定律", "碰撞实验台"],
      ["机械振动", "弹簧振子与单摆"],
      ["机械波", "波形图与振动图联动"],
      ["光", "折射与全反射"],
    ]),
    rjbBook("xb2", "选择性必修第二册", 0, [
      ["安培力与洛伦兹力", "磁场中的粒子轨迹"],
      ["电磁感应", "导体棒切割磁感线"],
      ["交变电流", "发电机与变压器"],
      ["电磁振荡与电磁波", "LC 振荡电路"],
      ["传感器", "动手搭传感器电路"],
    ]),
    rjbBook("xb3", "选择性必修第三册", 0, [
      ["分子动理论", "布朗运动"],
      ["气体、固体和液体", "气体状态与 p–V 图"],
      ["热力学定律", "热机循环"],
      ["原子结构和波粒二象性", "光电效应实验"],
      ["原子核", "衰变与半衰期"],
    ]),
  ],
};

type RawIal = [string, string, string, string, string?];
function ialBook(id: string, title: string, en: string, list: RawIal[]): Book {
  return {
    id,
    title,
    en,
    chapters: list.map(([no, e, t, inter, slug]) => ({ no, en: e, title: t, interactive: inter, slug })),
  };
}

export const IAL: Course = {
  id: "ial",
  title: "Edexcel IAL Physics（AS）",
  short: "IAL",
  blurb: "Student Book 1 的四个 Topic。中文讲解配英文术语，练习题用英文，和考试一样。",
  books: [
    ialBook("1a", "1A 运动", "Motion", [
      ["1A.1", "Velocity and acceleration", "速度与加速度", "跑道上的路程与位移", "1a-1"],
      ["1A.2", "Motion graphs", "运动图像", "拖动小车，同步画 s–t 和 v–t 图"],
      ["1A.3", "Adding forces", "力的合成", "拖动两个力，看合力"],
      ["1A.4", "Moments", "力矩", "跷跷板与重心"],
      ["1A.5", "Newton’s laws of motion", "牛顿运动定律", "受力图驱动的小车"],
      ["1A.6", "Kinematics equations", "运动学公式", "suvat 求解器"],
      ["1A.7", "Resolving vectors", "矢量分解", "斜面上分解重力"],
      ["1A.8", "Projectiles", "抛体运动", "斜抛发射器"],
    ]),
    ialBook("1bc", "1B 能量 · 1C 动量", "Energy · Momentum", [
      ["1B.1", "Gravitational potential and kinetic energies", "重力势能与动能", "滑道上的能量条"],
      ["1B.2", "Work and power", "功与功率", "拉箱子做功"],
      ["1C.1", "Momentum", "动量", "动量矢量"],
      ["1C.2", "Conservation of linear momentum", "动量守恒", "气垫导轨碰撞"],
    ]),
    ialBook("2", "2 材料", "Materials", [
      ["2A.1", "Fluids, density and upthrust", "流体、密度与浮力", "沉浮实验"],
      ["2A.2", "Fluid movement", "流体运动", "层流与湍流"],
      ["2A.3", "Viscosity", "黏度", "落球法测黏度"],
      ["2A.4", "Terminal velocity", "收尾速度", "下落小球的 v–t 图"],
      ["2B.1", "Hooke’s law", "胡克定律", "弹簧拉伸实验"],
      ["2B.2", "Stress, strain and the Young modulus", "应力、应变与杨氏模量", "拉伸金属丝"],
      ["2B.3", "Stress–strain graphs", "应力–应变图", "不同材料的曲线对比"],
    ]),
    ialBook("3", "3 波与光的粒子性", "Waves and the particle nature of light", [
      ["3A", "Basic waves · Wave types", "波的基础与类型", "横波与纵波"],
      ["3B.1", "Wave phase and superposition", "相位与叠加", "两列波叠加"],
      ["3B.2", "Stationary waves", "驻波", "弦上的驻波"],
      ["3B.3", "Diffraction", "衍射", "缝宽与衍射"],
      ["3B.4", "Wave interference", "干涉", "双缝干涉"],
      ["3C", "Refraction · TIR · Polarisation", "折射、全反射与偏振", "光线追踪台"],
      ["3D", "Quantum physics", "量子物理", "光电效应与能级"],
    ]),
    ialBook("4", "4 电路", "Electric circuits", [
      ["4A.1", "Electric current", "电流", "电荷流动"],
      ["4A.2", "Electrical energy transfer", "电能转移", "电压与做功"],
      ["4A.3", "Current and voltage relationships", "I–V 特性", "元件的 I–V 曲线"],
      ["4A.4", "Resistivity", "电阻率", "改变导线长度"],
      ["4A.5", "Conduction and resistance", "导电与电阻", "载流子漂移"],
      ["4A.6", "Semiconductors", "半导体", "热敏与光敏电阻"],
      ["4B", "Complete electrical circuits", "完整电路", "可接线的电路板"],
    ]),
  ],
};

export const COURSES = [RJB, IAL] as const;

export function getCourse(id: string): Course | undefined {
  return COURSES.find((c) => c.id === id);
}

export function readyLessons(course: Course) {
  return course.books.flatMap((b) => b.chapters.filter((c) => c.slug).map((c) => ({ book: b, chapter: c })));
}

export function chapterCount(course: Course) {
  return course.books.reduce((n, b) => n + b.chapters.length, 0);
}
