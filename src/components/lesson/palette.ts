export type Palette = Record<string, string>;

/** Resolve CSS custom properties to concrete colours for canvas drawing. */
export function readPalette(keys: readonly string[]): Palette {
  const host = document.createElement("div");
  host.style.display = "none";
  document.body.appendChild(host);
  const out: Palette = {};
  for (const k of keys) {
    const s = document.createElement("span");
    s.style.color = `var(--${k})`;
    host.appendChild(s);
    out[k] = getComputedStyle(s).color;
  }
  host.remove();
  return out;
}
