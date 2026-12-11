import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';

const candidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
// حجب sessionStorage السابق: بروفايل جديد كل تشغيل — اللودر يعمل دائمًا هنا
const nav = page.goto('http://localhost:4173/', { waitUntil: 'load' }).catch(() => {});
for (let i = 0; i < 8; i++) {
  await new Promise((r) => setTimeout(r, 170));
  await page.screenshot({ path: `shots/loader-live-${i}.png` }).catch(() => {});
}
await nav;
await browser.close();
console.log('done');
