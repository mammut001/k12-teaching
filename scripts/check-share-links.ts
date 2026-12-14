/**
 * Checks the shareable 随机组卷 links (src/lessons/gaokao/bank/share.ts):
 *   npm run check:share
 * 1. every bank question id survives the link unchanged (no separator or characters that need care)
 * 2. random sets from every bank: link → parse gives back the same bank, ids, order and time,
 *    and the paper built from it holds exactly those questions, the same on every build
 * 3. link length for 20- and 60-question sets
 * 4. broken links: unknown subject, unknown/duplicate ids, too many ids, bad times
 */
import { BANKS } from "../src/lessons/gaokao/bank";
import { buildCustom } from "../src/lessons/gaokao/bank/custom-paper";
import { estimateMinutes, parseShare, sameSel, SHARE_MAX_QS, sharePath, shareQuery, type ShareSel } from "../src/lessons/gaokao/bank/share";

const SITE = "https://succeed-in-gaokao.vercel.app";
const banks = Object.values(BANKS);
const fails: string[] = [];
const expect = (ok: boolean, what: string) => {
  if (!ok) fails.push(what);
};

// a small seeded generator, so the run is the same every time
let seed = 20261214;
const rnd = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const sample = <T,>(xs: T[], n: number) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
};
const parse = (sel: ShareSel) => parseShare(`?${shareQuery(sel)}`, banks);

// 1
const allIds = banks.flatMap((b) => b.qs.map((q) => q.id));
const badIds = allIds.filter((id) => !/^[A-Za-z0-9_-]+$/.test(id));
expect(badIds.length === 0, `ids that are not plain [A-Za-z0-9_-]: ${badIds.join(", ")}`);

// 2
const ROUNDS = 200;
let trips = 0;
let tripFails = 0;
for (const b of banks) {
  for (let r = 0; r < ROUNDS; r++) {
    const n = 1 + Math.floor(rnd() * Math.min(SHARE_MAX_QS, b.qs.length));
    const qs = sample(b.qs, n);
    const sel: ShareSel = { bank: b.id, ids: qs.map((q) => q.id), minutes: estimateMinutes(qs.map((q) => q.type)) };
    const got = parse(sel);
    trips++;
    const p1 = buildCustom(banks, sel);
    const p2 = got?.ok ? buildCustom(banks, got.sel) : null;
    const ids = (p: typeof p1) => (p ? p.sections.flatMap((s) => s.qs.map((q) => q.id)) : []);
    const ok =
      !!got?.ok &&
      sameSel(got.sel, sel) &&
      got.dropped === 0 &&
      ids(p1).length === n &&
      ids(p1).join() === ids(p2).join() &&
      [...ids(p1)].sort().join() === [...sel.ids].sort().join() &&
      p1?.minutes === sel.minutes;
    if (!ok) {
      tripFails++;
      if (tripFails <= 3) fails.push(`round trip failed: ${sharePath(sel)}`);
    }
  }
}

// 3
const longest = (n: number) =>
  Math.max(
    ...banks.map((b) => {
      const qs = [...b.qs].sort((x, y) => y.id.length - x.id.length).slice(0, n);
      return `${SITE}${sharePath({ bank: b.id, ids: qs.map((q) => q.id), minutes: 240 })}`.length;
    }),
  );
const len20 = longest(20);
const len60 = longest(SHARE_MAX_QS);
expect(len20 <= 300, `20-question link is ${len20} characters (want ≤ 300)`);

// 4
const math = BANKS.math.qs;
const cases: { name: string; q: string; want: (r: ReturnType<typeof parseShare>) => boolean }[] = [
  { name: "no share parameters → builder", q: "", want: (r) => r === null },
  { name: "unrelated parameters → builder", q: "?utm_source=wechat", want: (r) => r === null },
  { name: "unknown subject → error", q: "?bank=english&ids=m01", want: (r) => r?.ok === false },
  { name: "no ids → error", q: "?bank=math&ids=", want: (r) => r?.ok === false },
  { name: "all ids unknown → error", q: "?bank=math&ids=zz1.zz2", want: (r) => r?.ok === false },
  { name: "ids from another subject → error", q: `?bank=math&ids=${BANKS.chem.qs[0].id}`, want: (r) => r?.ok === false },
  {
    name: "unknown and repeated ids dropped, order kept",
    q: `?bank=math&ids=${math[3].id}.zz9.${math[1].id}.${math[3].id}&min=20`,
    want: (r) => !!r?.ok && r.sel.ids.join() === [math[3].id, math[1].id].join() && r.dropped === 2 && r.sel.minutes === 20,
  },
  {
    name: `more than ${SHARE_MAX_QS} ids → cut to ${SHARE_MAX_QS}`,
    q: `?bank=math&ids=${math.slice(0, 70).map((q) => q.id).join(".")}`,
    want: (r) => !!r?.ok && r.sel.ids.length === SHARE_MAX_QS && r.dropped === 10,
  },
  { name: "missing time → estimate", q: `?bank=math&ids=${math[0].id}`, want: (r) => !!r?.ok && r.sel.minutes === estimateMinutes([math[0].type]) },
  { name: "time 0 → estimate", q: `?bank=math&ids=${math[0].id}&min=0`, want: (r) => !!r?.ok && r.sel.minutes >= 5 },
  { name: "time 9999 → estimate", q: `?bank=math&ids=${math[0].id}&min=9999`, want: (r) => !!r?.ok && r.sel.minutes <= 240 },
  { name: "time 12.5 → estimate", q: `?bank=math&ids=${math[0].id}&min=12.5`, want: (r) => !!r?.ok && Number.isInteger(r.sel.minutes) },
  { name: "script in ids is just an unknown id", q: "?bank=math&ids=%3Cscript%3E", want: (r) => r?.ok === false },
];
let casesOk = 0;
for (const c of cases) {
  const r = parseShare(c.q, banks);
  if (c.want(r)) casesOk++;
  else fails.push(`case "${c.name}" gave ${JSON.stringify(r)}`);
}

console.log(`bank question ids: ${allIds.length}, ids that need escaping: ${badIds.length}`);
console.log(`round trips: ${trips} (${ROUNDS} random sets × ${banks.length} subjects), failed: ${tripFails}`);
console.log(`longest link: 20 questions ${len20} characters, ${SHARE_MAX_QS} questions ${len60} characters`);
console.log(`broken-link cases: ${casesOk}/${cases.length} handled as expected`);
if (fails.length) {
  console.error(`\n${fails.length} problem(s):\n- ${fails.join("\n- ")}`);
  process.exit(1);
}
console.log("share links ok");
