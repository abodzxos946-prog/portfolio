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
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 2800));
const measure = async (label) => {
  const info = await page.evaluate(() => {
    const page = document.querySelector('.sketch-page').getBoundingClientRect();
    const lap = document.querySelector('#laptopReveal').getBoundingClientRect();
    return {
      pageCenter: Math.round(page.left + page.width / 2),
      lapCenter: Math.round(lap.left + lap.width / 2),
      lapLeft: Math.round(lap.left), lapRight: Math.round(lap.right), vw: window.innerWidth,
    };
  });
  console.log(label, JSON.stringify(info), 'delta=', info.lapCenter - info.pageCenter);
  return info;
};
const offTop = await page.evaluate(() => Math.round(document.querySelector('#sketch').getBoundingClientRect().top + window.scrollY));
await page.evaluate((y) => window.scrollTo(0, y), offTop + 1450);
await new Promise((r) => setTimeout(r, 1500));
await measure('1440 (loaded wide):');
await page.screenshot({ path: 'shots/resize-1440.png' });
// تصغير النافذة بعد التحميل — سيناريو المالك
await page.setViewport({ width: 680, height: 800 });
await new Promise((r) => setTimeout(r, 1800));
await measure('680 after resize:');
await page.screenshot({ path: 'shots/resize-680.png' });
await browser.close();
