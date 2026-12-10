/** A breadboard of grid nodes; each edge between neighbouring nodes can hold one part. */
export const COLS = 7,
  ROWS = 5;

export type Kind = "wire" | "resistor" | "bulb" | "cell" | "switch" | "ammeter" | "voltmeter";
export type Part = { kind: Kind; R: number; E: number; r: number; flip: boolean; closed: boolean };
export type Board = Record<string, Part>;

export const make = (kind: Kind, o: Partial<Part> = {}): Part => ({ kind, R: 10, E: 3, r: 0, flip: false, closed: true, ...o });

/** "h-r-c" joins (r,c)–(r,c+1); "v-r-c" joins (r,c)–(r+1,c). */
export function edgeNodes(k: string): [number, number] {
  const [t, rs, cs] = k.split("-");
  const r = +rs,
    c = +cs;
  return t === "h" ? [r * COLS + c, r * COLS + c + 1] : [r * COLS + c, (r + 1) * COLS + c];
}
export function edgeBetween(a: number, b: number): string | null {
  const [p, q] = a < b ? [a, b] : [b, a];
  const r = Math.floor(p / COLS),
    c = p % COLS;
  if (q - p === 1 && c < COLS - 1) return `h-${r}-${c}`;
  if (q - p === COLS) return `v-${r}-${c}`;
  return null;
}
export const ALL_EDGES: string[] = [];
for (let r = 0; r < ROWS; r++)
  for (let c = 0; c < COLS; c++) {
    if (c < COLS - 1) ALL_EDGES.push(`h-${r}-${c}`);
    if (r < ROWS - 1) ALL_EDGES.push(`v-${r}-${c}`);
  }

const RWIRE = 1e-6;
export function conductance(p: Part) {
  switch (p.kind) {
    case "wire":
    case "ammeter":
      return 1 / RWIRE;
    case "switch":
      return p.closed ? 1 / RWIRE : 0;
    case "voltmeter":
      return 1e-6;
    case "cell":
      return 1 / Math.max(p.r, 0.001);
    default:
      return 1 / p.R;
  }
}
/** The node at the + terminal of a cell on edge k. */
export const plusNode = (k: string, p: Part) => edgeNodes(k)[p.flip ? 0 : 1];

export type Solution = { V: number[]; I: Record<string, number>; short: string[] };

/** Nodal analysis: cells are Norton sources, each connected piece is grounded at one node. */
export function solveBoard(b: Board): Solution {
  const N = ROWS * COLS;
  const parent = Array.from({ length: N }, (_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const edges = Object.entries(b)
    .map(([k, p]) => ({ k, p, n: edgeNodes(k), G: conductance(p) }))
    .filter((e) => e.G > 0);
  for (const e of edges) parent[find(e.n[0])] = find(e.n[1]);
  const ground = new Set<number>();
  const seen = new Set<number>();
  for (let i = 0; i < N; i++) {
    const r = find(i);
    if (!seen.has(r)) {
      seen.add(r);
      ground.add(i);
    }
  }
  const idx = new Map<number, number>();
  for (let i = 0; i < N; i++) if (!ground.has(i)) idx.set(i, idx.size);
  const n = idx.size;
  const A = Array.from({ length: n }, () => new Float64Array(n + 1));
  const stamp = (i: number, j: number, v: number) => {
    const a = idx.get(i),
      c = idx.get(j);
    if (a !== undefined && c !== undefined) A[a][c] += v;
  };
  const inject = (i: number, v: number) => {
    const a = idx.get(i);
    if (a !== undefined) A[a][n] += v;
  };
  for (const e of edges) {
    const [x, y] = e.n;
    stamp(x, x, e.G);
    stamp(y, y, e.G);
    stamp(x, y, -e.G);
    stamp(y, x, -e.G);
    if (e.p.kind === "cell") {
      const plus = plusNode(e.k, e.p),
        minus = plus === x ? y : x;
      inject(plus, e.p.E * e.G);
      inject(minus, -e.p.E * e.G);
    }
  }
  // Gaussian elimination with partial pivoting
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
    [A[c], A[piv]] = [A[piv], A[c]];
    const d = A[c][c];
    if (Math.abs(d) < 1e-15) continue;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = A[r][c] / d;
      if (f === 0) continue;
      for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k];
    }
  }
  const V = new Array<number>(N).fill(0);
  idx.forEach((a, node) => {
    V[node] = Math.abs(A[a][a]) < 1e-15 ? 0 : A[a][n] / A[a][a];
  });
  const I: Record<string, number> = {};
  const short: string[] = [];
  for (const [k, p] of Object.entries(b)) {
    const [x, y] = edgeNodes(k);
    const G = conductance(p);
    let i = G * (V[x] - V[y]);
    if (p.kind === "cell") {
      i += (plusNode(k, p) === y ? 1 : -1) * p.E * G;
      if (Math.abs(i) > p.E / (p.r + 0.2)) short.push(k);
    }
    I[k] = i;
  }
  return { V, I, short };
}

/** Rectangle of wires from (r0,c0) to (r1,c1), with some edges replaced by parts. */
function rect(r0: number, c0: number, r1: number, c1: number, parts: Board): Board {
  const b: Board = {};
  for (let c = c0; c < c1; c++) {
    b[`h-${r0}-${c}`] = make("wire");
    b[`h-${r1}-${c}`] = make("wire");
  }
  for (let r = r0; r < r1; r++) {
    b[`v-${r}-${c0}`] = make("wire");
    b[`v-${r}-${c1}`] = make("wire");
  }
  return { ...b, ...parts };
}
const W = () => make("wire");

export type Preset = "blank" | "series" | "parallel" | "meters" | "shorted" | "emf";
export const PRESETS: Record<Preset, () => Board> = {
  blank: () => ({}),
  series: () =>
    rect(1, 1, 3, 5, {
      "h-1-2": make("bulb"),
      "h-1-3": make("bulb"),
      "h-3-3": make("cell", { E: 3 }),
      "h-3-1": make("switch"),
      "v-1-5": make("ammeter"),
    }),
  parallel: () => ({
    "v-1-2": W(),
    "v-2-2": W(),
    "v-1-4": W(),
    "v-2-4": W(),
    "h-1-2": make("bulb"),
    "h-1-3": make("switch"),
    "h-2-2": make("bulb"),
    "h-2-3": make("ammeter"),
    "h-3-2": make("cell", { E: 3 }),
    "h-3-3": make("ammeter"),
  }),
  meters: () => ({
    ...rect(1, 1, 3, 5, {
      "h-1-2": make("ammeter"),
      "h-1-3": make("resistor", { R: 10 }),
      "h-3-2": make("cell", { E: 6 }),
      "h-3-1": make("switch"),
    }),
    "v-0-3": W(),
    "h-0-3": make("voltmeter"),
    "v-0-4": W(),
  }),
  shorted: () => ({
    ...rect(1, 1, 3, 5, {
      "h-1-2": make("bulb"),
      "h-1-3": make("bulb"),
      "h-3-3": make("cell", { E: 3 }),
    }),
    "v-0-2": W(),
    "h-0-2": make("switch", { closed: false }),
    "v-0-3": W(),
  }),
  emf: () => ({
    ...rect(1, 1, 3, 5, {
      "h-1-2": make("ammeter"),
      "h-1-3": make("resistor", { R: 10 }),
      "h-3-2": make("cell", { E: 6, r: 2 }),
      "h-3-4": make("switch"),
    }),
    "v-3-2": W(),
    "h-4-2": make("voltmeter"),
    "v-3-3": W(),
  }),
};
