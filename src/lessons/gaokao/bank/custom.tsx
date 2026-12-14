"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { MockExam } from "./exam";
import { buildCustom, CUSTOM_ID, ORDER, type CustomSel } from "./custom-paper";
import type { Bank } from "./index";
import { examKey } from "./score";
import { parseShare, PER, sameSel, sharePath, type ShareParse } from "./share";
import { removeStored, useStored } from "./store";
import type { QType } from "./types";

export const CUSTOM_KEY = "gk-custom";
export { buildCustom, CUSTOM_ID, type CustomSel } from "./custom-paper";

function shuffle<T>(xs: T[]) {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* The address's query string. Read in the browser only (the page itself is static); changes
   made with history.replaceState are announced with SEARCH_EVT. */
const SEARCH_EVT = "gk-search";
function subscribeSearch(cb: () => void) {
  window.addEventListener("popstate", cb);
  window.addEventListener(SEARCH_EVT, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(SEARCH_EVT, cb);
  };
}
function useSearch() {
  return React.useSyncExternalStore(
    subscribeSearch,
    () => window.location.search,
    () => "",
  );
}
/** Drop ?bank=…&ids=… from the address (after leaving a shared set). */
function clearSearch() {
  if (!window.location.search) return;
  window.history.replaceState(window.history.state, "", window.location.pathname);
  window.dispatchEvent(new Event(SEARCH_EVT));
}

/** Copy-the-link box shown with a generated set. */
function ShareBox({ sel }: { sel: NonNullable<CustomSel> }) {
  const [copied, setCopied] = React.useState<"" | "ok" | "manual">("");
  const path = sharePath(sel);
  const [href, setHref] = React.useState(path);
  const copy = async () => {
    const full = `${window.location.origin}${path}`;
    setHref(full);
    try {
      await navigator.clipboard.writeText(full);
      setCopied("ok");
    } catch {
      setCopied("manual");
    }
  };
  return (
    <div className="mb-4 rounded-lg border bg-panel p-3.5 text-[15px]">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" size="sm" onClick={copy}>
          复制分享链接
        </Button>
        <span className="text-sm text-muted-foreground">
          {copied === "ok"
            ? "已复制。发到班级群里，大家打开就是同一套题、同样的顺序和限时。"
            : "老师可以把链接发到班级群：全班打开同一个链接，做的是同一套题。不用注册，记录只存在各自的浏览器里。"}
        </span>
      </div>
      {copied === "manual" && (
        <input
          readOnly
          value={href}
          aria-label="分享链接"
          onFocus={(e) => e.currentTarget.select()}
          className="mt-2 h-9 w-full rounded-md border bg-background px-2 text-sm"
        />
      )}
    </div>
  );
}

/** What someone sees when they open a link a teacher shared. */
function SharedIntro({ share, hasOwn, onStart, onSkip }: { share: Extract<ShareParse, { ok: true }>; hasOwn: boolean; onStart: () => void; onSkip: () => void }) {
  return (
    <div className="grid gap-3 rounded-xl border p-5 sm:p-6">
      <h2 className="text-2xl font-bold">别人分享给你的一套题</h2>
      <p className="text-[16px]">
        {share.bankTitle} {share.sel.ids.length} 题，限时 {share.sel.minutes} 分钟。打开同一个链接的人做的是同一套题、同样的顺序。
      </p>
      {share.dropped > 0 && <p className="text-sm text-carmine">链接里有 {share.dropped} 道题已经不在题库里（或重复），已跳过。</p>}
      {hasOwn && <p className="text-sm text-muted-foreground">开始后会替换你之前自己组的那套题。</p>}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="fire" size="lg" onClick={onStart}>
          做这套题
        </Button>
        <Button variant="ghost" size="lg" onClick={onSkip}>
          不做这套，自己组卷
        </Button>
      </div>
    </div>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <Button variant="pill" size="sm" className="h-9 px-3" aria-pressed={on} onClick={onClick}>
      {children}
    </Button>
  );
}

export function CustomTest({ banks }: { banks: Bank[] }) {
  const [sel, setSel] = useStored<CustomSel>(CUSTOM_KEY, null);
  const [bankId, setBankId] = React.useState(banks[0]?.id ?? "");
  const bank = banks.find((b) => b.id === bankId) ?? banks[0];
  const topics = React.useMemo(() => Array.from(new Set(bank.qs.map((q) => q.topic))), [bank]);
  const [picked, setPicked] = React.useState<string[]>([]);
  const [counts, setCounts] = React.useState<Record<QType, number>>({ 单选: 6, 多选: 2, 填空: 2, 解答: 0 });
  const share = parseShare(useSearch(), banks);
  const paper = buildCustom(banks, sel);

  if (share?.ok && !sameSel(sel, share.sel)) {
    return (
      <SharedIntro
        share={share}
        hasOwn={!!paper}
        onStart={() => {
          removeStored(examKey(CUSTOM_ID));
          setSel(share.sel);
        }}
        onSkip={clearSearch}
      />
    );
  }

  if (paper && sel) {
    return (
      <div>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              removeStored(examKey(CUSTOM_ID));
              setSel(null);
              clearSearch();
            }}
          >
            换一套，重新组卷
          </Button>
          <span className="text-sm text-muted-foreground">做错的题会进入错题本。</span>
        </div>
        <ShareBox key={sharePath(sel)} sel={sel} />
        <MockExam paper={paper} />
      </div>
    );
  }

  const pool = bank.qs.filter((q) => !picked.length || picked.includes(q.topic));
  const avail = (t: QType) => pool.filter((q) => q.type === t).length;
  const chosen = ORDER.map((t) => Math.min(counts[t], avail(t)));
  const total = chosen.reduce((s, n) => s + n, 0);
  const minutes = Math.max(5, Math.round(ORDER.reduce((s, t, i) => s + chosen[i] * PER[t], 0) / 5) * 5);

  const make = () => {
    const ids = ORDER.flatMap((t, i) => shuffle(pool.filter((q) => q.type === t)).slice(0, chosen[i]).map((q) => q.id));
    removeStored(examKey(CUSTOM_ID));
    setSel({ bank: bank.id, ids, minutes });
  };

  return (
    <div className="grid gap-5 rounded-xl border p-5 sm:p-6">
      {share && !share.ok && (
        <p className="rounded-md border border-carmine/40 bg-carmine/10 px-3 py-2 text-[15px]">
          这个分享链接打不开：{share.error}。可以请发链接的人重新复制一次，或者在下面自己组一套。
        </p>
      )}
      <div>
        <p className="mb-2 text-sm font-semibold">学科</p>
        <div className="flex flex-wrap gap-1.5">
          {banks.map((b) => (
            <Pill
              key={b.id}
              on={b.id === bank.id}
              onClick={() => {
                setBankId(b.id);
                setPicked([]);
              }}
            >
              {b.title}
            </Pill>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">考点（不选就是全部）</p>
        <div className="flex flex-wrap gap-1.5">
          {topics.map((t) => (
            <Pill key={t} on={picked.includes(t)} onClick={() => setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]))}>
              {t}
            </Pill>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">题量</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {ORDER.filter((t) => bank.qs.some((q) => q.type === t)).map((t) => (
            <div key={t} className="flex items-center gap-2">
              <span className="w-10 text-[15px]">{t}</span>
              <Button variant="outline" size="icon" className="size-9" aria-label={`${t}减少一题`} onClick={() => setCounts((c) => ({ ...c, [t]: Math.max(0, c[t] - 1) }))}>
                −
              </Button>
              <span className="w-8 text-center tabular-nums">{Math.min(counts[t], avail(t))}</span>
              <Button variant="outline" size="icon" className="size-9" aria-label={`${t}增加一题`} onClick={() => setCounts((c) => ({ ...c, [t]: Math.min(avail(t), c[t] + 1) }))}>
                +
              </Button>
              <span className={cn("text-sm text-muted-foreground", avail(t) === 0 && "text-carmine")}>可选 {avail(t)} 题</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t pt-4">
        <Button variant="fire" size="lg" disabled={total === 0} onClick={make}>
          生成试卷（{total} 题，限时 {minutes} 分钟）
        </Button>
        <span className="text-sm text-muted-foreground">时间按单选 2.5 分钟、多选和填空 4 分钟、解答 14 分钟估算。</span>
      </div>
    </div>
  );
}
