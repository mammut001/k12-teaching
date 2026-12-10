import type { ComponentType } from "react";

import LiziLesson from "./chem/lizi";
import WzlLesson from "./chem/wuzhiliang";
import TieLesson from "./chem/tie";
import ZqbLesson from "./chem/zhouqibiao";
import LiudanLesson from "./chem/liudan";
import YdcLesson from "./chem/yuandianchi";
import YoujiLesson from "./chem/youji";
import YelianLesson from "./chem/yelian";
import RxyLesson from "./chem/rexiaoying";
import DidingLesson from "./chem/diding";
import DjLesson from "./chem/dianjie";
import DzpbLesson from "./chem/dianzipaibu";
import VseprLesson from "./chem/vsepr";
import JbLesson from "./chem/jingbao";
import TfygLesson from "./chem/tongfenyigou";
import TingLesson from "./chem/ting";
import GntLesson from "./chem/guannengtuan";
import ShengwuLesson from "./chem/shengwu";
import GaofenziLesson from "./chem/gaofenzi";
import JiheLesson from "./math/jihe";
import ErciLesson from "./math/erci";
import HanshuLesson from "./math/hanshu";
import ZhishuLesson from "./math/zhishu";
import SanjiaoLesson from "./math/sanjiao";
import XiangliangLesson from "./math/xiangliang";
import FushuLesson from "./math/fushu";
import LitiLesson from "./math/liti";
import TongjiLesson from "./math/tongji";
import GailvLesson from "./math/gailv";
import KongjianLesson from "./math/kongjian";
import ZhixianyuanLesson from "./math/zhixianyuan";
import YuanzhuiLesson from "./math/yuanzhui";
import ShulieLesson from "./math/shulie";
import DaoshuLesson from "./math/daoshu";
import JishuLesson from "./math/jishu";
import FenbuLesson from "./math/fenbu";
import HuiguiLesson from "./math/huigui";
import GkJiesanjiao from "./math/gk-jiesanjiao";
import GkShulie from "./math/gk-shulie";
import GkLiti from "./math/gk-liti";
import GkGailv from "./math/gk-gailv";
import GkYuanzhui from "./math/gk-yuanzhui";
import GkDaoshu from "./math/gk-daoshu";
import GkYuanli from "./chem/gk-yuanli";
import GkLiucheng from "./chem/gk-liucheng";
import GkShiyan from "./chem/gk-shiyan";
import GkYouji from "./chem/gk-youji";
import PinghengLesson from "./chem/pingheng";
import Ial1A1Lesson from "./ial/1a-1";
import Ial1A2Lesson from "./ial/1a-2";
import Ial1A3Lesson from "./ial/1a-3";
import Ial1A4Lesson from "./ial/1a-4";
import Ial1A5Lesson from "./ial/1a-5";
import Ial1A6Lesson from "./ial/1a-6";
import Ial1A7Lesson from "./ial/1a-7";
import Ial1A8Lesson from "./ial/1a-8";
import Ial1B1Lesson from "./ial/1b-1";
import Ial1B2Lesson from "./ial/1b-2";
import Ial1C1Lesson from "./ial/1c-1";
import Ial1C2Lesson from "./ial/1c-2";
import Ial2A1Lesson from "./ial/2a-1";
import Ial2A2Lesson from "./ial/2a-2";
import Ial2A3Lesson from "./ial/2a-3";
import Ial2A4Lesson from "./ial/2a-4";
import Ial2B1Lesson from "./ial/2b-1";
import Ial2B2Lesson from "./ial/2b-2";
import Ial2B3Lesson from "./ial/2b-3";
import Ial3ALesson from "./ial/3a";
import Ial3B1Lesson from "./ial/3b-1";
import Ial3B2Lesson from "./ial/3b-2";
import Ial3B3Lesson from "./ial/3b-3";
import Ial3B4Lesson from "./ial/3b-4";
import Ial3CLesson from "./ial/3c";
import Ial3DLesson from "./ial/3d";
import Ial4A1Lesson from "./ial/4a-1";
import Ial4A2Lesson from "./ial/4a-2";
import Ial4A3Lesson from "./ial/4a-3";
import Ial4A4Lesson from "./ial/4a-4";
import Ial4A5Lesson from "./ial/4a-5";
import Ial4A6Lesson from "./ial/4a-6";
import Ial4BLesson from "./ial/4b";
import AnpeiLesson from "./rjb/anpei";
import ChuanganqiLesson from "./rjb/chuanganqi";
import CichangLesson from "./rjb/cichang";
import DianciLesson from "./rjb/dianci";
import DianlinLesson from "./rjb/dianlu";
import DiannengLesson from "./rjb/dianneng";
import DianshiLesson from "./rjb/dianshi";
import JingdianLesson from "./rjb/jingdian";
import DongliangLesson from "./rjb/dongliang";
import FenziLesson from "./rjb/fenzi";
import GuangLesson from "./rjb/guang";
import JixieboLesson from "./rjb/jixiebo";
import JiaobianLesson from "./rjb/jiaobian";
import JixienengLesson from "./rjb/jixieneng";
import QitiLesson from "./rjb/qiti";
import RelixueLesson from "./rjb/relixue";
import YuanziLesson from "./rjb/yuanzi";
import YuanziheLesson from "./rjb/yuanzihe";
import ZhendangLesson from "./rjb/zhendang";
import ZhendongLesson from "./rjb/zhendong";
import LiLesson from "./rjb/li";
import NiudunLesson from "./rjb/niudun";
import PingpaoLesson from "./rjb/pingpao";
import WanyouLesson from "./rjb/wanyou";
import YunbiansuLesson from "./rjb/yunbiansu";
import YuanzhouLesson from "./rjb/yuanzhou";
import YundongLesson from "./rjb/yundong";
import GkLi from "./rjb/gk-li";
import GkQuxian from "./rjb/gk-quxian";
import GkDongliang from "./rjb/gk-dongliang";
import GkLizi from "./rjb/gk-lizi";
import GkGanying from "./rjb/gk-ganying";
import GkQiti from "./rjb/gk-qiti";
import GeoYuzhouLesson from "./geo/yuzhou";
import GeoDaqiLesson from "./geo/daqi";
import GeoShuiLesson from "./geo/shui";
import GeoYundongLesson from "./geo/yundong";
import GeoFengdaiLesson from "./geo/fengdai";
import GeoDixingLesson from "./geo/dixing";
import GeoYangliuLesson from "./geo/yangliu";
import GeoZhengtiLesson from "./geo/zhengti";
import GeoDimaoLesson from "./geo/dimao";
import GeoZhibeiLesson from "./geo/zhibei";
import GeoZaihaiLesson from "./geo/zaihai";
import GeoRenkouLesson from "./geo/renkou";
import GeoChengzhenLesson from "./geo/chengzhen";
import GeoQuweiLesson from "./geo/quwei";
import GeoJiaotongLesson from "./geo/jiaotong";
import GeoHuanjingLesson from "./geo/huanjing";
import GeoQuyuLesson from "./geo/quyu";
import GeoZiyuanLesson from "./geo/ziyuan";
import GeoChanyeLesson from "./geo/chanye";
import GeoQujiLesson from "./geo/quji";
import GeoChengzaiLesson from "./geo/chengzai";
import GeoAnquanLesson from "./geo/anquan";
import GeoTanpaifangLesson from "./geo/tanpaifang";
import GeoGkGuangzhao from "./geo/gk-guangzhao";
import GeoGkDengzhi from "./geo/gk-dengzhi";
import GeoGkChanye from "./geo/gk-chanye";
import GeoGkZhanxian from "./geo/gk-zhanxian";
import GeoGkGanhan from "./geo/gk-ganhan";
import XianweijingLesson from "./bio/xianweijing";
import JianceLesson from "./bio/jiance";
import XibaoLesson from "./bio/xibao";
import ZhibiLesson from "./bio/zhibi";
import GuangheLesson from "./bio/guanghe";
import FenlieLesson from "./bio/fenlie";
import ZajiaoLesson from "./bio/zajiao";
import JianshuLesson from "./bio/jianshu";
import FuzhiLesson from "./bio/fuzhi";
import BiaodaLesson from "./bio/biaoda";
import TubianLesson from "./bio/tubian";
import JinhuaLesson from "./bio/jinhua";
import NeihuanjingLesson from "./bio/neihuanjing";
import ShenjingLesson from "./bio/shenjing";
import XuetangLesson from "./bio/xuetang";
import MianyiLesson from "./bio/mianyi";
import ShengzhangsuLesson from "./bio/shengzhangsu";
import ZhongqunLesson from "./bio/zhongqun";
import QunluoLesson from "./bio/qunluo";
import NengliangLesson from "./bio/nengliang";
import FujiLesson from "./bio/fuji";
import TubanLesson from "./bio/tuban";
import ZuzhiLesson from "./bio/zuzhi";
import JiyinLesson from "./bio/jiyin";
import LunliLesson from "./bio/lunli";
import GkGuanghe from "./bio/gk-guanghe";
import GkYichuan from "./bio/gk-yichuan";
import GkWentai from "./bio/gk-wentai";
import GkShengtai from "./bio/gk-shengtai";
import GkJishu from "./bio/gk-jishu";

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
    yuanzhou: {
      title: "圆周运动",
      description: "人教版必修第二册第六章：转盘上的物块何时被甩出，汽车过拱形桥与凹形桥，向心力分步练习。",
      Component: YuanzhouLesson,
    },
    wanyou: {
      title: "万有引力与宇宙航行",
      description: "人教版必修第二册第七章：牛顿大炮与三个宇宙速度，两颗卫星高轨低速长周期，卫星轨道参数练习。",
      Component: WanyouLesson,
    },
    jixieneng: {
      title: "机械能守恒定律",
      description: "人教版必修第二册第八章：轨道上滑动的物块与动能、势能、内能条，机械能守恒与动能定理练习。",
      Component: JixienengLesson,
    },
    jingdian: {
      title: "静电场及其应用",
      description: "人教版必修第三册第九章：拖动点电荷和试探电荷，看电场线、等势线，库仑定律与电场强度练习。",
      Component: JingdianLesson,
    },
    dianshi: {
      title: "静电场中的能量",
      description: "人教版必修第三册第十章：示波管模拟，加速电压与偏转电压怎样决定电子打在荧光屏上的位置。",
      Component: DianshiLesson,
    },
    dianlu: {
      title: "电路及其应用",
      description: "人教版必修第三册第十一章：自己接线的电路板，串联分压、并联分流，电阻定律与金属丝电阻。",
      Component: DianlinLesson,
    },
    dianneng: {
      title: "电能 能量守恒定律",
      description: "人教版必修第三册第十二章：闭合电路欧姆定律，路端电压、输出功率与电源效率，U–I 图像。",
      Component: DiannengLesson,
    },
    cichang: {
      title: "电磁感应与电磁波初步",
      description: "人教版必修第三册第十三章：磁铁插入、拔出线圈，看电流计偏转；磁通量与电磁波练习。",
      Component: CichangLesson,
    },
    dongliang: {
      title: "动量守恒定律",
      description: "人教版选择性必修第一册第一章：气垫导轨碰撞实验台，弹性与非弹性碰撞、反冲、缓冲器的 F–t 图与动量定理。",
      Component: DongliangLesson,
    },
    zhendong: {
      title: "机械振动",
      description: "人教版选择性必修第一册第二章：弹簧振子与位移–时间图像同步，单摆周期，受迫振动与共振曲线。",
      Component: ZhendongLesson,
    },
    jixiebo: {
      title: "机械波",
      description: "人教版选择性必修第一册第三章：波形图与振动图联动，横波纵波，水波槽里的干涉与衍射。",
      Component: JixieboLesson,
    },
    guang: {
      title: "光",
      description: "人教版选择性必修第一册第四章：折射与全反射、光导纤维、双缝干涉条纹、偏振片。",
      Component: GuangLesson,
    },
    anpei: {
      title: "安培力与洛伦兹力",
      description: "人教版选择性必修第二册第一章：质子在磁场中走半圆，负离子反向偏转，通电导体棒受安培力，速度选择器。",
      Component: AnpeiLesson,
    },
    dianci: {
      title: "电磁感应",
      description: "人教版选择性必修第二册第二章：导体棒在导轨上切割磁感线，匀速、松手减速、恒力拉动的 v–t 图，楞次定律与能量转化。",
      Component: DianciLesson,
    },
    jiaobian: {
      title: "交变电流",
      description: "人教版选择性必修第二册第三章：转动线圈的 e–t 图与中性面，变压器匝数比，高压输电减少损耗。",
      Component: JiaobianLesson,
    },
    zhendang: {
      title: "电磁振荡与电磁波",
      description: "人教版选择性必修第二册第四章：LC 振荡中电荷量与电流的图像、电场能与磁场能转化，调谐与电磁波波长。",
      Component: ZhendangLesson,
    },
    chuanganqi: {
      title: "传感器",
      description: "人教版选择性必修第二册第五章：光敏电阻做光控路灯、热敏电阻做温度报警，调节动作点，金属热电阻。",
      Component: ChuanganqiLesson,
    },
    fenzi: {
      title: "分子动理论",
      description: "人教版选择性必修第三册第一章：布朗运动模拟（可显示液体分子），分子速率分布，油膜法估测分子大小。",
      Component: FenziLesson,
    },
    qiti: {
      title: "气体、固体和液体",
      description: "人教版选择性必修第三册第二章：推活塞、加热，分子撞击器壁算出压强，三个气体实验定律与理想气体状态方程。",
      Component: QitiLesson,
    },
    relixue: {
      title: "热力学定律",
      description: "人教版选择性必修第三册第三章：等温、等压、等容、绝热过程的 p–V 图，ΔU = Q + W 柱状图，热机效率。",
      Component: RelixueLesson,
    },
    yuanzi: {
      title: "原子结构和波粒二象性",
      description: "人教版选择性必修第三册第四章：光电管模拟（波长、光强、遏止电压），氢原子能级跃迁与巴耳末系谱线。",
      Component: YuanziLesson,
    },
    yuanzihe: {
      title: "原子核",
      description: "人教版选择性必修第三册第五章：400 个原子核的随机衰变与半衰期，α、β、γ 射线的穿透与磁场偏转，核能。",
      Component: YuanziheLesson,
    },
    "gk-li": {
      title: "高考专题一：运动与力（多过程）",
      description: "人教版物理高考大题专题：斜面＋水平面多过程计算题。真题出处、从课本例题走上去的四级台阶、v–t 图逐段动画、按得分点批改、原创练习。",
      Component: GkLi,
    },
    "gk-quxian": {
      title: "高考专题二：抛体与圆周",
      description: "人教版物理高考大题专题：竖直半圆轨道恰好过最高点再平抛。真题出处、五级台阶、可拖初速度的轨道动画、按得分点批改、原创练习。",
      Component: GkQuxian,
    },
    "gk-dongliang": {
      title: "高考专题三：能量与动量",
      description: "人教版物理高考大题专题：曲面下滑、弹性碰撞、粗糙面滑行。真题出处（含 2025 江苏卷第 14 题）、四级台阶、能量条动画、按得分点批改、原创练习。",
      Component: GkDongliang,
    },
    "gk-lizi": {
      title: "高考专题四：带电粒子在电场和磁场中",
      description: "人教版物理高考大题专题：质谱仪，电场加速、磁场偏转、由落点求比荷。真题出处、四级台阶、多种离子同时打底片、按得分点批改、原创练习。",
      Component: GkLizi,
    },
    "gk-ganying": {
      title: "高考专题五：电磁感应中的导体棒",
      description: "人教版物理高考大题专题：恒力拉导体棒到最大速度再撤力，用动量定理求电荷量和位移、能量守恒求热量。真题出处、四级台阶、v–t 与 I–t 图、按得分点批改。",
      Component: GkGanying,
    },
    "gk-qiti": {
      title: "高考专题六：热学中的气体",
      description: "人教版物理高考大题专题：汽缸＋活塞，受力平衡求压强、气体实验定律、热力学第一定律。真题出处、四级台阶、p–V 图动画、按得分点批改、原创练习。",
      Component: GkQiti,
    },
  },
  ial: {
    "1a-1": {
      title: "1A.1 速度与加速度",
      description: "Edexcel IAL Physics 1A.1 Velocity and acceleration：在 400 m 跑道上对比路程与位移、速率与速度，弯道上的加速度，英文考试风格练习。",
      Component: Ial1A1Lesson,
    },
    "1a-2": {
      title: "1A.2 运动图像",
      description: "Edexcel IAL Physics 1A.2 Motion graphs：位移–时间图与速度–时间图同步，斜率与面积，英文考试风格练习。",
      Component: Ial1A2Lesson,
    },
    "1a-3": {
      title: "1A.3 力的合成",
      description: "Edexcel IAL Physics 1A.3 Adding forces：拖动两个力看合力，垂直力的勾股定理与方向，英文练习。",
      Component: Ial1A3Lesson,
    },
    "1a-5": {
      title: "1A.5 牛顿运动定律",
      description: "Edexcel IAL Physics 1A.5 Newton’s laws of motion：拉箱子与电梯读数模拟，ΣF = ma，第三定律，英文练习。",
      Component: Ial1A5Lesson,
    },
    "1a-7": {
      title: "1A.7 矢量分解",
      description: "Edexcel IAL Physics 1A.7 Resolving vectors：斜面上分解重量，水平与竖直分量，拉雪橇英文练习。",
      Component: Ial1A7Lesson,
    },
    "1a-4": {
      title: "1A.4 力矩",
      description: "Edexcel IAL Physics 1A.4 Moments：支点木板上挂重物，顺时针与逆时针力矩，重心，英文练习。",
      Component: Ial1A4Lesson,
    },
    "1a-6": {
      title: "1A.6 运动学公式",
      description: "Edexcel IAL Physics 1A.6 Kinematics equations：suvat 与 v–t 图，按缺少的量选公式，自由落体英文练习。",
      Component: Ial1A6Lesson,
    },
    "1a-8": {
      title: "1A.8 抛体运动",
      description: "Edexcel IAL Physics 1A.8 Projectiles：斜抛发射器，速度分解、最大高度与射程、互补角，英文练习。",
      Component: Ial1A8Lesson,
    },
    "1b-1": {
      title: "1B.1 重力势能与动能",
      description: "Edexcel IAL Physics 1B.1 GPE and KE：轨道滑块与能量条，能量守恒，摩擦生热，英文练习。",
      Component: Ial1B1Lesson,
    },
    "1b-2": {
      title: "1B.2 功与功率",
      description: "Edexcel IAL Physics 1B.2 Work and power：斜拉箱子的功 W = Fs cosθ，电动机提升重物 P = mgv，效率。",
      Component: Ial1B2Lesson,
    },
    "1c-1": {
      title: "1C.1 动量",
      description: "Edexcel IAL Physics 1C.1 Momentum：小车撞弹簧缓冲器，F–t 图的面积是冲量，F = Δp/Δt。",
      Component: Ial1C1Lesson,
    },
    "1c-2": {
      title: "1C.2 动量守恒",
      description: "Edexcel IAL Physics 1C.2 Conservation of linear momentum：气垫导轨碰撞与爆炸，动量和动能柱状图。",
      Component: Ial1C2Lesson,
    },
    "2a-1": {
      title: "2A.1 流体、密度与浮力",
      description: "Edexcel IAL Physics 2A.1：不同材料的方块放进液体，浮沉与浸入比例，弹簧秤读数 = 重力 − 浮力。",
      Component: Ial2A1Lesson,
    },
    "2a-2": {
      title: "2A.2 流体运动",
      description: "Edexcel IAL Physics 2A.2 Fluid movement：流线显示层流与湍流，球体和流线型物体对比。",
      Component: Ial2A2Lesson,
    },
    "2a-3": {
      title: "2A.3 黏度",
      description: "Edexcel IAL Physics 2A.3 Viscosity：落球法测黏度，斯托克斯定律 F = 6πηrv，温度对黏度的影响。",
      Component: Ial2A3Lesson,
    },
    "2a-4": {
      title: "2A.4 收尾速度",
      description: "Edexcel IAL Physics 2A.4 Terminal velocity：跳伞运动员 v–t 图与开伞，液体中的小球。",
      Component: Ial2A4Lesson,
    },
    "2b-1": {
      title: "2B.1 胡克定律",
      description: "Edexcel IAL Physics 2B.1 Hooke’s law：挂重物的弹簧，串联与并联，弹性限度与弹性势能。",
      Component: Ial2B1Lesson,
    },
    "2b-2": {
      title: "2B.2 应力、应变与杨氏模量",
      description: "Edexcel IAL Physics 2B.2：拉伸金属丝，应力、应变、杨氏模量的计算与实验。",
      Component: Ial2B2Lesson,
    },
    "2b-3": {
      title: "2B.3 应力–应变图",
      description: "Edexcel IAL Physics 2B.3：钢、铜、玻璃、橡胶的应力–应变曲线，屈服、颈缩、断裂与永久形变。",
      Component: Ial2B3Lesson,
    },
    "3a": {
      title: "3A 波的基础与类型",
      description: "Edexcel IAL Physics 3A Basic waves：横波与纵波，v = fλ，质点的振动图像。",
      Component: Ial3ALesson,
    },
    "3b-1": {
      title: "3B.1 相位与叠加",
      description: "Edexcel IAL Physics 3B.1 Phase and superposition：拖动相位差看合成波，脉冲相遇。",
      Component: Ial3B1Lesson,
    },
    "3b-2": {
      title: "3B.2 驻波",
      description: "Edexcel IAL Physics 3B.2 Stationary waves：弦上的谐波，波节与波腹，fₙ = nv/2L。",
      Component: Ial3B2Lesson,
    },
    "3b-3": {
      title: "3B.3 衍射",
      description: "Edexcel IAL Physics 3B.3 Diffraction：水波槽单缝衍射，衍射光栅 d sinθ = nλ。",
      Component: Ial3B3Lesson,
    },
    "3b-4": {
      title: "3B.4 干涉",
      description: "Edexcel IAL Physics 3B.4 Interference：两个相干波源，路程差与加强减弱，双缝条纹。",
      Component: Ial3B4Lesson,
    },
    "3c": {
      title: "3C 折射、全反射与偏振",
      description: "Edexcel IAL Physics 3C：斯涅尔定律、临界角与全反射、光纤、偏振片。",
      Component: Ial3CLesson,
    },
    "3d": {
      title: "3D 量子物理",
      description: "Edexcel IAL Physics 3D Quantum physics：光电效应模拟、逸出功与阈频率，氢原子能级与谱线。",
      Component: Ial3DLesson,
    },
    "4a-1": {
      title: "4A.1 电流",
      description: "Edexcel IAL Physics 4A.1 Electric current：可接线的电路板，电流 I = ΔQ/Δt，节点电流守恒，英文练习。",
      Component: Ial4A1Lesson,
    },
    "4a-2": {
      title: "4A.2 电能转移",
      description: "Edexcel IAL Physics 4A.2 Electrical energy transfer：灯泡亮度与功率，V = W/Q，P = VI = I²R = V²/R。",
      Component: Ial4A2Lesson,
    },
    "4a-3": {
      title: "4A.3 I–V 特性",
      description: "Edexcel IAL Physics 4A.3 Current and voltage relationships：电阻、灯丝、二极管的 I–V 曲线，记录读数描点。",
      Component: Ial4A3Lesson,
    },
    "4a-4": {
      title: "4A.4 电阻率",
      description: "Edexcel IAL Physics 4A.4 Resistivity：改变导线长度、直径和材料，R–L 图斜率求电阻率。",
      Component: Ial4A4Lesson,
    },
    "4a-5": {
      title: "4A.5 导电与电阻",
      description: "Edexcel IAL Physics 4A.5 Conduction and resistance：自由电子漂移动画，I = nAvq，导线变细时漂移速度变大。",
      Component: Ial4A5Lesson,
    },
    "4a-6": {
      title: "4A.6 半导体",
      description: "Edexcel IAL Physics 4A.6 Semiconductors：热敏电阻、光敏电阻放进分压电路做传感器。",
      Component: Ial4A6Lesson,
    },
    "4b": {
      title: "4B 完整电路",
      description: "Edexcel IAL Physics 4B Complete electrical circuits：自己接线的电路板，串并联、分压、e.m.f. 与内阻、功率。",
      Component: Ial4BLesson,
    },
  },
  math: {
    "gk-daoshu": {
      title: "高考专题六：函数与导数",
      description: "高考导数压轴题：含参分类讨论单调性、恒成立求参数、零点个数，直接看图与分离参数两种视角，按得分点批改与原创练习。",
      Component: GkDaoshu,
    },
    "gk-yuanzhui": {
      title: "高考专题五：圆锥曲线",
      description: "高考圆锥曲线大题：求方程、联立与韦达定理、把面积写成参数的函数求最值；旋转直线看面积变化，按得分点批改与原创练习。",
      Component: GkYuanzhui,
    },
    "gk-gailv": {
      title: "高考专题四：概率统计",
      description: "高考概率统计大题：识别二项分布、比较两种方案的期望与方差（证明）、条件概率，并排分布图、按得分点批改与原创练习。",
      Component: GkGailv,
    },
    "gk-liti": {
      title: "高考专题三：立体几何",
      description: "高考立体几何大题：几何证明线面垂直、建系求法向量与线面角、二面角，可旋转的四棱锥、按得分点批改与原创练习。",
      Component: GkLiti,
    },
    "gk-shulie": {
      title: "高考专题二：数列",
      description: "高考数列大题：构造等比数列求通项、错位相减求和，逐列对齐的动手演示，按得分点批改与原创练习。",
      Component: GkShulie,
    },
    "gk-jiesanjiao": {
      title: "高考专题一：解三角形",
      description: "高考解三角形大题：真题出处、从课本到考题的三级台阶、外接圆上的动点看周长与面积范围、按得分点批改、原创练习。",
      Component: GkJiesanjiao,
    },
    huigui: {
      title: "成对数据的统计分析",
      description: "人教 A 版选择性必修第三册第八章：拖动散点看回归直线和相关系数，列联表与 χ² 独立性检验。",
      Component: HuiguiLesson,
    },
    fenbu: {
      title: "随机变量及其分布",
      description: "人教 A 版选择性必修第三册第七章：二项分布、超几何分布的分布列与期望，正态曲线与 3σ 原则。",
      Component: FenbuLesson,
    },
    jishu: {
      title: "计数原理",
      description: "人教 A 版选择性必修第三册第六章：列出所有排列与组合，杨辉三角，二项展开式的系数。",
      Component: JishuLesson,
    },
    daoshu: {
      title: "一元函数的导数及其应用",
      description: "人教 A 版选择性必修第二册第五章：割线逼近切线，原函数与导函数同步，单调性、极值与闭区间上的最值。",
      Component: DaoshuLesson,
    },
    shulie: {
      title: "数列",
      description: "人教 A 版选择性必修第二册第四章：调首项、公差、公比，看等差与等比数列的各项和前 n 项和，Sₙ 的最值与基本量计算。",
      Component: ShulieLesson,
    },
    yuanzhui: {
      title: "圆锥曲线的方程",
      description: "人教 A 版选择性必修第一册第三章：沿椭圆、双曲线、抛物线拖动点，验证定义中的距离关系，离心率与焦点三角形。",
      Component: YuanzhuiLesson,
    },
    zhixianyuan: {
      title: "直线和圆的方程",
      description: "人教 A 版选择性必修第一册第二章：拖动直线与圆，看斜率、一般式方程、圆心到直线的距离、位置关系和弦长。",
      Component: ZhixianyuanLesson,
    },
    kongjian: {
      title: "空间向量与立体几何",
      description: "人教 A 版选择性必修第一册第一章：正方体中建立坐标系，用方向向量和法向量求异面直线所成角、线面角、点到平面的距离。",
      Component: KongjianLesson,
    },
    gailv: {
      title: "概率",
      description: "人教 A 版必修第二册第十章：掷两枚骰子看频率趋近概率，古典概型与相互独立事件。",
      Component: GailvLesson,
    },
    tongji: {
      title: "统计",
      description: "人教 A 版必修第二册第九章：频率分布直方图，平均数、中位数、百分位数的估计，偏态数据中平均数与中位数的关系。",
      Component: TongjiLesson,
    },
    liti: {
      title: "立体几何初步",
      description: "人教 A 版必修第二册第八章：可旋转的柱、锥、台、球（虚线表示看不见的棱），表面积与体积，圆锥侧面展开图。",
      Component: LitiLesson,
    },
    fushu: {
      title: "复数",
      description: "人教 A 版必修第二册第七章：复平面上的加法与乘法（模相乘、辐角相加）、共轭与模，复数的乘除运算。",
      Component: FushuLesson,
    },
    xiangliang: {
      title: "平面向量及其应用",
      description: "人教 A 版必修第二册第六章：拖动向量看加法、减法、数量积与投影，余弦定理和正弦定理解三角形。",
      Component: XiangliangLesson,
    },
    sanjiao: {
      title: "三角函数",
      description: "人教 A 版必修第一册第五章：单位圆上的正弦余弦、正弦曲线的生成，y = A sin(ωx + φ)的伸缩平移与求解析式。",
      Component: SanjiaoLesson,
    },
    zhishu: {
      title: "指数函数与对数函数",
      description: "人教 A 版必修第一册第四章：底数变化时的指数与对数图像、反函数的对称性，二分法求零点。",
      Component: ZhishuLesson,
    },
    hanshu: {
      title: "函数的概念与性质",
      description: "人教 A 版必修第一册第三章：基本函数的伸缩与平移，定义域、值域、单调性、奇偶性，二次函数在闭区间上的最值。",
      Component: HanshuLesson,
    },
    erci: {
      title: "一元二次函数、方程和不等式",
      description: "人教 A 版必修第一册第二章：调 a、b、c 看抛物线、判别式和不等式解集，由解集反求系数。",
      Component: ErciLesson,
    },
    jihe: {
      title: "集合与常用逻辑用语",
      description: "人教 A 版必修第一册第一章：韦恩图上的交集、并集、补集，数轴上的区间与充分必要条件，容斥计数。",
      Component: JiheLesson,
    },
  },
  chem: {
    "gk-youji": {
      title: "化学高考专题四：有机合成与推断",
      description: "有机合成推断大题：把性质条件翻译成基团、枚举苯环上的同分异构体、用核磁氢谱确定结构；同分异构体枚举器、按得分点批改与原创练习。",
      Component: GkYouji,
    },
    "gk-shiyan": {
      title: "化学高考专题三：实验与滴定",
      description: "定量实验大题：配溶液取样、KMnO₄ 氧化还原滴定、得失电子守恒找关系式、终点现象与误差分析；亲手滴定的模拟、按得分点批改与原创练习。",
      Component: GkShiyan,
    },
    "gk-liucheng": {
      title: "化学高考专题二：化工工艺流程",
      description: "化工流程大题：读懂流程每一步的目的，用 Ksp 计算调 pH 除杂的范围，元素守恒算产率；lg c–pH 沉淀图、按得分点批改与原创练习。",
      Component: GkLiucheng,
    },
    "gk-yuanli": {
      title: "化学高考专题一：反应原理综合",
      description: "化学反应原理大题：三段式、平衡常数、速率、压强比与 Q–K 判断，三段式自动填表，按得分点批改与原创练习。",
      Component: GkYuanli,
    },
    gaofenzi: {
      title: "加聚与缩聚",
      description: "选单体看加成聚合和缩合聚合的过程，数脱去的水；聚合度、链节与质量守恒计算。",
      Component: GaofenziLesson,
    },
    shengwu: {
      title: "氨基酸的脱水缩合",
      description: "动手连一条肽链，看肽键数、脱水数、相对分子质量和游离氨基、羧基的变化；糖类、蛋白质、核酸要点与蛋白质计算。",
      Component: ShengwuLesson,
    },
    guannengtuan: {
      title: "官能团的转化与鉴别",
      description: "以乙醇为中心的卤代烃、醇、醛、羧酸、酯转化关系图，以及用银氨溶液、新制 Cu(OH)₂、FeCl₃ 等试剂鉴别有机物。",
      Component: GntLesson,
    },
    ting: {
      title: "烃的性质对比实验",
      description: "甲烷、乙烯、乙炔、苯、甲苯与溴水、酸性 KMnO₄、氯气等试剂的反应对比，由加成的量推断分子式。",
      Component: TingLesson,
    },
    tongfenyigou: {
      title: "同分异构体与等效氢",
      description: "人教版选择性必修 3 第一章：C₄–C₆ 烷烃的碳骨架，等效氢着色和核磁共振氢谱示意，一氯代物数目；由元素分析和质谱求分子式。",
      Component: TfygLesson,
    },
    jingbao: {
      title: "晶胞与均摊法",
      description: "人教版选择性必修 2 第三章：旋转简单立方、体心立方、面心立方、NaCl、CsCl、金刚石晶胞，标出均摊份额，计算配位数和密度。",
      Component: JbLesson,
    },
    vsepr: {
      title: "分子的空间结构",
      description: "人教版选择性必修 2 第二章：用价层电子对互斥模型计算孤电子对，旋转 13 种分子和离子的三维模型，对照 VSEPR 模型与分子构型、杂化与键角。",
      Component: VseprLesson,
    },
    dianzipaibu: {
      title: "核外电子排布",
      description: "人教版选择性必修 2 第一章：拖动原子序数逐个填入电子，看构造原理、泡利原理、洪特规则和 Cr、Cu 特例；读排布式求未成对电子数等。",
      Component: DzpbLesson,
    },
    dianjie: {
      title: "电解池",
      description: "人教版选择性必修 1 第四章：电解 CuCl₂、饱和食盐水、CuSO₄、Na₂SO₄ 和电镀铜，看两极产物和溶液变化；法拉第定律与电子守恒计算。",
      Component: DjLesson,
    },
    diding: {
      title: "酸碱中和滴定",
      description: "人教版选择性必修 1 第三章：NaOH 滴定盐酸和醋酸的 pH 曲线（精确计算），突跃、半中和点和指示剂的选择；滴定过程 pH 计算。",
      Component: DidingLesson,
    },
    rexiaoying: {
      title: "化学反应的热效应",
      description: "人教版选择性必修 1 第一章：拖动活化能和反应热看能量图，催化剂的作用；用盖斯定律组合已知方程式求反应热；键能计算 ΔH。",
      Component: RxyLesson,
    },
    yelian: {
      title: "金属的冶炼",
      description: "人教版必修第二册第八章：点金属活动性顺序看电解法、热还原法、热分解法和物理方法，计算冶炼产量。",
      Component: YelianLesson,
    },
    youji: {
      title: "有机物的空间结构",
      description: "人教版必修第二册第七章：可旋转的甲烷、乙烷、乙烯、乙炔、苯、乙醇、乙酸球棍模型，看共面共线；由燃烧产物求分子式。",
      Component: YoujiLesson,
    },
    yuandianchi: {
      title: "原电池",
      description: "人教版必修第二册第六章：换电极和电解质溶液搭原电池，看电子流向、离子移动、正负极反应和得失电子守恒计算。",
      Component: YdcLesson,
    },
    liudan: {
      title: "硫和氮的转化",
      description: "人教版必修第二册第五章：硫、氮的价类二维图，点击转化看方程式与化合价变化；NO₂、NO 与 O₂ 倒扣在水中的试管实验。",
      Component: LiudanLesson,
    },
    zhouqibiao: {
      title: "元素周期表与元素周期律",
      description: "人教版必修第一册第四章：可点击的前四周期元素周期表，看原子结构、位置和化合价，原子半径与非金属性的着色。",
      Component: ZqbLesson,
    },
    tie: {
      title: "铁的价态转化",
      description: "人教版必修第一册第三章：往含铁溶液里加铁粉、铜粉、氯水、KSCN 和 NaOH，看 Fe²⁺ 与 Fe³⁺ 的转化、检验和氢氧化物颜色变化。",
      Component: TieLesson,
    },
    wuzhiliang: {
      title: "物质的量",
      description: "人教版必修第一册第二章：以物质的量为中心换算质量、粒子数、气体体积和浓度；配制一定物质的量浓度溶液的误差分析。",
      Component: WzlLesson,
    },
    lizi: {
      title: "离子反应",
      description: "人教版必修第一册第一章：导电性实验，往 Ba(OH)₂、NaOH、醋酸里逐滴加入另一种溶液，看灯泡亮暗和电导率曲线；电荷守恒分步练习。",
      Component: LiziLesson,
    },
    pingheng: {
      title: "化学平衡的移动",
      description:
        "人教版选择性必修 1 第二章：在注射器里改变 2NO₂ ⇌ N₂O₄ 的温度、体积和浓度，同步看浓度–时间图和速率–时间图，用 Q 与 K 判断平衡移动方向。",
      Component: PinghengLesson,
    },
  },
  bio: {
    "gk-jishu": {
      title: "生物高考专题五：生物技术与工程综合",
      description: "酶切电泳判断正接、反接与空载体；转基因奶牛的改编大题；电泳条带计算。",
      Component: GkJishu,
    },
    "gk-shengtai": {
      title: "生物高考专题四：生态系统综合",
      description: "同化量的分配与传递效率；黑颈鹤保护区的改编大题；能量流动数据表计算。",
      Component: GkShengtai,
    },
    "gk-wentai": {
      title: "生物高考专题三：稳态与调节综合",
      description: "下丘脑—垂体—甲状腺轴的分级与负反馈；分娩应激中神经与激素调节的改编大题；反射弧时间计算。",
      Component: GkWentai,
    },
    "gk-yichuan": {
      title: "生物高考专题二：遗传规律与遗传推断",
      description: "比例分析器由子代反推基因型、几对基因与伴性；基因产物相互作用与株高的改编大题；9:3:3:1变式计算。",
      Component: GkYichuan,
    },
    "gk-guanghe": {
      title: "生物高考专题一：光合作用与细胞呼吸",
      description: "一昼夜净光合速率与密闭容器中CO₂曲线，干旱与脱落酸的改编大题，按得分点批改；密闭容器一昼夜计算。",
      Component: GkGuanghe,
    },
    lunli: {
      title: "生物技术的安全性与伦理问题：辨析",
      description: "逐条判断转基因、克隆、设计试管婴儿、基因编辑、生物武器等说法并给出理由；附 PCR 循环计算。",
      Component: LunliLesson,
    },
    jiyin: {
      title: "基因工程：限制酶切割与重组质粒",
      description: "选择限制酶切割质粒和目的基因，判断能否构建重组质粒、是否自身环化与定向连接，用抗生素培养基筛选；工具、操作程序、PCR、蛋白质工程；酶切片段计算。",
      Component: JiyinLesson,
    },
    zuzhi: {
      title: "植物组织培养：激素比例决定生根还是生芽",
      description: "调节生长素和细胞分裂素浓度，看外植体脱分化形成愈伤组织、再分化生根或生芽；植物体细胞杂交、动物细胞培养、单克隆抗体与胚胎工程；配制培养基。",
      Component: ZuzhiLesson,
    },
    tuban: {
      title: "稀释涂布平板法计数",
      description: "梯度稀释后涂布三个平板，数菌落，找 30~300 的一组估算活菌数，看菌落重叠为何使结果偏低；传统发酵、培养基与无菌技术、发酵工程；活菌数计算。",
      Component: TubanLesson,
    },
    fuji: {
      title: "生物富集与生态足迹",
      description: "调节湖水中有害物质浓度和富集倍数，看沿食物链逐级积累；按饮食、出行、用能、消费估算生态足迹与“需要几个地球”；生物多样性保护与生态工程；富集计算。",
      Component: FujiLesson,
    },
    nengliang: {
      title: "能量流动与能量金字塔",
      description: "调节生产者固定的能量和传递效率，看各营养级的同化量与去向、粪便能量归属；能量、数量、生物量三种金字塔；至少与最多消耗生产者的计算。",
      Component: NengliangLesson,
    },
    qunluo: {
      title: "群落的种间关系：捕食、竞争与互利共生",
      description: "捕食者与被捕食者交替波动、两种草履虫竞争排斥与共存、互利共生的数量曲线，可调作用强度；群落结构、生态位与演替；样方法调查。",
      Component: QunluoLesson,
    },
    zhongqun: {
      title: "种群：J 形与 S 形增长、标记重捕法",
      description: "对比 J 形与 S 形增长曲线及增长速率，调节 r 和 K；在池塘中做标记重捕，看估算值的波动与标记物脱落的影响；种群密度与 J 形增长计算。",
      Component: ZhongqunLesson,
    },
    shengzhangsu: {
      title: "生长素浓度与根、芽、茎的反应",
      description: "拖动生长素浓度，对比根、芽、茎的反应；单侧光、横放幼苗、顶端优势三个情景标出各部位浓度；其他植物激素；探索插条生根最适浓度的预实验。",
      Component: ShengzhangsuLesson,
    },
    mianyi: {
      title: "初次免疫与二次免疫",
      description: "接种疫苗、感染或注射抗体后再次接触病原体，对比抗体曲线与病原体数量，理解二次免疫、免疫特异性、被动免疫与胸腺的作用；抗体半衰期计算。",
      Component: MianyiLesson,
    },
    xuetang: {
      title: "血糖调节：胰岛素与胰高血糖素",
      description: "安排进食、运动、注射激素，看血糖、胰岛素、胰高血糖素与肝糖原的变化，对比胰岛 B 细胞受损的患者；激素调节特点、分级与反馈调节；血液中葡萄糖的量。",
      Component: XuetangLesson,
    },
    shenjing: {
      title: "兴奋的传导与传递：电表怎么偏转",
      description: "刺激神经纤维或两个神经元，看兴奋传导、突触单向传递和电表偏转次数；记录动作电位，改变膜外 Na⁺ 浓度；用神经—肌肉标本算传导速度。",
      Component: ShenjingLesson,
    },
    neihuanjing: {
      title: "内环境：血浆、组织液与淋巴液",
      description: "毛细血管处血浆、组织液、淋巴液之间的水分交换，营养不良、过敏、淋巴管阻塞等引起组织水肿的原因；内环境理化性质与稳态；物质运输穿膜层数。",
      Component: NeihuanjingLesson,
    },
    jinhua: {
      title: "自然选择下基因频率的变化",
      description: "用教材中的桦尺蛾例子逐年推算基因型频率与基因频率，改变选择强度和环境；进化的证据、自然选择、种群与物种、协同进化。",
      Component: JinhuaLesson,
    },
    tubian: {
      title: "基因突变：碱基的替换、增添和缺失",
      description: "在基因上亲手做碱基替换、增添、缺失，看 mRNA 与多肽链的变化：同义、错义、提前终止、移码；镰状细胞贫血；染色体组与单倍体。",
      Component: TubianLesson,
    },
    biaoda: {
      title: "转录与翻译：查密码子表",
      description: "一步步看 RNA 聚合酶合成 mRNA、核糖体与 tRNA 翻译出多肽链，密码子表同步高亮；基因、mRNA 与蛋白质的数量关系。",
      Component: BiaodaLesson,
    },
    fuzhi: {
      title: "DNA 半保留复制与密度梯度离心",
      description: "按半保留、全保留、分散三种假设预测 ¹⁵N/¹⁴N 离心条带，与实验结果对比；DNA 结构与复制所需原料计算。",
      Component: FuzhiLesson,
    },
    jianshu: {
      title: "减数分裂与伴性遗传",
      description: "带基因标记的减数分裂：联会、四分体、交叉互换，同源染色体分离与非同源染色体自由组合；精子与卵细胞的形成；红绿色盲概率。",
      Component: JianshuLesson,
    },
    zajiao: {
      title: "杂交棋盘：分离定律与自由组合定律",
      description: "选亲本基因型，棋盘列出配子和后代，算出 3∶1、9∶3∶3∶1 与测交比例；做性状分离比的模拟实验；拆分法计算。",
      Component: ZajiaoLesson,
    },
    fenlie: {
      title: "有丝分裂：染色体与核 DNA 数目变化",
      description: "播放一个细胞周期，看染色体、染色单体与核 DNA 数目怎样变化；对比动物与高等植物细胞，估算分裂期时长。",
      Component: FenlieLesson,
    },
    guanghe: {
      title: "光照强度、CO₂ 与光合速率",
      description: "人教版必修 1 第五章：拖动光照强度、CO₂ 浓度和温度，看净光合速率曲线、光补偿点和光饱和点的移动，叶肉细胞中线粒体与叶绿体的气体交换；酶、ATP、细胞呼吸；总光合与一昼夜积累量计算。",
      Component: GuangheLesson,
    },
    zhibi: {
      title: "植物细胞的质壁分离与复原",
      description: "人教版必修 1 第四章：给紫色洋葱表皮细胞换蔗糖溶液、清水和 KNO₃ 溶液，看质壁分离、复原和自动复原，原生质体体积曲线同步绘出；被动运输与主动运输；用浓度梯度估测细胞液浓度。",
      Component: ZhibiLesson,
    },
    xibao: {
      title: "细胞的基本结构",
      description: "人教版必修 1 第三章：可点击的植物细胞和动物细胞，看每个结构的膜层数、分布和功能，按双层膜、单层膜、无膜、含 DNA、产生 ATP、碱基互补配对分类高亮；物质穿过生物膜层数的计算。",
      Component: XibaoLesson,
    },
    jiance: {
      title: "检测生物组织中的糖类、脂肪和蛋白质",
      description: "人教版必修 1 第二章：用斐林试剂、双缩脲试剂、苏丹Ⅲ染液和碘液检测梨匀浆、豆浆、花生和马铃薯，看加热与加入顺序对结果的影响；蛋白质的肽键、相对分子质量和 O、N 原子数计算。",
      Component: JianceLesson,
    },
    xianweijing: {
      title: "用显微镜观察细胞",
      description: "人教版必修 1 第一章：换目镜和物镜、移装片、调光圈和准焦螺旋，看放大倍数、视野亮度和细胞数目怎么变；细胞学说、生命系统的结构层次、原核细胞与真核细胞。",
      Component: XianweijingLesson,
    },
  },
  geo: {
    yuzhou: {
      title: "宇宙中的地球：地球的圈层结构",
      description: "人教版必修第一册第一章：地球的宇宙环境、太阳对地球的影响、地球的历史；看纵波、横波穿过地球内部时速度怎样变化，找莫霍界面和古登堡界面；用两种地震波的到达时差推算震中距。",
      Component: GeoYuzhouLesson,
    },
    daqi: {
      title: "地球上的大气：分层、受热过程与热力环流",
      description: "人教版必修第一册第二章：大气的垂直分层和各层气温变化，大气的受热过程（晴天与阴天的昼夜温差），热力环流、海陆风和城市热岛；按气温垂直递减率计算山顶气温和对流层厚度。",
      Component: GeoDaqiLesson,
    },
    shui: {
      title: "地球上的水：水循环与海水的性质",
      description: "人教版必修第一册第三章：水循环的三种类型和各个环节，城市硬化地面与海绵城市对洪峰的影响，表层海水温度、盐度、密度随纬度的变化；流域水量平衡与径流系数计算。",
      Component: GeoShuiLesson,
    },
    yundong: {
      title: "地球的运动：昼夜长短与正午太阳高度",
      description: "人教版选择性必修 1 第一章：拖动日期看太阳直射点的回归运动，侧视光照图、极点上空俯视图和全年昼长、正午太阳高度曲线；地方时与时区；正午太阳高度、地方时和昼长的计算。",
      Component: GeoYundongLesson,
    },
    fengdai: {
      title: "大气的运动：风、气压带和风带",
      description: "人教版选择性必修 1 第三章：近地面风与高空风的受力和风向，三圈环流与七个气压带、六个风带的季节移动，气压带风带对热带雨林、草原、沙漠、地中海和温带海洋性气候的影响。",
      Component: GeoFengdaiLesson,
    },
    dixing: {
      title: "地表形态的塑造：内力、外力与河流地貌",
      description: "人教版选择性必修 1 第二章：把水平岩层挤成背斜和向斜，再长期侵蚀看地形倒置；地垒与地堑；弯曲河道的凹岸侵蚀、凸岸堆积与横剖面；岩石圈物质循环；三角洲每年造陆面积估算。",
      Component: GeoDixingLesson,
    },
    yangliu: {
      title: "水的运动：洋流与海—气相互作用",
      description: "人教版选择性必修 1 第四章：理想大洋环流模式，选海岸和纬度看寒流、暖流及其对气候和渔场的影响；北印度洋季风洋流夏顺冬逆；厄尔尼诺与拉尼娜的赤道太平洋剖面；顺流与逆流航行时间计算。",
      Component: GeoYangliuLesson,
    },
    zhengti: {
      title: "自然环境的整体性与差异性：自然带与垂直带谱",
      description: "人教版选择性必修 1 第五章：换山麓温度带和山峰高度看垂直带谱与南北坡雪线；在理想大陆上走动，区分热量主导的纬度地带性和水分主导的干湿度地带性；林带上限与雪线海拔计算。",
      Component: GeoZhengtiLesson,
    },
    dimao: {
      title: "地貌：等高线地形图与常见地貌",
      description: "人教版必修第一册第四章：拖动剖面线把等高线地形图变成地形剖面，认山峰、鞍部、山脊、山谷；喀斯特溶洞与石钟乳、石笋的形成；不同风向下的新月形沙丘；陡崖相对高度计算。",
      Component: GeoDimaoLesson,
    },
    zhibei: {
      title: "植被与土壤：气候怎样决定植被，植被怎样造就土壤",
      description: "人教版必修第一册第五章：拖动年均温和年降水量看植被类型与特征；东北黑土、温带棕壤、南方红壤的剖面；有机质进入与分解的平衡，解释湿热地区土壤为何贫瘠；有机质储量计算。",
      Component: GeoZhibeiLesson,
    },
    zaihai: {
      title: "自然灾害：台风、地震与滑坡泥石流",
      description: "人教版必修第一册第六章：台风过境时路径左右两侧的风向变化；地震预警时间与盲区；坡度、降雨、植被和松散物质决定的滑坡泥石流风险；RS、GNSS、GIS 在防灾减灾中的应用。",
      Component: GeoZaihaiLesson,
    },
    renkou: {
      title: "人口：增长模式、年龄结构与人口容量",
      description: "人教版必修第二册第一章：出生率、死亡率随社会经济发展的变化与人口增长模式；随发展阶段变化的人口金字塔；耕地、单产、消费水平与对外开放决定的人口容量；人口分布与迁移。",
      Component: GeoRenkouLesson,
    },
    chengzhen: {
      title: "乡村和城镇：城市功能区与城镇化",
      description: "人教版必修第二册第二章：商业、住宅、工业的地租曲线与城市圈层结构，交通改善后城市扩展；城镇化的 S 形进程与逆城镇化；功能区边界计算。",
      Component: GeoChengzhenLesson,
    },
    quwei: {
      title: "产业区位因素：工厂、农场、商店为什么开在那里",
      description: "人教版必修第二册第三章：原料地、燃料地、市场之间的运费最低点与工业导向类型；长绒棉、鲜切花、制糖、服装、集成电路、电解铝的主导区位因素；原料地与市场运费比较。",
      Component: GeoQuweiLesson,
    },
    jiaotong: {
      title: "交通运输布局与区域发展：怎么运、运到哪、城镇怎么变",
      description: "人教版必修第二册第四章：公路、铁路、水运运费随距离变化的交叉点；河运、铁路、高铁时代的城镇兴衰；运输方式的特点与选择。",
      Component: GeoJiaotongLesson,
    },
    huanjing: {
      title: "环境与发展：环境问题与可持续发展",
      description: "人教版必修第二册第五章：排污口下游的稀释与自净，丰水期与枯水期的差别和废水处理率；线性经济与循环经济的资源和废物流；可持续发展原则；混合浓度与去除率计算。",
      Component: GeoHuanjingLesson,
    },
    quyu: {
      title: "区域与区域发展：产业结构怎样随发展而变",
      description: "人教版选择性必修 2 第一章：区域发展过程中三次产业比重的演变，三角坐标图上的发展轨迹与初期、成长、转型、再生四个阶段；区域的特征；产业结构比重计算。",
      Component: GeoQuyuLesson,
    },
    ziyuan: {
      title: "资源、环境与区域发展：资源型城市转型与生态脆弱区治理",
      description: "人教版选择性必修 2 第二章：资源型城市的生命周期与转型时机；草原载畜量、干旱与植被覆盖度、土地沙化；以草定畜计算。",
      Component: GeoZiyuanLesson,
    },
    chanye: {
      title: "城市、产业与区域发展：大城市的辐射与产业转移",
      description: "人教版选择性必修 2 第三章：工资差距扩大时劳动密集型与技术密集型产业的转移；公路、高速公路、高铁下中心城市 1 小时交通圈；产业迁移成本账计算。",
      Component: GeoChanyeLesson,
    },
    quji: {
      title: "区际联系与区域协调发展：调水与流域",
      description: "人教版选择性必修 2 第四章：跨流域调水、节水与缺水量；流域上游植被、中游梯田淤地坝、干流水库对下游泥沙与洪峰的影响；调水供需计算。",
      Component: GeoQujiLesson,
    },
    chengzai: {
      title: "自然环境与人类社会：自然资源与资源环境承载力",
      description: "人教版选择性必修 3 第一章：消费增长与新探明储量下非可再生资源的耗尽时间；捕捞量与鱼类种群的持续利用；自然资源的特征与资源环境承载力；储采比计算。",
      Component: GeoChengzaiLesson,
    },
    anquan: {
      title: "资源安全与国家安全：耕地、粮食与能源",
      description: "人教版选择性必修 3 第二章：耕地面积、单产、复种指数和消费水平决定的粮食自给率与耕地红线；石油对外依存度、进口来源与战略储备；对外依存度与储备天数计算。",
      Component: GeoAnquanLesson,
    },
    tanpaifang: {
      title: "环境安全与国家安全：碳中和与气候变化",
      description: "人教版选择性必修 3 第三章：减排速度与碳汇增长决定的碳中和年份；海平面上升与风暴潮对低平海岸的淹没；生态保护红线与污染防治；家庭碳足迹计算。",
      Component: GeoTanpaifangLesson,
    },
    "gk-guangzhao": {
      title: "地理高考专题一：地球运动的计算",
      description: "太阳在天上的路径、日出方位与影子朝向；冬至日正午太阳高度与楼间距、太阳能板倾角；建楼与太阳能热水器的原创大题，按得分点批改；楼间距计算练习。",
      Component: GeoGkGuangzhao,
    },
    "gk-dengzhi": {
      title: "地理高考专题二：等值线与坡面过程",
      description: "一场雨后水分沿坡面的再分配：坡度、植被与坡顶坡脚的含水量差异；仿 2026 全国卷第 9～11 题的坡面土壤改编大题；陡崖相对高度与坡度计算。",
      Component: GeoGkDengzhi,
    },
    "gk-chanye": {
      title: "地理高考专题三：产业区位与发展道路",
      description: "区位因素加权打分：不同产业的主导因素、工资上涨与交通改善下产业转移的时机；仿 2026 全国卷第 1～3 题、第 36 题的县域制陶业改编大题；产业转移成本计算。",
      Component: GeoGkChanye,
    },
    "gk-zhanxian": {
      title: "地理高考专题四：交通线路与工程",
      description: "铁路展线：线路变长、坡度降低、单机牵引重量增加和平均速度提高；仿 2026 全国卷第 4～6 题“改直为弯”的改编大题；坡度与牵引重量计算。",
      Component: GeoGkZhanxian,
    },
    "gk-ganhan": {
      title: "地理高考专题五：干旱的成因与地质背景",
      description: "理想大陆上的干湿分布：气压带风带、海陆位置、寒流与地形；仿 2026 全国卷第 37 题的荒漠与板块构造改编大题；干燥度与径流系数计算。",
      Component: GeoGkGanhan,
    },
  },
};
