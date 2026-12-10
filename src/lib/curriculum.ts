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
  id: "rjb" | "ial" | "chem" | "math" | "bio" | "geo";
  subject: "物理" | "化学" | "数学" | "生物" | "地理";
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
  subject: "物理",
  title: "高中物理（人教版 2019）",
  short: "人教版",
  blurb: "必修三册加选择性必修三册，每章一个能动手的实验，加先猜后验和分步提示例题。",
  books: [
    rjbBook("bx1", "必修第一册", 0, [
      ["运动的描述", "小车与 x–t、v–t 图像同步", "yundong"],
      ["匀变速直线运动的研究", "打点计时器纸带分析", "yunbiansu"],
      ["相互作用——力", "拖动力的平行四边形、斜面分解", "li"],
      ["运动和力的关系", "拉箱子与电梯超重失重", "niudun"],
    ]),
    rjbBook("bx2", "必修第二册", 4, [
      ["抛体运动", "平抛发射器", "pingpao"],
      ["圆周运动", "转盘甩出与汽车过桥", "yuanzhou"],
      ["万有引力与宇宙航行", "牛顿大炮与卫星对比", "wanyou"],
      ["机械能守恒定律", "轨道滑块与能量条", "jixieneng"],
    ]),
    rjbBook("bx3", "必修第三册", 8, [
      ["静电场及其应用", "电场线与试探电荷", "jingdian"],
      ["静电场中的能量", "示波管里的电子偏转", "dianshi"],
      ["电路及其应用", "可接线的电路板", "dianlu"],
      ["电能 能量守恒定律", "闭合电路的 U–I 图像", "dianneng"],
      ["电磁感应与电磁波初步", "磁铁插拔线圈", "cichang"],
    ]),
    rjbBook("xb1", "选择性必修第一册", 0, [
      ["动量守恒定律", "气垫导轨碰撞实验台", "dongliang"],
      ["机械振动", "弹簧振子、单摆与共振", "zhendong"],
      ["机械波", "波形图与振动图联动、水波槽", "jixiebo"],
      ["光", "折射、全反射、双缝与偏振", "guang"],
    ]),
    rjbBook("xb2", "选择性必修第二册", 0, [
      ["安培力与洛伦兹力", "磁场中的粒子轨迹", "anpei"],
      ["电磁感应", "导体棒切割磁感线", "dianci"],
      ["交变电流", "发电机、变压器与输电", "jiaobian"],
      ["电磁振荡与电磁波", "LC 振荡电路", "zhendang"],
      ["传感器", "光控路灯与温度报警", "chuanganqi"],
    ]),
    rjbBook("xb3", "选择性必修第三册", 0, [
      ["分子动理论", "布朗运动与速率分布", "fenzi"],
      ["气体、固体和液体", "推活塞的气体分子", "qiti"],
      ["热力学定律", "p–V 图与 ΔU = Q + W", "relixue"],
      ["原子结构和波粒二象性", "光电效应与氢原子能级", "yuanzi"],
      ["原子核", "半衰期与三种射线", "yuanzihe"],
    ]),
    {
      id: "wl-gk",
      title: "高考大题专题",
      chapters: [
        { no: "专题一", title: "运动与力（多过程）", interactive: "斜面滑下、水平面减速、推回再冲上斜面：v–t 图逐段画", slug: "gk-li" },
        { no: "专题二", title: "抛体与圆周", interactive: "半圆轨道：恰好过顶、半路脱轨与平抛落点", slug: "gk-quxian" },
        { no: "专题三", title: "能量与动量", interactive: "曲面滑下再碰撞：能量条看弹性与完全非弹性", slug: "gk-dongliang" },
        { no: "专题四", title: "带电粒子在电场和磁场中", interactive: "质谱仪：加速、偏转半周，按比荷分开离子", slug: "gk-lizi" },
        { no: "专题五", title: "电磁感应中的导体棒", interactive: "恒力拉到最大速度再撤力：q 是 I–t 图的面积", slug: "gk-ganying" },
        { no: "专题六", title: "热学中的气体", interactive: "加热推活塞、加重物压回：p–V 图上的路径", slug: "gk-qiti" },
      ],
    },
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
  subject: "物理",
  title: "Edexcel IAL Physics（AS）",
  short: "IAL",
  blurb: "Student Book 1 的四个 Topic。中文讲解配英文术语，练习题用英文，和考试一样。",
  books: [
    ialBook("1a", "1A 运动", "Motion", [
      ["1A.1", "Velocity and acceleration", "速度与加速度", "跑道上的路程与位移", "1a-1"],
      ["1A.2", "Motion graphs", "运动图像", "小车与 s–t、v–t 图同步", "1a-2"],
      ["1A.3", "Adding forces", "力的合成", "拖动两个力，看合力", "1a-3"],
      ["1A.4", "Moments", "力矩", "支点木板与重心", "1a-4"],
      ["1A.5", "Newton’s laws of motion", "牛顿运动定律", "拉箱子与电梯读数", "1a-5"],
      ["1A.6", "Kinematics equations", "运动学公式", "suvat 与 v–t 图、选公式", "1a-6"],
      ["1A.7", "Resolving vectors", "矢量分解", "斜面上分解重量", "1a-7"],
      ["1A.8", "Projectiles", "抛体运动", "斜抛发射器", "1a-8"],
    ]),
    ialBook("1bc", "1B 能量 · 1C 动量", "Energy · Momentum", [
      ["1B.1", "Gravitational potential and kinetic energies", "重力势能与动能", "滑道上的能量条", "1b-1"],
      ["1B.2", "Work and power", "功与功率", "拉箱子做功", "1b-2"],
      ["1C.1", "Momentum", "动量", "动量矢量", "1c-1"],
      ["1C.2", "Conservation of linear momentum", "动量守恒", "气垫导轨碰撞", "1c-2"],
    ]),
    ialBook("2", "2 材料", "Materials", [
      ["2A.1", "Fluids, density and upthrust", "流体、密度与浮力", "沉浮实验", "2a-1"],
      ["2A.2", "Fluid movement", "流体运动", "层流与湍流", "2a-2"],
      ["2A.3", "Viscosity", "黏度", "落球法测黏度", "2a-3"],
      ["2A.4", "Terminal velocity", "收尾速度", "下落小球的 v–t 图", "2a-4"],
      ["2B.1", "Hooke’s law", "胡克定律", "弹簧拉伸实验", "2b-1"],
      ["2B.2", "Stress, strain and the Young modulus", "应力、应变与杨氏模量", "拉伸金属丝", "2b-2"],
      ["2B.3", "Stress–strain graphs", "应力–应变图", "不同材料的曲线对比", "2b-3"],
    ]),
    ialBook("3", "3 波与光的粒子性", "Waves and the particle nature of light", [
      ["3A", "Basic waves · Wave types", "波的基础与类型", "横波与纵波", "3a"],
      ["3B.1", "Wave phase and superposition", "相位与叠加", "两列波叠加", "3b-1"],
      ["3B.2", "Stationary waves", "驻波", "弦上的驻波", "3b-2"],
      ["3B.3", "Diffraction", "衍射", "缝宽与衍射", "3b-3"],
      ["3B.4", "Wave interference", "干涉", "双缝干涉", "3b-4"],
      ["3C", "Refraction · TIR · Polarisation", "折射、全反射与偏振", "光线追踪台", "3c"],
      ["3D", "Quantum physics", "量子物理", "光电效应与能级", "3d"],
    ]),
    ialBook("4", "4 电路", "Electric circuits", [
      ["4A.1", "Electric current", "电流", "电荷流动", "4a-1"],
      ["4A.2", "Electrical energy transfer", "电能转移", "电压与做功", "4a-2"],
      ["4A.3", "Current and voltage relationships", "I–V 特性", "元件的 I–V 曲线", "4a-3"],
      ["4A.4", "Resistivity", "电阻率", "改变导线长度", "4a-4"],
      ["4A.5", "Conduction and resistance", "导电与电阻", "载流子漂移", "4a-5"],
      ["4A.6", "Semiconductors", "半导体", "热敏与光敏电阻", "4a-6"],
      ["4B", "Complete electrical circuits", "完整电路", "可接线的电路板", "4b"],
    ]),
  ],
};

export const CHEM: Course = {
  id: "chem",
  subject: "化学",
  title: "高中化学（人教版 2019）",
  short: "化学",
  blurb: "必修两册加选择性必修三册。分子、反应和平衡都做成能拖、能调的模拟，结构和物理课一样。",
  books: [
    rjbBook("hx-bx1", "必修第一册", 0, [
      ["物质及其变化", "导电性实验与离子反应", "lizi"],
      ["海水中的重要元素——钠和氯", "物质的量换算与配制溶液", "wuzhiliang"],
      ["铁 金属材料", "Fe²⁺ 与 Fe³⁺ 的转化与检验", "tie"],
      ["物质结构 元素周期律", "可点击的元素周期表", "zhouqibiao"],
    ]),
    rjbBook("hx-bx2", "必修第二册", 4, [
      ["化工生产中的重要非金属元素", "价类二维图与倒扣试管", "liudan"],
      ["化学反应与能量", "动手搭原电池", "yuandianchi"],
      ["有机化合物", "可旋转的分子模型", "youji"],
      ["化学与可持续发展", "金属活动性与冶炼方法", "yelian"],
    ]),
    rjbBook("hx-xb1", "选择性必修 1 化学反应原理", 0, [
      ["化学反应的热效应", "能量图与盖斯定律", "rexiaoying"],
      ["化学反应速率与化学平衡", "勒夏特列：平衡移动模拟", "pingheng"],
      ["水溶液中的离子反应与平衡", "酸碱滴定 pH 曲线", "diding"],
      ["化学反应与电能", "电解池与电镀", "dianjie"],
    ]),
    rjbBook("hx-xb2", "选择性必修 2 物质结构与性质", 0, [
      ["原子结构与性质", "电子排布与轨道", "dianzipaibu"],
      ["分子结构与性质", "VSEPR 分子构型（三维）", "vsepr"],
      ["晶体结构与性质", "晶胞与均摊法（三维）", "jingbao"],
    ]),
    rjbBook("hx-xb3", "选择性必修 3 有机化学基础", 0, [
      ["有机化合物的结构特点与研究方法", "同分异构体与核磁氢谱", "tongfenyigou"],
      ["烃", "烃的性质对比实验", "ting"],
      ["烃的衍生物", "官能团转化图与鉴别实验", "guannengtuan"],
      ["生物大分子", "动手连肽链：脱水缩合", "shengwu"],
      ["合成高分子", "加聚与缩聚动画", "gaofenzi"],
    ]),
    {
      id: "hx-gk",
      title: "高考大题专题",
      chapters: [
        { no: "专题一", title: "化学反应原理综合", interactive: "三段式自动填表：平衡常数、转化率与压强", slug: "gk-yuanli" },
        { no: "专题二", title: "化工工艺流程", interactive: "lg c–pH 图：调 pH 分步沉淀", slug: "gk-liucheng" },
        { no: "专题三", title: "化学实验与滴定", interactive: "KMnO₄ 滴定与误差分析", slug: "gk-shiyan" },
        { no: "专题四", title: "有机合成与推断", interactive: "苯环同分异构体枚举与核磁氢谱", slug: "gk-youji" },
      ],
    },
  ],
};

export const MATH: Course = {
  id: "math",
  subject: "数学",
  title: "高中数学（人教 A 版 2019）",
  short: "数学",
  blurb: "必修两册加选择性必修三册，覆盖高一到高三。函数、图形和概率都能拖动、调节，看着它变，再做只给提示的练习。",
  books: [
    rjbBook("sx-bx1", "必修第一册", 0, [
      ["集合与常用逻辑用语", "韦恩图与数轴上的集合运算", "jihe"],
      ["一元二次函数、方程和不等式", "抛物线、判别式与不等式解集", "erci"],
      ["函数的概念与性质", "函数图像变换、单调性与奇偶性", "hanshu"],
      ["指数函数与对数函数", "指数与对数图像、二分法", "zhishu"],
      ["三角函数", "单位圆与 y = A sin(ωx + φ)", "sanjiao"],
    ]),
    rjbBook("sx-bx2", "必修第二册", 5, [
      ["平面向量及其应用", "拖动向量：加减、数量积与投影", "xiangliang"],
      ["复数", "复平面上的乘法：伸缩与旋转", "fushu"],
      ["立体几何初步", "可旋转的几何体与表面积、体积", "liti"],
      ["统计", "频率分布直方图与百分位数", "tongji"],
      ["概率", "掷骰子：频率与概率", "gailv"],
    ]),
    rjbBook("sx-xb1", "选择性必修第一册", 0, [
      ["空间向量与立体几何", "正方体中的坐标、夹角与距离", "kongjian"],
      ["直线和圆的方程", "拖动直线与圆：位置关系和弦长", "zhixianyuan"],
      ["圆锥曲线的方程", "椭圆、双曲线、抛物线的定义", "yuanzhui"],
    ]),
    rjbBook("sx-xb2", "选择性必修第二册", 3, [
      ["数列", "等差与等比数列的项和前 n 项和", "shulie"],
      ["一元函数的导数及其应用", "割线变切线、单调性与极值", "daoshu"],
    ]),
    rjbBook("sx-xb3", "选择性必修第三册", 5, [
      ["计数原理", "排列组合与杨辉三角", "jishu"],
      ["随机变量及其分布", "二项分布、超几何分布与正态分布", "fenbu"],
      ["成对数据的统计分析", "散点图、回归直线与独立性检验", "huigui"],
    ]),
    {
      id: "sx-gk",
      title: "高考大题专题",
      chapters: [
        { no: "专题一", title: "解三角形", interactive: "动点在外接圆上：周长与面积的范围", slug: "gk-jiesanjiao" },
        { no: "专题二", title: "数列", interactive: "构造等比数列与错位相减", slug: "gk-shulie" },
        { no: "专题三", title: "立体几何", interactive: "四棱锥中的线面垂直、线面角与二面角", slug: "gk-liti" },
        { no: "专题四", title: "概率统计", interactive: "两种方案的期望、方差与条件概率", slug: "gk-gailv" },
        { no: "专题五", title: "圆锥曲线", interactive: "绕焦点旋转的弦：弦长与面积最值", slug: "gk-yuanzhui" },
        { no: "专题六", title: "函数与导数", interactive: "含参讨论、恒成立与分离参数", slug: "gk-daoshu" },
      ],
    },
  ],
};

export const BIO: Course = {
  id: "bio",
  subject: "生物",
  title: "高中生物学（人教版 2019）",
  short: "生物",
  blurb: "必修两册加选择性必修三册。显微镜、质壁分离、杂交棋盘、动作电位、种群增长都做成能调、能看的模拟，结构和其他课程一样。",
  books: [
    rjbBook("sw-bx1", "必修 1 分子与细胞", 0, [
      ["走近细胞", "显微镜：换物镜、移装片、调视野", "xianweijing"],
      ["组成细胞的分子", "还原糖、脂肪、蛋白质的检测", "jiance"],
      ["细胞的基本结构", "可点击的动植物细胞结构", "xibao"],
      ["细胞的物质输入和输出", "质壁分离与复原", "zhibi"],
      ["细胞的能量供应和利用", "光照强度、CO₂ 与光合速率曲线", "guanghe"],
      ["细胞的生命历程", "有丝分裂：染色体与核 DNA 数目变化", "fenlie"],
    ]),
    rjbBook("sw-bx2", "必修 2 遗传与进化", 0, [
      ["遗传因子的发现", "杂交棋盘：分离定律与自由组合定律", "zajiao"],
      ["基因和染色体的关系", "减数分裂与伴性遗传", "jianshu"],
      ["基因的本质", "DNA 半保留复制与密度梯度离心", "fuzhi"],
      ["基因的表达", "转录与翻译：查密码子表", "biaoda"],
      ["基因突变及其他变异", "碱基替换、增添、缺失对蛋白质的影响", "tubian"],
      ["生物的进化", "自然选择下基因频率的变化", "jinhua"],
    ]),
    rjbBook("sw-xb1", "选择性必修 1 稳态与调节", 0, [
      ["人体的内环境与稳态", "血浆、组织液、淋巴液之间的物质交换", "neihuanjing"],
      ["神经调节", "动作电位与电表偏转", "shenjing"],
      ["体液调节", "血糖调节：胰岛素与胰高血糖素", "xuetang"],
      ["免疫调节", "初次免疫与二次免疫", "mianyi"],
      ["植物生命活动的调节", "生长素浓度与根、芽、茎的反应", "shengzhangsu"],
    ]),
    rjbBook("sw-xb2", "选择性必修 2 生物与环境", 0, [
      ["种群及其动态", "J 形与 S 形增长、标记重捕法", "zhongqun"],
      ["群落及其演替", "捕食与竞争的数量变化", "qunluo"],
      ["生态系统及其稳定性", "能量流动与能量金字塔", "nengliang"],
      ["人与环境", "生物富集与生态足迹", "fuji"],
    ]),
    rjbBook("sw-xb3", "选择性必修 3 生物技术与工程", 0, [
      ["发酵工程", "稀释涂布平板法计数", "tuban"],
      ["细胞工程", "植物组织培养：激素比例与分化方向", "zuzhi"],
      ["基因工程", "限制酶切割与构建重组质粒", "jiyin"],
      ["生物技术的安全性与伦理问题", "转基因、克隆与伦理：辨析题", "lunli"],
    ]),
    {
      id: "sw-gk",
      title: "高考大题专题",
      chapters: [
        { no: "专题一", title: "光合作用与细胞呼吸", interactive: "一昼夜的净光合速率与密闭容器中 CO₂ 浓度", slug: "gk-guanghe" },
        { no: "专题二", title: "遗传规律与遗传推断", interactive: "由子代比例反推基因型与基因位置", slug: "gk-yichuan" },
        { no: "专题三", title: "稳态与调节综合", interactive: "下丘脑—垂体—甲状腺轴的分级与反馈调节", slug: "gk-wentai" },
        { no: "专题四", title: "生态系统综合", interactive: "能量流动数据表：同化量的分配与传递效率", slug: "gk-shengtai" },
        { no: "专题五", title: "生物技术与工程综合", interactive: "酶切电泳：判断正接、反接与自身环化", slug: "gk-jishu" },
      ],
    },
  ],
};

export const GEO: Course = {
  id: "geo",
  subject: "地理",
  title: "高中地理（人教版 2019）",
  short: "地理",
  blurb: "必修两册加选择性必修三册。地震波、大气受热、水循环、太阳直射点、气压带风带都做成能拖、能看的模拟：先看现象怎么动，再算正午太阳高度、昼长、地方时这些高考常考的量。",
  books: [
    rjbBook("dl-bx1", "必修第一册", 0, [
      ["宇宙中的地球", "地震波速度与地球内部圈层、震中距估算", "yuzhou"],
      ["地球上的大气", "气温垂直分布、大气受热过程与热力环流", "daqi"],
      ["地球上的水", "水循环与城市化后的洪峰、海水温度与盐度", "shui"],
      ["地貌", "等高线地形图与剖面、喀斯特溶洞、新月形沙丘", "dimao"],
      ["植被与土壤", "气温降水与植被类型、三种土壤剖面、有机质的积累", "zhibei"],
      ["自然灾害", "台风过境的风向变化、地震预警与盲区、滑坡泥石流", "zaihai"],
    ]),
    rjbBook("dl-bx2", "必修第二册", 0, [
      ["人口", "人口增长模式、年龄金字塔与人口容量", "renkou"],
      ["乡村和城镇", "地租曲线与城市功能区、城镇化 S 形曲线", "chengzhen"],
      ["产业区位因素", "运费最低点与工业导向类型、主导区位因素", "quwei"],
      ["交通运输布局与区域发展", "运输方式的运费与距离、交通与城镇兴衰", "jiaotong"],
      ["环境与发展", "河流污染与自净、循环经济", "huanjing"],
    ]),
    rjbBook("dl-xb1", "选择性必修 1 自然地理基础", 0, [
      ["地球的运动", "太阳直射点、昼夜长短、正午太阳高度与地方时", "yundong"],
      ["地表形态的塑造", "褶皱与断层、河流地貌、岩石圈物质循环", "dixing"],
      ["大气的运动", "气压带风带的季节移动与近地面风向", "fengdai"],
      ["水的运动", "洋流分布模式、北印度洋季风洋流、厄尔尼诺与拉尼娜", "yangliu"],
      ["自然环境的整体性与差异性", "垂直带谱与雪线、理想大陆自然带分布", "zhengti"],
    ]),
    rjbBook("dl-xb2", "选择性必修 2 区域发展", 0, [
      ["区域与区域发展", "三次产业结构的演变与区域发展阶段", "quyu"],
      ["资源、环境与区域发展", "资源型城市转型的时机、草原载畜与荒漠化", "ziyuan"],
      ["城市、产业与区域发展", "产业转移的成本账、中心城市的交通圈", "chanye"],
      ["区际联系与区域协调发展", "跨流域调水的供需、流域上中下游协调", "quji"],
    ]),
    rjbBook("dl-xb3", "选择性必修 3 资源、环境与国家安全", 0, [
      ["自然环境与人类社会", "非可再生资源的储采比、可再生资源的持续利用", "chengzai"],
      ["资源安全与国家安全", "耕地与粮食自给率、石油对外依存度与战略储备", "anquan"],
      ["环境安全与国家安全", "碳排放与碳汇、海平面上升与风暴潮", "tanpaifang"],
    ]),
    {
      id: "dl-gk",
      title: "高考大题专题",
      chapters: [
        { no: "专题一", title: "地球运动的计算", interactive: "太阳在天上的路径、正午影子与楼间距、太阳能板倾角", slug: "gk-guangzhao" },
        { no: "专题二", title: "等值线与坡面过程", interactive: "一场雨后水分沿坡面的再分配与土壤差异", slug: "gk-dengzhi" },
        { no: "专题三", title: "产业区位与发展道路", interactive: "区位因素加权打分与产业转移的时机", slug: "gk-chanye" },
        { no: "专题四", title: "交通线路与工程", interactive: "铁路展线：坡度、牵引重量与平均速度", slug: "gk-zhanxian" },
        { no: "专题五", title: "干旱的成因与地质背景", interactive: "理想大陆上的干湿分布：风带、海陆位置、寒流与地形", slug: "gk-ganhan" },
      ],
    },
  ],
};

export const COURSES = [RJB, IAL, CHEM, MATH, BIO, GEO] as const;

export function getCourse(id: string): Course | undefined {
  return COURSES.find((c) => c.id === id);
}

export function readyLessons(course: Course) {
  return course.books.flatMap((b) => b.chapters.filter((c) => c.slug).map((c) => ({ book: b, chapter: c })));
}

export function chapterCount(course: Course) {
  return course.books.reduce((n, b) => n + b.chapters.length, 0);
}
