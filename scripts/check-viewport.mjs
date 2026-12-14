/**
 * Opens the four phase-1 pages at 375px in system Chrome and prints whether
 * anything sticks out of the viewport (ignoring boxes that clip their own overflow).
 * Saves a viewport screenshot next to the numbers.
 *
 * Usage: BASE_URL=http://127.0.0.1:3456 node scripts/check-viewport.mjs
 */
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 9333;
const BASE = process.env.BASE_URL || "http://127.0.0.1:3456";
const OUT = process.env.OUT_DIR || "/tmp/k12-phase1-375";
const PATHS = ["/", "/math/daoshu", "/gaokao/tiku/math", "/gaokao/moni/math-1"];

const MEASURE = `(() => {
  const view = window.innerWidth;
  const stick = [];
  for (const el of document.body.querySelectorAll("*")) {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    if (r.right <= view + 1 && r.left >= -1) continue;
    let clip = false;
    let p = el.parentElement;
    while (p && p !== document.body && p !== document.documentElement) {
      const ox = getComputedStyle(p).overflowX;
      if (ox === "auto" || ox === "scroll" || ox === "hidden" || ox === "clip") { clip = true; break; }
      p = p.parentElement;
    }
    if (clip) continue;
    stick.push({
      tag: el.tagName,
      id: el.id || "",
      className: String(el.className).slice(0, 80),
      left: Math.round(r.left),
      right: Math.round(r.right),
      text: (el.innerText || "").trim().slice(0, 40),
    });
    if (stick.length >= 8) break;
  }
  return {
    innerWidth: view,
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    stick,
  };
})()`;

function slug(pathname) {
  return pathname === "/" ? "home" : pathname.replace(/^\//, "").replaceAll("/", "-");
}

class Cdp {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    ws.addEventListener("message", (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    const body = JSON.stringify({ id, method, params });
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(body);
    });
  }
}

async function jsonList() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (res.ok) return res.json();
    } catch {
      /* chrome still starting */
    }
    await sleep(250);
  }
  throw new Error("Chrome 调试端口没有起来");
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const chrome = spawn(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      `--remote-debugging-port=${PORT}`,
      "--no-first-run",
      `--user-data-dir=/tmp/k12-chrome-phase1-${PORT}`,
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  let failed = false;
  try {
    const version = await jsonList();
    const browser = new Cdp(new WebSocket(version.webSocketDebuggerUrl));
    await new Promise((resolve, reject) => {
      browser.ws.addEventListener("open", resolve);
      browser.ws.addEventListener("error", reject);
    });
    const { targetId } = await browser.send("Target.createTarget", { url: "about:blank" });
    const { webSocketDebuggerUrl } = (await fetch(`http://127.0.0.1:${PORT}/json/list`).then((r) => r.json())).find((t) => t.id === targetId);
    const page = new Cdp(new WebSocket(webSocketDebuggerUrl));
    await new Promise((resolve, reject) => {
      page.ws.addEventListener("open", resolve);
      page.ws.addEventListener("error", reject);
    });
    await page.send("Page.enable");
    await page.send("Runtime.enable");
    await page.send("Emulation.setDeviceMetricsOverride", {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true,
    });

    async function open(pathname) {
      await page.send("Page.navigate", { url: BASE + pathname });
      await sleep(1200);
      const result = await page.send("Runtime.evaluate", { expression: MEASURE, returnByValue: true });
      return result.result.value;
    }

    async function shot(name) {
      const { data } = await page.send("Page.captureScreenshot", { format: "png" });
      const file = `${OUT}/${name}.png`;
      const { writeFileSync } = await import("node:fs");
      writeFileSync(file, Buffer.from(data, "base64"));
      return file;
    }

    for (const pathname of PATHS) {
      const value = await open(pathname);
      const file = await shot(slug(pathname));
      const overflow = value.scrollWidth - value.clientWidth;
      const bad = overflow > 1 || value.stick.length > 0;
      if (bad) failed = true;
      console.log(`${pathname} inner=${value.innerWidth} scrollWidth=${value.scrollWidth} clientWidth=${value.clientWidth} 超出=${value.stick.length} ${file}`);
      for (const item of value.stick) console.log("  ", JSON.stringify(item));
    }

    await open("/gaokao/moni/math-1");
    await page.send("Runtime.evaluate", {
      expression: `document.querySelectorAll("button").forEach(b => { if (b.innerText.includes("开始计时")) b.click(); })`,
    });
    await sleep(400);
    const during = (await page.send("Runtime.evaluate", { expression: MEASURE, returnByValue: true })).result.value;
    await page.send("Runtime.evaluate", {
      expression: `document.querySelectorAll("button").forEach(b => { if (b.innerText.trim() === "答题卡") b.click(); })`,
    });
    await sleep(300);
    const sheet = (await page.send("Runtime.evaluate", { expression: MEASURE, returnByValue: true })).result.value;
    const examFile = await shot("math-1-exam");
    if (during.stick.length || sheet.stick.length || during.scrollWidth - during.clientWidth > 1 || sheet.scrollWidth - sheet.clientWidth > 1) failed = true;
    console.log(`/gaokao/moni/math-1 计时中 inner=${during.innerWidth} scrollWidth=${during.scrollWidth} 超出=${during.stick.length}`);
    for (const item of during.stick) console.log("  ", JSON.stringify(item));
    console.log(`/gaokao/moni/math-1 答题卡 scrollWidth=${sheet.scrollWidth} 超出=${sheet.stick.length} ${examFile}`);
    for (const item of sheet.stick) console.log("  ", JSON.stringify(item));

    await open("/");
    await page.send("Runtime.evaluate", { expression: `document.querySelector("summary")?.click()` });
    await sleep(200);
    const menu = (await page.send("Runtime.evaluate", { expression: MEASURE, returnByValue: true })).result.value;
    const menuFile = await shot("home-menu");
    if (menu.stick.length || menu.scrollWidth - menu.clientWidth > 1) failed = true;
    console.log(`/ 菜单 scrollWidth=${menu.scrollWidth} 超出=${menu.stick.length} ${menuFile}`);
    for (const item of menu.stick) console.log("  ", JSON.stringify(item));
  } finally {
    chrome.kill("SIGTERM");
  }
  if (failed) process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
