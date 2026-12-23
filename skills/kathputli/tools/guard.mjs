// node guard.mjs <project folder> [step seconds] : plays the whole scene and fails on any joint fault. Run before every render.
import http from "http"; import fs from "fs"; import path from "path"; import { createRequire } from "module"; import os from "os";
const dir = path.resolve(process.argv[2]), step = +(process.argv[3] || 1 / 12);
const home = os.homedir(), caches = [process.env.npm_config_cache, process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "npm-cache"), path.join(home, ".npm")].filter(Boolean).map((c) => path.join(c, "_npx")).filter((c) => fs.existsSync(c));
const at = caches.flatMap((c) => fs.readdirSync(c).map((d) => path.join(c, d, "node_modules/puppeteer-core"))).find((d) => fs.existsSync(d));
if (!at) { console.log("GUARD: puppeteer-core not found, run any hyperframes snapshot once"); process.exit(2); }
const pp = createRequire(path.join(at, "package.json"))(at), exe = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((f) => f && fs.existsSync(f));
if (!exe) { console.log("GUARD: Chrome not found, set CHROME_PATH"); process.exit(2); }
const type = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".wav": "audio/wav" };
const srv = http.createServer((q, s) => { const f = path.join(dir, decodeURIComponent(q.url.split("?")[0])); if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { "content-type": type[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(s); }).listen(0, "127.0.0.1");
await new Promise((r) => srv.once("listening", r));
const b = await pp.launch({ executablePath: exe, headless: true, args: [...(process.platform === "win32" ? ["--use-angle=d3d11"] : []), "--enable-gpu", "--ignore-gpu-blocklist"] });
let bad = 0;
try {
  const p = await b.newPage(); p.on("pageerror", (e) => console.log("page error:", e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await p.waitForFunction("window.__sceneReady", { timeout: 60000 });
  const n = await p.evaluate("window.GUARD ? GUARD.cards.length : -1");
  if (n < 1) { console.log("GUARD: the scene registers no parts, nothing was checked"); bad = 1; } else {
    const dur = await p.evaluate("SCENE.DUR"), seen = {}; let frames = 0;
    await p.evaluate("GUARD.dry = true");
    for (let t = 0; t < dur; t += step, frames++) for (const f of await p.evaluate((t) => { SCENE.draw(t); return GUARD.check(); }, t)) { const k = f.kind + "  " + f.what, s = (seen[k] ||= { from: t, n: 0, px: 0 }); s.n++; s.to = t; if (f.px > s.px) Object.assign(s, { px: f.px, worst: t, at: f.at }); }
    for (const [k, s] of Object.entries(seen).sort((a, b) => b[1].px - a[1].px)) { bad++; console.log(`FAIL ${k}  ${s.from.toFixed(2)}-${s.to.toFixed(2)}s, ${s.n} frames, worst ${s.px}px at ${s.worst.toFixed(2)}s (${s.at.map((v) => Math.round(v * 2.5))})`); }
    // picture of each worst moment, fault ringed
    const shots = Object.entries(seen).filter(([, s]) => s.at[0]).slice(0, 6); if (shots.length) await p.evaluate("GUARD.dry = false");
    for (const [i, [, s]] of shots.entries()) { const u = await p.evaluate((t, at) => { SCENE.draw(t); const c = document.getElementById("stage"), q = document.createElement("canvas"), g = q.getContext("2d"), k = c.width / 432; q.width = q.height = 480; const x = at[0] * k - 240, y = at[1] * k - 240; g.drawImage(c, -x, -y); g.strokeStyle = "#0ff"; g.lineWidth = 3; g.beginPath(); g.arc(240, 240, 90, 0, 7); g.stroke(); return q.toDataURL("image/jpeg", .9); }, s.worst, s.at); fs.writeFileSync(path.join(dir, `guard_${i + 1}.jpg`), Buffer.from(u.split(",")[1], "base64")); }
    console.log(bad ? `GUARD: ${bad} faults, ${frames} frames, ${n} parts. Do not render.` : `GUARD: clean, ${frames} frames, ${n} parts.`);
  }
} finally { await b.close(); srv.close(); }
process.exit(bad ? 1 : 0);
