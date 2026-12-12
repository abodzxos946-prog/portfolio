import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
const candidates = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const [w, h, mobile, tag] of [[390, 740, true, '390'], [768, 1024, false, '768']]) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)));
  await page.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
  await sleep(6000);
  await page.screenshot({ path: `shots/v27-hero-${tag}.png` });
  const layout0 = await page.evaluate(() => {
    const r = (sel) => { const el = document.querySelector(sel); if (!el) return null; const b = el.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom) }; };
    return { vh: window.innerHeight, vw: window.innerWidth, copy: r('#heroCopy'), frame: r('.bench-frame'), pour: r('.pour-scene'), notebook: r('.hero-notebook'), pencil: r('.hero-pencil') };
  });
  console.log(tag, 'start', JSON.stringify(layout0));
  await page.evaluate((yy) => window.scrollTo(0, yy), h * 0.55);
  await sleep(2000);
  await page.screenshot({ path: `shots/v27-heroMid-${tag}.png` });
  const layout = await page.evaluate(() => {
    const copy = document.querySelector('#heroCopy').getBoundingClientRect();
    const frame = document.querySelector('.bench-frame')?.getBoundingClientRect();
    return { copyBottom: Math.round(copy.bottom), vh: window.innerHeight, frameTop: frame ? Math.round(frame.top) : null, frameLeft: frame ? Math.round(frame.left) : null, frameRight: frame ? Math.round(frame.right) : null };
  });
  console.log(tag, JSON.stringify(layout), 'errors=', errors.length ? errors : 'none');
  await page.close();
}
await browser.close();
