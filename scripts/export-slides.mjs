#!/usr/bin/env node
/**
 * Export the deck as a PPTX that plays like the live deck: one PowerPoint
 * slide per build, animated diagrams as GIFs that play once and hold.
 *
 * One headless Chrome is driven over the DevTools protocol with the deck in
 * export mode (`?export=1`: bare 1600×900 stage, no HUD) and every Flow
 * diagram static (`?t=hold`), so each build renders exactly as it looks when
 * the presenter stops clicking.
 *
 * Builds. Every fragment step of every slide becomes its own PowerPoint slide
 * (`01-0`, `01-1`, …), and the builds after the first get a fast fade, the
 * way a Frag fades in. Clicking through the PPTX is clicking through the deck.
 *
 * Animation. A Flow diagram animates where the live deck animates it:
 *   - on the slide's first build it plays from 0 to its hold frame;
 *   - on a later build it plays only if its hold frame moved, from the previous
 *     build's hold to the new one. That is the segmented playback of the
 *     `resumeOnStep` diagrams (ExposureCompile: draw-in, then compile; one
 *     edge, then the agent changes shape). A plain diagram's hold doesn't move
 *     with the step, so its later builds are stills, as on stage.
 * Frames are rendered through Flow's `window.__flow.seek` hook at the stills'
 * pixel density and encoded once at full quality: lanczos downscale, one
 * 256-colour palette per animation, light error-diffusion dither, played once
 * (`--loop` to repeat).
 *
 * Usage
 *   pnpm export                          build, serve, export to export/, clean up
 *   pnpm export -- --scale 3             4800×2700 stills (default 2 → 3200×1800)
 *   pnpm export -- --gif-width 2400      GIF width in px (default 1920)
 *   pnpm export -- --fps 25              animation frame rate (default 25: GIF delays are whole centiseconds)
 *   pnpm export -- --video mp4           animations as H.264 video with the hold frame as cover
 *   pnpm export -- --video both          MP4 on the slide, GIF written alongside
 *   pnpm export -- --video none          stills only
 *   pnpm export -- --loop                GIFs repeat forever instead of playing once
 *   pnpm export -- --final-only          one slide per slide, at its last build
 *   pnpm export -- --only 8,9,21         a subset (deck slide numbers)
 *   pnpm export -- --name my-deck        PPTX file name (default agntcon-mcpcon-beyond-mcp)
 *   pnpm export -- --base http://localhost:4173   use a server you already run
 *   pnpm export -- --no-build            skip `vite build` (dist/ must exist)
 *   pnpm export -- --keep-frames         keep the per-frame PNGs under export/frames/
 *
 * Output goes to export/ (gitignored), never under dist/, which the build empties.
 */
import { execFileSync, spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");

// ── Options ──────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : dflt;
};
const flag = (name) => args.includes(`--${name}`);

const BASE_ARG = opt("base", "");
const OUT = resolve(root, opt("out", "export"));
const NAME = opt("name", "agntcon-mcpcon-beyond-mcp");
const TITLE = opt("title", "Beyond MCP · The Enterprise Knowledge Layer");
const SCALE = Number(opt("scale", "2"));
const GIF_W = Number(opt("gif-width", "1920"));
const VIDEO = opt("video", "gif"); // none | gif | mp4 | both
const FPS = Number(opt("fps", "25"));
const LOOP = flag("loop");
const BUILDS = !flag("final-only");
const KEEP_FRAMES = flag("keep-frames");
const ONLY = opt("only", "")
  .split(",")
  .map((s) => Number(s.trim()))
  .filter((n) => n > 0);
if (!["none", "gif", "mp4", "both"].includes(VIDEO)) {
  console.error(`--video must be none, gif, mp4 or both (got ${VIDEO})`);
  process.exit(1);
}

const CHROME =
  process.env.CHROME ||
  ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(
    existsSync,
  );
if (!CHROME) {
  console.error("No Chrome found. Set CHROME=/path/to/chrome.");
  process.exit(1);
}
const FFMPEG = process.env.FFMPEG || "ffmpeg";
if (VIDEO !== "none") {
  try {
    execFileSync(FFMPEG, ["-version"], { stdio: "ignore" });
  } catch {
    console.error(`Animations need ffmpeg on PATH (or FFMPEG=/path/to/ffmpeg): brew install ffmpeg, or --video none`);
    process.exit(1);
  }
}

// ── Slide order and step counts, from the `slides` array the app renders ──
// App.tsx picks the deck (`import { slides } from "./mcpcon"`); read that file.
const app = readFileSync(resolve(root, "src/App.tsx"), "utf8");
const deckFile = `src/${/import\s*\{\s*slides\s*\}\s*from\s*"\.\/([\w/-]+)"/.exec(app)?.[1] ?? "slides"}.tsx`;
const src = readFileSync(resolve(root, deckFile), "utf8");
const block = src.slice(src.indexOf("export const slides"));
// Props are allowed (`<ScenarioSlide n={1} … />`) so every entry is counted.
const defs = [...block.matchAll(/\{\s*(?:steps:\s*(\d+),\s*)?render:\s*\(\)\s*=>\s*<(\w+)[^>]*\/>\s*\}/g)].map((m) => ({
  name: m[2],
  steps: Number(m[1] ?? 0),
}));
if (!defs.length) {
  console.error(`Could not read the slides array from ${deckFile}`);
  process.exit(1);
}

// ── Serve the built deck (unless --base points at a running server) ──
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const freePort = () =>
  new Promise((res, rej) => {
    const srv = createServer();
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => res(port));
    });
    srv.on("error", rej);
  });
const waitFor = async (url, ms = 15000) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {}
    await sleep(200);
  }
  throw new Error(`server at ${url} did not answer within ${ms} ms`);
};

let BASE = BASE_ARG;
let server = null;
let chrome = null;
const cleanup = () => {
  if (server && !server.killed) server.kill();
  if (chrome && !chrome.killed) chrome.kill();
};
process.on("exit", cleanup);
process.on("SIGINT", () => {
  cleanup();
  process.exit(130);
});

if (!BASE) {
  if (!flag("no-build")) {
    process.stdout.write("vite build … ");
    execFileSync("pnpm", ["build"], { cwd: root, stdio: ["ignore", "ignore", "inherit"] });
    console.log("ok");
  } else if (!existsSync(resolve(root, "dist/index.html"))) {
    console.error("dist/index.html missing: run `pnpm build` or drop --no-build");
    process.exit(1);
  }
  const port = await freePort();
  BASE = `http://127.0.0.1:${port}`;
  server = spawn("pnpm", ["exec", "vite", "preview", "--port", String(port), "--strictPort", "--host", "127.0.0.1"], {
    cwd: root,
    stdio: "ignore",
  });
  await waitFor(`${BASE}/`);
  console.log(`serving dist/ at ${BASE}`);
}

mkdirSync(OUT, { recursive: true });

// ── Chrome over the DevTools protocol ────────────────────────────────
const launchChrome = () =>
  new Promise((res, rej) => {
    chrome = spawn(
      CHROME,
      [
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--no-first-run",
        "--force-color-profile=srgb",
        "--remote-debugging-port=0",
        "--window-size=1600,900",
        "about:blank",
      ],
      { stdio: ["ignore", "ignore", "pipe"] },
    );
    let err = "";
    chrome.stderr.on("data", (d) => {
      err += d.toString();
      const m = /DevTools listening on (ws:\/\/[^\s]+)/.exec(err);
      if (m) res(m[1]);
    });
    chrome.on("exit", (code) => rej(new Error(`Chrome exited (${code}) before DevTools came up:\n${err}`)));
    setTimeout(() => rej(new Error("Chrome did not expose DevTools within 15 s")), 15000);
  });

const browserWs = await launchChrome();
const httpBase = browserWs.replace(/^ws:\/\/([^/]+).*$/, "http://$1");
let pageTarget = null;
for (let i = 0; i < 50 && !pageTarget; i++) {
  const list = await (await fetch(`${httpBase}/json/list`)).json();
  pageTarget = list.find((t) => t.type === "page");
  if (!pageTarget) await sleep(100);
}
if (!pageTarget) throw new Error("No page target in Chrome");

const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
await new Promise((res, rej) => {
  ws.onopen = res;
  ws.onerror = rej;
});
let nextId = 1;
const pending = new Map();
const listeners = new Map();
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { res, rej } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) rej(new Error(`${msg.error.message} ${msg.error.data ?? ""}`));
    else res(msg.result);
  } else if (msg.method && listeners.has(msg.method)) {
    for (const fn of listeners.get(msg.method)) fn(msg.params);
  }
};
const cdp = (method, params = {}) =>
  new Promise((res, rej) => {
    const id = nextId++;
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });
const once = (method) =>
  new Promise((res) => {
    const set = listeners.get(method) ?? new Set();
    const fn = (p) => {
      set.delete(fn);
      res(p);
    };
    set.add(fn);
    listeners.set(method, set);
  });
const evaluate = async (expression, awaitPromise = false) => {
  const r = await cdp("Runtime.evaluate", { expression, awaitPromise, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text ?? "evaluate failed");
  return r.result.value;
};
const screenshot = async (file) => {
  const { data } = await cdp("Page.captureScreenshot", { format: "png" });
  writeFileSync(file, Buffer.from(data, "base64"));
};

await cdp("Page.enable");
await cdp("Runtime.enable");
// Stills and animation frames share one pixel density, so a GIF's last frame
// is the build's still, only downscaled.
await cdp("Emulation.setDeviceMetricsOverride", { width: 1600, height: 900, deviceScaleFactor: SCALE, mobile: false });

let shotSeq = 0;
const openSlide = async (n, step) => {
  // A unique query param forces a real navigation even though only the hash differs.
  const url = `${BASE}/?export=1&t=hold&loop=0&_=${++shotSeq}#${n}.${step}`;
  const loaded = once("Page.loadEventFired");
  await cdp("Page.navigate", { url });
  await loaded;
  await evaluate("document.fonts.ready.then(() => true)", true);
  // Images decoded and two frames painted, then the longest CSS transition
  // (the concept graph's 600 ms reflow plus its 450 ms delay) has settled.
  await evaluate(
    "Promise.all([...document.images].map((i) => i.decode().catch(() => {}))).then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))))",
    true,
  );
  await sleep(1100);
  const ok = await evaluate("!!document.querySelector('section.slide')");
  if (!ok) {
    console.error(`\nThe deck did not render at ${url}. Is the built deck served there?`);
    process.exit(1);
  }
  return url;
};

const describe = () =>
  evaluate(`(() => {
    const s = document.querySelector('section.slide');
    if (!s) return { notes: "", alt: "" };
    const parts = [s.querySelector(':scope > .kicker')?.innerText, s.querySelector('.slide-body')?.innerText];
    const notes = parts.filter(Boolean).join('\\n').replace(/\\n{3,}/g, '\\n\\n').trim();
    const alt = (s.querySelector('h1, h2')?.innerText ?? s.querySelector(':scope > .kicker')?.innerText ?? "").replace(/\\s+/g, ' ').trim();
    return { notes, alt };
  })()`);

// ── Animation frames → gif / mp4 ─────────────────────────────────────
const encode = (framesDir, base, cover) => {
  const outputs = { cover };
  const input = ["-hide_banner", "-loglevel", "error", "-y", "-framerate", String(FPS), "-i", resolve(framesDir, "f%05d.png")];
  if (VIDEO === "gif" || VIDEO === "both") {
    const gif = `${base}.gif`;
    // One palette from every frame (the diagrams fade, so the in-between tints
    // matter), error diffusion instead of an ordered pattern, and only the
    // changed rectangle re-encoded per frame. -loop -1 plays once and parks
    // on the last frame, which is the build's hold frame.
    execFileSync(FFMPEG, [
      ...input,
      "-vf",
      `scale=${GIF_W}:-1:flags=lanczos+accurate_rnd+full_chroma_int,split[a][b];[a]palettegen=max_colors=256:stats_mode=full:reserve_transparent=0[p];[b][p]paletteuse=dither=sierra2_4a:diff_mode=rectangle`,
      "-loop",
      LOOP ? "0" : "-1",
      gif,
    ]);
    outputs.gif = gif;
  }
  if (VIDEO === "mp4" || VIDEO === "both") {
    const mp4 = `${base}.mp4`;
    execFileSync(FFMPEG, [
      ...input,
      "-vf",
      `scale=${GIF_W}:-2:flags=lanczos`,
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-crf",
      "14",
      "-tune",
      "animation",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      mp4,
    ]);
    outputs.mp4 = mp4;
  }
  return outputs;
};

// ── Render every build ───────────────────────────────────────────────
const shots = [];
for (let i = 0; i < defs.length; i++) {
  const d = defs[i];
  const n = i + 1;
  if (ONLY.length && !ONLY.includes(n)) continue;
  const stepList = BUILDS ? Array.from({ length: d.steps + 1 }, (_, k) => k) : [d.steps];
  let prevHold = null; // the diagram's hold frame on the previous build
  for (const step of stepList) {
    const stem = `${String(n).padStart(2, "0")}${BUILDS ? `-${step}` : ""}`;
    const file = resolve(OUT, `${stem}.png`);
    process.stdout.write(`slide ${n}/${defs.length} build ${step}/${d.steps} ${d.name} … `);
    await openSlide(n, step);
    await screenshot(file);
    const { notes, alt } = await describe();
    const shot = { n, step, name: d.name, file, notes, alt, media: null };

    const roots = VIDEO === "none" ? [] : await evaluate("window.__flow ? window.__flow.roots() : []");
    if (roots.length) {
      const hold = Math.max(...roots.map((r) => r.holdAt));
      const speed = Math.max(...roots.map((r) => r.speed || 1));
      // Entering the slide plays from the start; a later build plays only the
      // segment its click releases (nothing, for a diagram that isn't segmented).
      // A segment too short to read as motion (DemoEdge's 200 ms settle) stays a still.
      const from = prevHold === null ? 0 : prevHold;
      prevHold = hold;
      if ((hold - from) / speed >= 400) {
        const frames = Math.ceil(((hold - from) / speed / 1000) * FPS) + 1;
        const framesDir = resolve(OUT, "frames", stem);
        mkdirSync(framesDir, { recursive: true });
        for (let f = 0; f < frames; f++) {
          const t = Math.min(from + (f / FPS) * 1000 * speed, hold);
          await evaluate(`window.__flow.seek(${t}); true`);
          await screenshot(resolve(framesDir, `f${String(f).padStart(5, "0")}.png`));
        }
        process.stdout.write(`${frames} frames (${Math.round(from)}→${Math.round(hold)} ms) → ffmpeg … `);
        shot.media = encode(framesDir, resolve(OUT, stem), file);
        if (!KEEP_FRAMES) rmSync(framesDir, { recursive: true, force: true });
      }
    }
    shots.push(shot);
    console.log("ok");
  }
}
if (!KEEP_FRAMES) rmSync(resolve(OUT, "frames"), { recursive: true, force: true });

// ── PPTX ─────────────────────────────────────────────────────────────
const { default: PptxGenJS } = await import("pptxgenjs");
const pptx = new PptxGenJS();
pptx.layout = "LAYOUT_WIDE"; // 13.333 × 7.5 in, 16:9
pptx.title = TITLE;
pptx.author = "Jeremy Adams · Neo4j";
const full = { x: 0, y: 0, w: "100%", h: "100%" };
for (const s of shots) {
  const slide = pptx.addSlide();
  slide.background = { color: "FFFFFF" };
  const altText = s.alt || s.name;
  if (s.media?.mp4) {
    const cover = `image/png;base64,${readFileSync(s.media.cover).toString("base64")}`;
    slide.addMedia({ type: "video", path: s.media.mp4, cover, ...full });
  } else if (s.media?.gif) {
    slide.addImage({ path: s.media.gif, altText, ...full });
  } else {
    slide.addImage({ path: s.file, altText, ...full });
  }
  if (s.notes) slide.addNotes(s.notes);
}

// pptxgenjs has no slide transitions, so add them to the slide XML: a build
// after the first fades in fast, like a Frag; a new slide cuts, as on stage.
const require = createRequire(import.meta.url);
const JSZip = require(createRequire(require.resolve("pptxgenjs")).resolve("jszip"));
const zip = await JSZip.loadAsync(await pptx.write({ outputType: "nodebuffer" }));
for (let k = 0; k < shots.length; k++) {
  if (!BUILDS || shots[k].step === 0) continue;
  const path = `ppt/slides/slide${k + 1}.xml`;
  const xml = await zip.file(path).async("string");
  zip.file(path, xml.replace("</p:clrMapOvr>", '</p:clrMapOvr><p:transition spd="fast"><p:fade/></p:transition>'));
}
const pptxPath = resolve(OUT, `${NAME}.pptx`);
writeFileSync(pptxPath, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));

const animated = shots.filter((s) => s.media).length;
const slideCount = new Set(shots.map((s) => s.n)).size;
console.log(
  `\n${slideCount} slides as ${shots.length} builds${animated ? ` (${animated} animated as ${VIDEO})` : ""} → ${pptxPath}`,
);
ws.close();
cleanup();
