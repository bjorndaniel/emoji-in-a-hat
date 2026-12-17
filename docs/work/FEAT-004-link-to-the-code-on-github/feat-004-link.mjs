// Scripted browser checks for FEAT-004 via raw Chrome DevTools Protocol (no playwright available; no test framework, A5).
// Run from the worktree: CHROME=<chrome.exe> node docs/work/FEAT-004-link-to-the-code-on-github/feat-004-link.mjs
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { spawn } from "node:child_process";
const CHROME = process.env.CHROME || (fs.existsSync("C:/Program Files/Google/Chrome/Application/chrome.exe") ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : ""); if (!CHROME) { console.error("Set CHROME"); process.exit(2); }
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "f004-"));
const html = fs.readFileSync("index.html", "utf8").replace("requestAnimationFrame(loop);\n})();", "window.__eval = (s) => eval(s);\n  requestAnimationFrame(loop);\n})();");
if (!html.includes("__eval")) throw new Error("hook");
fs.writeFileSync(path.join(dir, "g.html"), html);
const url = "file:///" + path.join(dir, "g.html").replace(/\\/g, "/");
const port = 9300 + Math.floor(Math.random() * 500);
const proc = spawn(CHROME, ["--headless=new", "--remote-debugging-port=" + port, "--user-data-dir=" + path.join(dir, "p"), "--no-first-run", "about:blank"], { stdio: "ignore" });
let fails = 0; const ok = (n, c, x = "") => { console.log((c ? "PASS " : "FAIL ") + n + (c ? "" : " " + x)); if (!c) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let list; for (let i = 0; i < 50; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (list.length) break; } catch {} await sleep(200); }
const ws = new WebSocket((await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); const created = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const { res, rej } = pend.get(d.id); pend.delete(d.id); d.error ? rej(new Error(JSON.stringify(d.error))) : res(d.result); } else if (d.method === "Target.targetCreated") created.push(d.params.targetInfo); };
const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
await send("Target.setDiscoverTargets", { discover: true });
async function open(w, h, touch) {
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);
  await s("Page.enable"); await s("Runtime.enable");
  await s("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: touch });
  if (touch) await s("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await s("Page.navigate", { url }); await sleep(800);
  const page = { targetId, s,
    ev: async (e) => { const r = await s("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value; },
    key: async (key, code, vk, text) => { const b = { key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }; await s("Input.dispatchKeyEvent", { type: text ? "keyDown" : "rawKeyDown", ...b, text }); await s("Input.dispatchKeyEvent", { type: "keyUp", ...b }); await sleep(250); },
    click: async (x, y) => { for (const type of ["mousePressed", "mouseReleased"]) await s("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); await sleep(300); } };
  await s("Target.activateTarget", { targetId }).catch(() => {});
  return page;
}
let g0 = 0; const gh = async () => (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter((t) => t.url.startsWith(HREF)).length;
const waitGh = async () => { for (let i = 0; i < 20; i++) { if ((await gh()) > g0) return true; await sleep(250); } console.log("gh",await gh(),g0); return false; };
const ST = (p) => p.ev("__eval('state')");
const center = (p, sel) => p.ev(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
const HREF = "https://github.com/bjorndaniel/emoji-in-a-hat";
const gameOver = (p) => p.ev("__eval('score=7; endGame()'); 1");
// ---- desktop
let p = await open(1000, 800, false);
const info = (sc) => p.ev(`(()=>{const a=[...document.querySelectorAll('${sc} .code-link')];const l=a[0];const par=l.parentElement.parentElement;const hints=[...par.querySelectorAll('.hint')];return {n:a.length,href:l.href,text:l.textContent,target:l.target,rel:l.rel,after:hints.every(h=>h.compareDocumentPosition(l)&4),vis:l.getBoundingClientRect().height>0,below:hints.filter(h=>getComputedStyle(h).display!=='none').every(h=>h.getBoundingClientRect().bottom<=l.getBoundingClientRect().top+1)}})()`);
let a = await info("#start-screen");
ok("AC1 start link", a.n === 1 && a.href === HREF && a.text === "Check out the code on GitHub" && a.after && a.vis && a.below, JSON.stringify(a));
ok("AC2.2 start target/rel", a.target === "_blank" && a.rel.includes("noopener") && a.rel.includes("noreferrer"), JSON.stringify(a));
ok("E3.3 menu focus = Play", await p.ev("document.activeElement.id") === "play-btn", await p.ev("document.activeElement.id"));
// E3.2: focus body, Enter starts
await p.ev("document.activeElement.blur(); 1"); await p.key("Enter", "Enter", 13, "\r");
ok("E3.2 Enter starts from menu", await ST(p) === 1, await ST(p));
await gameOver(p); await sleep(200);
ok("E3.3 gameover focus = again-btn", await p.ev("document.activeElement.id") === "again-btn", await p.ev("document.activeElement.id"));
a = await info("#gameover-screen");
ok("AC1 E1.2 gameover link", a.n === 1 && a.href === HREF && a.text === "Check out the code on GitHub" && a.after && a.below, JSON.stringify(a));
ok("AC2.2 gameover target/rel", a.target === "_blank" && a.rel.includes("noopener") && a.rel.includes("noreferrer"));
ok("E1.4 pause/hud no link", await p.ev("document.querySelectorAll('#pause-screen .code-link, #hud .code-link').length") === 0);
ok("E1.4 exactly 2 links", await p.ev("document.querySelectorAll('.code-link').length") === 2);
// E3.1 reachable with Tab from the last button, then Enter -> popup, state stays OVER
await p.ev("document.getElementById('name-input').value='Ada'; document.getElementById('change-emoji-btn').focus(); 1");
await p.key("Tab", "Tab", 9);
ok("E3.1 Tab reaches Game Over link", await p.ev("document.activeElement===document.querySelector('#gameover-screen .code-link')"), await p.ev("document.activeElement.id||document.activeElement.className"));
g0 = await gh(); await p.key("Enter", "Enter", 13, "\r"); await sleep(500);
ok("E3.1 Enter on focused link opens new tab, game not restarted", await waitGh() && await ST(p) === 2, await ST(p));
ok("E2.1 original keeps score and typed name", await p.ev("document.getElementById('final-score').textContent") === "7" && await p.ev("document.getElementById('name-input').value") === "Ada");
ok("E3.1 focus stays on link after Enter", await p.ev("document.activeElement===document.querySelector('#gameover-screen .code-link')"));
await p.key(" ", "Space", 32, " ");
ok("E3.1 Space on focused link does not restart", await ST(p) === 2);
// click link with mouse -> blur -> Enter restarts
const [x, y] = await center(p, "#gameover-screen .code-link");
g0 = await gh(); await p.click(x, y); await sleep(500);
ok("E2.1 click opens new tab, still Game Over", await waitGh() && await ST(p) === 2);
ok("click blurs link", await p.ev("document.activeElement.classList.contains('code-link')") === false);
await p.key("Enter", "Enter", 13, "\r");
ok("Enter after click restarts", await ST(p) === 1, await ST(p));
// E4.1 contrast & outline
await gameOver(p);
await p.ev("document.querySelector('#gameover-screen .code-link').focus(); 1");
await p.key("Tab", "Tab", 9); await p.key("Tab", "Tab", 9, undefined);
const o = await p.ev(`(()=>{const l=document.querySelector('#gameover-screen .code-link');l.focus();const c=getComputedStyle(l);return {c:c.color,ow:parseFloat(c.outlineWidth),os:c.outlineStyle,fv:l.matches(':focus-visible')}})()`);
const lum = (c) => c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const m = o.c.match(/[\d.]+/g).map(Number); const al = m[3] ?? 1;
// lightest backdrop: the brightest page gradient stop (#302b63) and a conservative lighter tint (aurora)
const worst = Math.min(...[[0x30, 0x2b, 0x63], [0x5a, 0x3a, 0x8a]].map((bg) => { const fg = [0, 1, 2].map((k) => m[k] * al + bg[k] * (1 - al)); const [a1, b1] = [lum(fg), lum(bg)]; return (Math.max(a1, b1) + 0.05) / (Math.min(a1, b1) + 0.05); }));
ok("E4.1 link contrast >= 4.5:1", worst >= 4.5, worst.toFixed(2) + " " + o.c);
ok("E4.1 focus outline >= 2px, not none", o.fv && o.ow >= 2 && o.os !== "none", JSON.stringify(o));
// E3.2 Space from the menu starts the game
await p.ev("document.getElementById('change-emoji-btn').click(); document.activeElement.blur(); 1"); await sleep(200);
const stMenu = await ST(p);
await p.key(" ", "Space", 32, " ");
ok("E3.2 Space starts from menu", stMenu === 0 && await ST(p) === 1, stMenu + "->" + await ST(p));
// ---- touch 320
p = await open(320, 640, true);
a = await info("#start-screen");
ok("E1.3 touch start link visible", a.n === 1 && a.vis && a.after && a.below, JSON.stringify(a));
ok("E4.2 320px no h-scroll", await p.ev("document.documentElement.scrollWidth<=document.documentElement.clientWidth"), await p.ev("document.documentElement.scrollWidth+'/'+document.documentElement.clientWidth"));
ok("E4.2 height>=44", await p.ev("document.querySelector('#start-screen .code-link').getBoundingClientRect().height") >= 44);
ok("touch hint shown", await p.ev("getComputedStyle(document.querySelector('#start-screen .hint-coarse')).display") !== "none");
await p.ev("document.querySelector('#start-screen .code-link').scrollIntoView(); 1");
ok("E4.2 link within viewport width", await p.ev("(()=>{const r=document.querySelector('#start-screen .code-link').getBoundingClientRect();return r.left>=0&&r.right<=320})()"));
await p.ev("__eval('startGame()'); 1"); await gameOver(p);
a = await info("#gameover-screen");
ok("E1.3 touch gameover link visible", a.n === 1 && a.vis && a.after, JSON.stringify(a));
ok("E4.2 gameover 320 no h-scroll", await p.ev("document.documentElement.scrollWidth<=document.documentElement.clientWidth"));
// pause screen
await p.ev("__eval('startGame()'); 1"); await sleep(100); await p.ev("__eval('pauseGame()'); 1");
ok("E1.4 pause shown, no link", await p.ev("!document.getElementById('pause-screen').classList.contains('hidden') && !document.querySelector('#pause-screen .code-link')"));
ws.close(); proc.kill(); console.log(fails ? "FAILS " + fails : "ALL PASS"); process.exit(fails ? 1 : 0);
