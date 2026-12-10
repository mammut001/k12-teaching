import katex from "katex";
import "katex/contrib/mhchem";
import "katex/dist/katex.min.css";
import * as React from "react";

import { cn } from "@/lib/utils";

const cache = new Map<string, string>();
function render(src: string, display: boolean) {
  const k = (display ? "D" : "I") + src;
  let html = cache.get(k);
  if (html === undefined) {
    html = katex.renderToString(src, { displayMode: display, throwOnError: false, strict: false, output: "html" });
    cache.set(k, html);
  }
  return html;
}

/** Split "text $x^2$ more $$\\int$$" into text and maths pieces. */
function pieces(s: string) {
  const out: { t: "text" | "inline" | "display"; v: string }[] = [];
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  let last = 0;
  for (let m = re.exec(s); m; m = re.exec(s)) {
    if (m.index > last) out.push({ t: "text", v: s.slice(last, m.index) });
    out.push(m[1] !== undefined ? { t: "display", v: m[1] } : { t: "inline", v: m[2] });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ t: "text", v: s.slice(last) });
  return out;
}

/** Split a long inline `\ce{A + B = C + D}` at its top-level operators so the browser can wrap
 *  between terms on narrow screens. Returns null when the source is not a single \ce{…}. */
function ceTerms(src: string): string[] | null {
  const m = /^\\ce\{([\s\S]*)\}$/.exec(src.trim());
  if (!m) return null;
  const inner = m[1];
  const out: string[] = [];
  let depth = 0;
  let last = 0;
  const op = /^ ((?:->|<=>|<->|=)(?:\[[^\]]*\]){0,2}|\+) /;
  for (let i = 0; i < inner.length; i++) {
    const c = inner[i];
    if (c === "{" || c === "[" || c === "(") depth++;
    else if (c === "}" || c === "]" || c === ")") depth--;
    else if (c === " " && depth === 0) {
      const hit = op.exec(inner.slice(i));
      if (hit) {
        out.push(inner.slice(last, i).trim(), hit[1]);
        i += hit[0].length - 1;
        last = i + 1;
      }
    }
  }
  out.push(inner.slice(last).trim());
  return out.length > 1 && out.every((x) => x) ? out : null;
}

/** Plain text with $inline$ and $$display$$ maths; "\n" breaks the line, "____" is a blank to fill. */
export function Tex({ children, className }: { children: string; className?: string }) {
  const parts = pieces(children);
  return (
    <span className={cn("leading-[1.9]", className)}>
      {parts.map((p, i) =>
        p.t === "text" ? (
          <React.Fragment key={i}>
            {p.v.split("\n").map((line, j) => (
              <React.Fragment key={j}>
                {j > 0 && <br />}
                {line.split(/(_{4,})/).map((seg, k) =>
                  /^_{4,}$/.test(seg) ? (
                    <span key={k} className="mx-1 inline-block w-16 border-b border-current align-baseline" aria-label="填空" />
                  ) : (
                    seg
                  ),
                )}
              </React.Fragment>
            ))}
          </React.Fragment>
        ) : p.t === "inline" && p.v.length > 28 && ceTerms(p.v) ? (
          // long reaction equation: render term by term so it can wrap between terms
          <span key={i}>
            {ceTerms(p.v)!.map((term, j) => (
              <React.Fragment key={j}>
                {j > 0 && " "}
                <span className="whitespace-nowrap" dangerouslySetInnerHTML={{ __html: render(`\\ce{${term}}`, false) }} />
              </React.Fragment>
            ))}
          </span>
        ) : (
          <span
            key={i}
            className={
              p.t === "display"
                ? "my-1 block overflow-x-auto overflow-y-hidden"
                : p.v.length > 28 && p.v.includes("\\ce{")
                  ? // a long reaction equation cannot wrap: let it scroll on narrow screens instead of widening the page
                    "inline-block max-w-full overflow-x-auto overflow-y-hidden align-middle"
                  : undefined
            }
            dangerouslySetInnerHTML={{ __html: render(p.v, p.t === "display") }}
          />
        ),
      )}
    </span>
  );
}
