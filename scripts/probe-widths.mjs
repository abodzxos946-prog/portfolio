import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
const candidates = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const [w, h, tag] of [[1366, 768, '1366'], [1920, 1080, '1920'], [1536, 864, '1536']]) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)));
  await page.setViewport({ width: w, height: h });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
  await sleep(6000);
  const y0 = await page.evaluate(() => Math.round(window.scrollY));
  await page.screenshot({ path: `shots/fix-hero-${tag}.png` });
  await page.evaluate((yy) => window.scrollTo(0, yy), h);
  await sleep(2000);
  await page.screenshot({ path: `shots/fix-heroMid-${tag}.png` });
  console.log(tag, 'startY=', y0, 'errors=', errors.length ? errors : 'none');
  await page.close();
}
await browser.close();
