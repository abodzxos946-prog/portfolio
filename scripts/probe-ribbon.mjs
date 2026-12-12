import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
const candidates = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const [w, h, mobile, tag] of [[1440, 900, false, '1440'], [390, 740, true, '390']]) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)));
  await page.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
  await sleep(2800);
  const top = await page.evaluate(() => {
    const el = document.querySelector('#ribbon');
    return Math.round(el.getBoundingClientRect().top + window.scrollY);
  });
  const x0 = async () => page.evaluate(() =>
    Math.round(document.querySelectorAll('.ribbon-card')[3].getBoundingClientRect().left));
  await page.evaluate((y) => window.scrollTo(0, y), top - 60);
  await sleep(1400);
  const before = await x0();
  await page.screenshot({ path: `shots/ribbon-${tag}-a.png` });
  await page.evaluate((y) => window.scrollTo(0, y), top + 420);
  await sleep(1400);
  const after = await x0();
  await page.screenshot({ path: `shots/ribbon-${tag}-b.png` });
  const count = await page.evaluate(() => document.querySelectorAll('.ribbon-card').length);
  const dbg = await page.evaluate(() => ({
    scrollY: Math.round(window.scrollY),
    ribbonTop: Math.round(document.querySelector('#ribbon').getBoundingClientRect().top),
    transform3: document.querySelectorAll('.ribbon-card')[3].style.transform,
  }));
  console.log(`${tag}: cards=${count} card3X ${before} -> ${after} errors=${errors.length ? errors : 'none'}`, JSON.stringify(dbg));
  await page.close();
}
await browser.close();
