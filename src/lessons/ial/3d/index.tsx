"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { IAL } from "@/lib/curriculum";
import { fm, sci } from "@/lib/utils";
import { QuantumSim, type QuantumHandle } from "@/sims/quantum/sim";

type Ex = { lam: number; phi: number; nu: number; nl: number; metal: string };
const EX: Ex[] = [
  { lam: 400, phi: 2.28, nu: 3, nl: 2, metal: "sodium" },
  { lam: 250, phi: 4.3, nu: 2, nl: 1, metal: "zinc" },
  { lam: 500, phi: 1.9, nu: 4, nl: 2, metal: "caesium" },
  { lam: 300, phi: 3.2, nu: 5, nl: 2, metal: "calcium" },
];
const h = 6.63e-34,
  c = 3.0e8,
  e = 1.6e-19;
const EJ = (p: Ex) => (h * c) / (p.lam * 1e-9);
const EeV = (p: Ex) => EJ(p) / e;
const dE = (p: Ex) => 13.6 * (1 / p.nl ** 2 - 1 / p.nu ** 2);
const rel = (a: number, b: number) => near(a, b, 0.02, 0);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "EJ",
    label: () => "Calculate the energy of one photon in joules.",
    unit: "J",
    answer: EJ,
    check: rel,
    hints: () => ["E = hf = hc/λ。", "h = 6.63×10⁻³⁴ J s，c = 3.00×10⁸ m s⁻¹。", "λ 换成米：1 nm = 10⁻⁹ m。"],
    solution: (p) => `E = 6.63×10⁻³⁴ × 3.00×10⁸ ÷ ${p.lam}×10⁻⁹ = ${sci(EJ(p), 3)} J。`,
  },
  {
    key: "EeV",
    label: () => "Give this energy in electronvolts.",
    unit: "eV",
    answer: EeV,
    hints: () => ["1 eV = 1.60×10⁻¹⁹ J。", "除以 1.60×10⁻¹⁹。", "可见光光子约 2–3 eV。"],
    solution: (p) => `${sci(EJ(p), 3)} ÷ 1.60×10⁻¹⁹ = ${fm(EeV(p))} eV。`,
  },
  {
    key: "KE",
    label: (p) => `The light falls on ${p.metal}, work function ${p.phi} eV. Calculate the maximum kinetic energy of the photoelectrons in eV.`,
    unit: "eV",
    answer: (p) => EeV(p) - p.phi,
    hints: () => ["Einstein：hf = φ + ½mv²_max。", "½mv²_max = hf − φ。", "单位都用 eV。"],
    solution: (p) => `E_k = ${fm(EeV(p))} − ${p.phi} = ${fm(EeV(p) - p.phi)} eV。`,
    diagnose: (a, p) => (near(a, EeV(p) + p.phi) ? "逸出功是电子离开金属要“花掉”的能量：相减。" : null),
  },
  {
    key: "lamH",
    label: (p) => `A hydrogen atom falls from n = ${p.nu} to n = ${p.nl} (Eₙ = −13.6/n² eV). Calculate the wavelength of the photon emitted, in nm.`,
    unit: "nm",
    answer: (p) => (h * c) / (dE(p) * e) / 1e-9,
    check: (a, w) => near(a, w, 0.01, 1),
    hints: () => ["光子能量 = 两能级之差。", "ΔE = 13.6(1/n₁² − 1/n₂²) eV，换成焦耳。", "λ = hc/ΔE。"],
    solution: (p) => `ΔE = ${fm(dE(p))} eV = ${sci(dE(p) * e, 3)} J，λ = hc/ΔE = ${fm((h * c) / (dE(p) * e) / 1e-9)} nm。`,
    diagnose: (a, p) => (near(a, (h * c) / (13.6 * e * (1 / p.nl ** 2)) / 1e-9, 0.01, 1) ? "要用两个能级之差，不是一个能级的能量。" : null),
  },
];

export default function Ial3DLesson() {
  const sim = React.useRef<QuantumHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="3D 量子物理"
        en="Quantum physics"
        where={
          <>
            Edexcel IAL Physics · Unit 2 · 3D Particle nature of light
            <br />
            Student Book 1 第 130–143 页 · 光电效应、波粒二象性、原子能级
          </>
        }
        lede="光强再大，红光也打不出锌里的电子；换成紫外光，哪怕很弱也立刻有电子飞出。光是一份一份的光子，每个光子的能量 hf 决定一切。"
      />
      <Band className="pt-0">
        <QuantumSim ref={sim} lang="ial" />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="Light behaves as photons with energy E = hf." />
        <ConceptCards
          items={[
            {
              title: "光子",
              en: "photons",
              body: (
                <>
                  <Fx>E = hf = hc/λ</Fx>
                  <p>h = 6.63×10⁻³⁴ J s。1 eV = 1.60×10⁻¹⁹ J。</p>
                </>
              ),
            },
            {
              title: "光电效应",
              en: "photoelectric effect",
              body: (
                <>
                  <Fx>hf = φ + ½mv²_max</Fx>
                  <p>f 低于阈频率 f₀ = φ/h 时，再强的光也没有电子；光强只决定电子的数目。</p>
                </>
              ),
            },
            {
              title: "波粒二象性",
              en: "wave–particle duality",
              body: (
                <>
                  <Fx>λ = h/p</Fx>
                  <p>光的干涉、衍射说明它是波；光电效应说明它是粒子。电子衍射说明电子也有波动性（de Broglie）。</p>
                </>
              ),
            },
            {
              title: "原子能级",
              en: "energy levels",
              body: <p>原子中电子只能处于分立的能级。从高能级跳到低能级放出一个光子，hf = E₁ − E₂，形成线状光谱。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "Red light (650 nm) on zinc (φ = 4.3 eV). Increasing the intensity…",
              options: ["releases electrons", "still releases no electrons", "releases slower electrons", "melts the zinc"],
              answer: 1,
              explain: "每个光子只有 1.9 eV，小于逸出功。光再强，只是光子更多，每个都不够。",
              verify: () => sim.current?.go({ mode: "photo", lam: 650, I: 1, metal: "zn", Vs: 0 }),
            },
            {
              q: "Light that does release electrons is made brighter (same frequency). The maximum KE of the electrons…",
              options: ["increases", "stays the same", "decreases", "becomes zero"],
              answer: 1,
              explain: "最大动能只由频率决定；光强增大只是每秒的电子数增多（计数变大）。",
              verify: () => sim.current?.go({ mode: "photo", lam: 400, I: 1, metal: "na", Vs: 0 }),
            },
            {
              q: "Hydrogen falling from n = 3 to n = 2 emits light that is…",
              options: ["ultraviolet", "red", "blue", "infrared"],
              answer: 1,
              explain: "ΔE = 1.89 eV，λ ≈ 656 nm，红色的 H-α 线。",
              verify: () => sim.current?.go({ mode: "levels", up: 3, low: 2 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          labels={["(a)", "(b)", "(c)", "(d)"]}
          heading={
            <>
              <h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">Exam-style 练习</h2>
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。h = 6.63×10⁻³⁴ J s，c = 3.00×10⁸ m s⁻¹，e = 1.60×10⁻¹⁹ C。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              Ultraviolet or visible light of wavelength {p.lam} nm is used in a photoelectric experiment.
              <span className="mt-2 block text-[15px] text-muted-foreground">用波长 {p.lam} nm 的光做光电效应实验。</span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="3d" only={["3"]} title="Topic 3 Waves 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
