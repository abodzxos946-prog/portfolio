// QA «لِحَاء»: تجاوز/أخطاء/لقطات كل سيكشن عند 6 مقاسات + فحص قماش WebGL + reduced-motion
// التشغيل: npm run preview ثم node scripts/qa-check.mjs
import puppeteer from 'puppeteer-core';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
mkdirSync(path.join(root, 'shots'), { recursive: true });
const URL = process.env.QA_URL || 'http://127.0.0.1:4175/';
const WIDTHS = (process.env.QA_WIDTHS || '360,390,430,768,1024,1440').split(',').map(Number);
const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
if (!existsSync(chrome)) throw new Error('Chrome not found');
const browser = await puppeteer.launch({
  executablePath: chrome, headless: true,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const report = { widths: {} };

for (const w of WIDTHS) {
  const mobile = w < 768;
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
  await page.setViewport({ width: w, height: mobile ? 740 : 900, isMobile: mobile, hasTouch: mobile });
  await page.goto(URL, { waitUntil: 'networkidle0' });
  await sleep(4200); // لودر + خمول حزمة Three
  const info = await page.evaluate(() => {
    const bad = [];
    document.querySelectorAll('body *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if ((r.right > window.innerWidth + 1 || r.left < -1) && r.width > 2) {
        let clipped = false; let a = el.parentElement;
        while (a) { const ox = getComputedStyle(a).overflowX; if (ox === 'hidden' || ox === 'clip') { clipped = true; break; } a = a.parentElement; }
        if (!clipped) bad.push(`${el.className?.toString().slice(0, 30)}:${Math.round(r.right)}`);
      }
    });
    return {
      overflow: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
      bad: bad.slice(0, 5),
      dir: document.documentElement.dir,
      canvas: Boolean(document.querySelector('#webglCanvas')),
      webglFailed: document.documentElement.classList.contains('webgl-failed'),
      fallbackVisible: !document.querySelector('#bottleFallback')?.hidden,
      loaderGone: !document.querySelector('#loader'),
      scrollY: Math.round(window.scrollY),
    };
  });
  for (const [name, sel] of [['hero', '#hero'], ['signature', '#signature'], ['collection', '#collection'], ['notes', '#notes'], ['atelier', '#atelier'], ['cta', '#contact']]) {
    await page.evaluate((s) => document.querySelector(s)?.scrollIntoView(), sel);
    await sleep(1500);
    await page.screenshot({ path: path.join(root, 'shots', `qa-${w}-${name}.png`) });
  }
  report.widths[w] = { ...info, errors: errors.slice(0, 4) };
  console.log(`[${w}] overflow=${info.overflow}px bad=${info.bad.length} canvas=${info.canvas} failed=${info.webglFailed} fallback=${info.fallbackVisible} errors=${errors.length}`);
  await page.close();
}

// reduced motion
{
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)));
  await page.setViewport({ width: 390, height: 740, isMobile: true, hasTouch: true });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(URL, { waitUntil: 'networkidle0' });
  await sleep(3500);
  report.reduced = await page.evaluate(() => ({
    loader: Boolean(document.querySelector('#loader')),
    scrollY: Math.round(window.scrollY),
    ringAnim: getComputedStyle(document.querySelector('.ring-text-wrap')).animationName,
  }));
  report.reduced.errors = errors;
  console.log('reduced:', JSON.stringify(report.reduced));
  await page.close();
}

writeFileSync(path.join(root, 'shots', 'qa-report.json'), JSON.stringify(report, null, 1), 'utf8');
console.log('report written');
await browser.close();
