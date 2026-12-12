import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';

const candidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 740, isMobile: true, hasTouch: true });
await page.goto('http://127.0.0.1:4175/', { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 3000));

const cdp = await page.createCDPSession();
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', {
  type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }],
});

// سحبة إصبع واحدة سريعة لأعلى (نفسها في كل القياسات)
const t0 = Date.now();
const samples = [];
const iv = setInterval(async () => {
  try { samples.push(`${Date.now() - t0}:${Math.round(await page.evaluate(() => window.scrollY))}`); } catch { /* */ }
}, 200);
await touch('touchStart', 195, 620);
for (let i = 1; i <= 10; i++) {
  await touch('touchMove', 195, 620 - i * 42);
  await new Promise((r) => setTimeout(r, 30));
}
await touch('touchEnd', 195, 200);
await new Promise((r) => setTimeout(r, 3500));
clearInterval(iv);
console.log('touch swipe samples:', samples.join(' '));
await browser.close();
