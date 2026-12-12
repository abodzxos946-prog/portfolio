import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';

const candidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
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
  await page.evaluate(() => document.querySelector('#tools').scrollIntoView());
  await sleep(1300);
  const x0 = await page.evaluate(() =>
    document.querySelector('.tools-strip-track')?.getBoundingClientRect().left);
  await page.screenshot({ path: `shots/strip-${tag}-t0.png` });
  await sleep(3500);
  const x1 = await page.evaluate(() =>
    document.querySelector('.tools-strip-track')?.getBoundingClientRect().left);
  await page.screenshot({ path: `shots/strip-${tag}-t1.png` });
  const count = await page.evaluate(() => document.querySelectorAll('.tools-strip').length);
  console.log(`${tag}: strips=${count} trackX ${Math.round(x0)} -> ${Math.round(x1)} delta=${Math.round(x1 - x0)}px errors=${errors.length ? errors : 'none'}`);
  await page.close();
}
await browser.close();
