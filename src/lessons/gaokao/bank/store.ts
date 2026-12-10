"use client";

import * as React from "react";

/* A tiny localStorage-backed store. Storage can be missing or throw (private mode, embedded
   previews), so every access is guarded and an in-memory copy keeps the page working. */

const mem = new Map<string, string>();
const EVT = "gk-store";

function read(key: string): string | null {
  try {
    const v = window.localStorage.getItem(key);
    if (v !== null) return v;
  } catch {
    /* fall through to memory */
  }
  return mem.get(key) ?? null;
}

function write(key: string, v: string | null) {
  if (v === null) mem.delete(key);
  else mem.set(key, v);
  try {
    if (v === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, v);
  } catch {
    /* memory copy is enough */
  }
  window.dispatchEvent(new Event(EVT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** JSON value kept under `key`; the server render (and first paint) sees `fallback`. */
export function useStored<T>(key: string, fallback: T) {
  const raw = React.useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  const value = React.useMemo<T>(() => {
    if (raw === null) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
    // fallback is a literal at every call site; re-parsing only when the stored text changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw]);
  const set = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      let prev = fallback;
      const cur = read(key);
      if (cur !== null) {
        try {
          prev = JSON.parse(cur) as T;
        } catch {
          /* keep fallback */
        }
      }
      const v = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      write(key, v === undefined ? null : JSON.stringify(v));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  const clear = React.useCallback(() => write(key, null), [key]);
  return [value, set, clear] as const;
}

/** Several stored JSON values at once (read-only), e.g. every bank's record for the 错题本. */
export function useStoredMany<T>(keys: string[], fallback: T): T[] {
  const sig = keys.join("\u0001");
  const raw = React.useSyncExternalStore(
    subscribe,
    () => sig.split("\u0001").map((k) => read(k) ?? "").join("\u0001"),
    () => "",
  );
  return React.useMemo(() => {
    const vals = raw ? raw.split("\u0001") : [];
    return sig.split("\u0001").map((_, i) => {
      const v = vals[i];
      if (!v) return fallback;
      try {
        return JSON.parse(v) as T;
      } catch {
        return fallback;
      }
    });
    // fallback is a literal at the call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw, sig]);
}

/** Update a stored JSON value outside a component that owns it. */
export function updateStored<T>(key: string, fallback: T, fn: (prev: T) => T) {
  let prev = fallback;
  const cur = read(key);
  if (cur !== null) {
    try {
      prev = JSON.parse(cur) as T;
    } catch {
      /* keep fallback */
    }
  }
  write(key, JSON.stringify(fn(prev)));
}

/** Remove a stored value. */
export function removeStored(key: string) {
  write(key, null);
}
