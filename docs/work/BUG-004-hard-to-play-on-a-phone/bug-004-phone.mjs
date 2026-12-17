// Scripted browser checks for BUG-004 (hat size and touch drag). No test framework in this repo.
// Run: node docs/work/BUG-004-hard-to-play-on-a-phone/bug-004-phone.mjs   (needs PW_CORE = path to playwright-core, CHROME = path to Chrome/Edge)
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url);
if (!process.env.PW_CORE || !process.env.CHROME) {
  console.error("Set PW_CORE (path to the playwright-core package) and CHROME (path to a Chrome/Edge executable).");
  process.exit(2);
}
const { chromium } = require(process.env.PW_CORE);
const exe = process.env.CHROME;
// The game lives in an IIFE; add a hook that evaluates code inside it.
const html = fs.readFileSync("index.html", "utf8").replace("requestAnimationFrame(loop);\n})();", "window.__eval = (s) => eval(s);\n  requestAnimationFrame(loop);\n})();");
if (!html.includes("__eval")) throw new Error("hook not injected");
let fails = 0;
const eq = (name, got, want, tol = 0.01) => {
  const ok = typeof want === "number" ? Math.abs(got - want) <= tol : got === want;
  console.log((ok ? "PASS " : "FAIL ") + name + " got=" + got + " want=" + want);
  if (!ok) fails++;
};
const browser = await chromium.launch({ executablePath: exe });
async function fresh(w, h = 800) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
  page.on("pageerror", (e) => console.log("PAGEERR", e.message)); await page.route("http://game.test/", (r) => r.fulfill({ contentType: "text/html", body: html })); await page.goto("http://game.test/");
  await page.click("#play-btn");
  await ev(page, "emojis = []; spawnTimer = -1e9");
  return page;
}
const ev = (page, expr) => page.evaluate((s) => window.__eval(s), expr);
const touch = (page, type, id, x, pointerType = "touch") =>
  page.evaluate(([type, id, x, pointerType]) => window.__eval("canvas").dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType, clientX: x, clientY: 400, bubbles: true, isPrimary: id === 1 })), [type, id, x, pointerType]);
const upTouch = (page, id, x) => page.evaluate(([id, x]) => window.dispatchEvent(new PointerEvent("pointerup", { pointerId: id, pointerType: "touch", clientX: x })), [id, x]);

// AC1
for (const [w, want] of [[375, 93.75], [320, 90], [640, 160], [1920, 160]]) {
  const p = await fresh(w);
  eq(`E1 W=${w} hat.w`, await ev(p, "hat.w"), want);
  if (w === 375) {
    await ev(p, "activatePowerUp('BIGGER', 100, 100)");
    eq("E1.4 bigger", await ev(p, "hat.w"), 140.625);
    await ev(p, "activePowerUps.clear(); setHatWidth()");
    eq("E1.4 expired", await ev(p, "hat.w"), 93.75);
    // E1.5 resize mid-round, hat at right edge
    await ev(p, "hat.x = W - hat.w/2; hat.targetX = hat.x");
    await p.setViewportSize({ width: 320, height: 800 });
    await p.waitForTimeout(100);
    eq("E1.5 w after resize", await ev(p, "hat.w"), 90);
    eq("E1.5 targetX clamped", await ev(p, "hat.targetX"), 275);
    eq("E1.5 on screen", await ev(p, "hat.x + hat.w/2 <= W && hat.x - hat.w/2 >= 0"), true);
    // E4.2 proportions
    eq("E4.2 hat.h at 320", await ev(p, "hat.h"), 92 * 90 / 160);
  }
  await p.close();
}
// E4.2 drawing follows the factor: on-screen crown width = 0.6 * hat.w, brim shadow = 1.1 * hat.w
for (const w of [375, 320]) {
  const p = await fresh(w);
  const r = await ev(p, `(() => {
    const out = {}; const fr = ctx.fillRect.bind(ctx), el = ctx.ellipse.bind(ctx);
    ctx.fillRect = (x, y, wd, h) => { if (!out.band) out.band = wd * ctx.getTransform().a / DPR; return fr(x, y, wd, h); };
    ctx.ellipse = (x, y, rx, ry, ...r) => { if (!out.shadow) out.shadow = rx * ctx.getTransform().a / DPR; return el(x, y, rx, ry, ...r); };
    hat.vx = 0; drawHat();
    delete ctx.fillRect; delete ctx.ellipse; return { band: out.band, shadow: out.shadow, w: hat.w };
  })()`);
  eq(`E4.2 crown/hat ratio W=${w}`, r.band / r.w, 0.6, 0.001);
  eq(`E4.2 brim shadow width W=${w}`, r.shadow * 2 / r.w, 1.1, 0.001);
  await p.close();
}

// AC2
{
  const p = await fresh(375);
  await ev(p, "hat.x = 100; hat.targetX = null");
  await touch(p, "pointerdown", 1, 300);
  eq("E2.1 no jump targetX", await ev(p, "hat.targetX"), null);
  await touch(p, "pointermove", 1, 340);
  eq("E2.2 targetX", await ev(p, "hat.targetX"), 140);
  // E2.3 overshoot at right edge then reverse
  await touch(p, "pointermove", 1, 1000);
  const max = await ev(p, "W - hat.w/2");
  eq("E2.3 clamped", await ev(p, "hat.targetX"), max);
  await touch(p, "pointermove", 1, 990);
  eq("E2.3 reverse 10 px at once", await ev(p, "hat.targetX"), max - 10);
  // E2.6 second finger ignored
  const before = await ev(p, "hat.targetX");
  await touch(p, "pointerdown", 2, 50);
  await touch(p, "pointermove", 2, 10);
  eq("E2.6 second finger no move", await ev(p, "hat.targetX"), before);
  await touch(p, "pointermove", 1, 980);
  eq("E2.6 first finger still own delta", await ev(p, "hat.targetX"), before - 10);
  await upTouch(p, 2, 10); // lifting the second finger leaves the first drag alone
  await touch(p, "pointermove", 1, 970);
  eq("E2.6 first finger after second lifts", await ev(p, "hat.targetX"), before - 20);
  // E2.4 lift, put down elsewhere
  await upTouch(p, 1, 970);
  const t = await ev(p, "hat.targetX");
  await touch(p, "pointerdown", 3, 20);
  eq("E2.4 no jump", await ev(p, "hat.targetX"), t);
  await touch(p, "pointermove", 3, 30);
  eq("E2.4 next drag relative", await ev(p, "hat.targetX"), t + 10);
  // pen behaves as touch
  await upTouch(p, 3, 30);
  const t2 = await ev(p, "hat.targetX");
  await touch(p, "pointerdown", 4, 200, "pen");
  await touch(p, "pointermove", 4, 205, "pen");
  eq("pen relative", await ev(p, "hat.targetX"), t2 + 5);
  await upTouch(p, 4, 205);
  // E2.5 finger rests across pause countdown
  await ev(p, "hat.targetX = null; hat.x = 150");
  await ev(p, "pauseGame(); resumeGame()");
  eq("E2.5 in countdown", await ev(p, "state === STATE.COUNTDOWN"), true);
  await touch(p, "pointerdown", 5, 200);
  await touch(p, "pointermove", 5, 260);
  eq("E2.5 countdown no move", await ev(p, "hat.targetX"), null);
  await ev(p, "state = STATE.PLAY");
  await touch(p, "pointermove", 5, 270);
  eq("E2.5 after play +10", await ev(p, "hat.targetX"), 160);
  // E1.5 resize during a drag ends the drag
  await upTouch(p, 5, 270);
  await ev(p, "hat.targetX = 100; hat.x = 100");
  await touch(p, "pointerdown", 6, 200);
  await touch(p, "pointermove", 6, 210);
  eq("E1.5 drag before resize", await ev(p, "hat.targetX"), 110);
  await p.setViewportSize({ width: 360, height: 800 });
  await p.waitForTimeout(100);
  const tr = await ev(p, "hat.targetX");
  await touch(p, "pointermove", 6, 400);
  eq("E1.5 drag ended by resize", await ev(p, "hat.targetX"), tr);
  await upTouch(p, 6, 400);
  await p.close();
}

// AC3 desktop
{
  const p = await fresh(1920, 900);
  await p.mouse.move(700, 400);
  eq("E3.1 mouse absolute", await ev(p, "hat.targetX"), 700);
  eq("E3.1 desktop hat", await ev(p, "hat.w"), 160);
  await ev(p, "hat.targetX = null");
  await p.evaluate(() => window.__eval("canvas").dispatchEvent(new PointerEvent("pointerdown", { pointerId: 9, pointerType: "mouse", clientX: 700, clientY: 400, bubbles: true })));
  eq("E3 mouse click sets target", await ev(p, "hat.targetX"), 700);
  await ev(p, "hat.targetX = null; hat.x = 500");
  await p.keyboard.down("ArrowRight");
  await p.waitForTimeout(200);
  await p.keyboard.up("ArrowRight");
  eq("E3.2 keyboard moves right", await ev(p, "hat.x > 500 && hat.x <= 500 + 1500 * 0.4"), true);
  await p.close();
}

// Left edge: keyboard stops at the left edge, drag past it clamps targetX
{
  const p = await fresh(375);
  await ev(p, "hat.x = 100; hat.targetX = null");
  await p.keyboard.down("ArrowLeft");
  await p.waitForTimeout(400);
  await p.keyboard.up("ArrowLeft");
  eq("E2.3 keyboard left edge", await ev(p, "hat.x"), await ev(p, "hat.w / 2"));
  await ev(p, "hat.x = 100; hat.targetX = 100");
  await touch(p, "pointerdown", 7, 300);
  await touch(p, "pointermove", 7, 0);
  eq("E2.3 drag left edge", await ev(p, "hat.targetX"), await ev(p, "hat.w / 2"));
  await upTouch(p, 7, 0);
  await p.close();
}

// AC4
{
  const p = await fresh(375);
  await ev(p, "hat.x = 200; hat.targetX = null");
  await ev(p, "emojis = [{x: hat.x, y: hat.y - hat.h + 5, size: 48, vy: 0, vx: 0, rot: 0, vrot: 0, wobble: 0, ch: '🍎', emoji: '🍎', t: 0}]");
  eq("E4.1 mouth catches centre", await ev(p, "isInHatMouth(hat.x, hat.y - hat.h + 5, 48)"), true);
  eq("E4.1 mouth = 60% of hat.w", await ev(p, "!isInHatMouth(hat.x + hat.w*0.3 + 48*0.25 + 1, hat.y - hat.h + 5, 48) && isInHatMouth(hat.x + hat.w*0.3 + 48*0.25 - 1, hat.y - hat.h + 5, 48)"), true);
  await p.close();
}
await browser.close();
console.log(fails ? `${fails} FAILED` : "ALL PASSED");
process.exit(fails ? 1 : 0);
