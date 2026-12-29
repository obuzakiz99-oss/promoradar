// Render an HTML scene to MP4, frame by frame (no dropped frames, same result every run).
// The page must set window.DURATION (seconds) and window.draw(t); optional window.ready = Promise (fonts, images).
// Usage: node .claude/skills/video/render.mjs scene.html out.mp4 [--audio=mix.wav] [--size=1080x1920] [--fps=30]
import { spawn, execSync } from "node:child_process";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";

const [scene, out] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const opt = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
if (!scene || !out) { console.error("usage: render.mjs scene.html out.mp4 [--audio=] [--size=] [--fps=]"); process.exit(2); }
const [width, height] = opt("size", "1080x1920").split("x").map(Number), fps = Number(opt("fps", 30)), audio = opt("audio");

let pw;
try { pw = createRequire(path.resolve("package.json"))("playwright"); }
catch { pw = createRequire(path.join(execSync("npm root -g").toString().trim(), "x.js"))("playwright"); }
const browser = await pw.chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });   // WebGL without a video card
try {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => { console.error("PAGE ERROR:", e.message); process.exitCode = 1; });
  await page.goto(pathToFileURL(path.resolve(scene)).href);
  await page.evaluate(() => Promise.all([document.fonts.ready, window.ready]));
  const T = await page.evaluate(() => typeof window.draw === "function" && window.DURATION);
  if (!(T > 0)) throw new Error("the page must set window.DURATION and window.draw(t)");

  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(fps), "-i", "-",
    ...(audio ? ["-i", audio, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,apad", "-c:a", "aac", "-b:a", "192k", "-ar", "48000"] : []),
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-t", String(T), "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
  const closed = new Promise((ok, bad) => { ff.on("error", bad); ff.on("close", (c) => (c ? bad(new Error(`ffmpeg exit ${c}`)) : ok())); });
  ff.stdin.on("error", () => {});   // the real reason comes from ffmpeg's own exit
  const n = Math.round(T * fps);
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => window.draw(t), i / fps);
    const jpg = await page.screenshot({ type: "jpeg", quality: 93 });
    if (!ff.stdin.write(jpg)) await Promise.race([new Promise((r) => ff.stdin.once("drain", r)), closed]);
    if (i % 60 === 0) console.log(`frame ${i}/${n}`);
  }
  ff.stdin.end();
  await closed;
  console.log(`done ${out} ${T}s`);
} finally { await browser.close(); }
