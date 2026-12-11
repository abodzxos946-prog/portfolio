import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';

const candidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 1) بداية الهيرو على جوال: كوباية فارغة ودفتر مغلق وبراد في مكانه
{
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 740, isMobile: true, hasTouch: true });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
  await sleep(2600);
  const state = await page.evaluate(() => ({
    pending: document.querySelector('#hero').classList.contains('is-pending'),
    liqH: document.querySelector('.glass-liquid-rect')?.getAttribute('height'),
    scrollY: Math.round(window.scrollY),
  }));
  console.log('hero-start:', JSON.stringify(state));
  await page.screenshot({ path: 'shots/points-hero-390.png' });
  await page.close();
}

// 2) حظر حزمة الهيرو: شبكة الأمان تكشف المشهد الافتراضي بعد 2.5s (لا إخفاء أبدي)
{
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 740, isMobile: true, hasTouch: true });
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    if (/hero-[A-Za-z0-9_-]+\.js/.test(req.url())) req.abort();
    else req.continue();
  });
  await page.goto('http://localhost:4173/', { waitUntil: 'domcontentloaded' });
  await sleep(1500);
  const duringPending = await page.evaluate(() =>
    document.querySelector('#hero').classList.contains('is-pending'));
  await sleep(2500);
  const afterFailsafe = await page.evaluate(() =>
    document.querySelector('#hero').classList.contains('is-pending'));
  console.log('blocked-hero pending during/after:', duringPending, afterFailsafe);
  await page.close();
}

// 3) ماركي الأدوات يتحرك تلقائيًا بلا أي سكرول
{
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
  await sleep(2600);
  await page.evaluate(() => document.querySelector('#tools').scrollIntoView());
  await sleep(1200);
  const x0 = await page.evaluate(() => document.querySelector('#marqueeTrack1').getBoundingClientRect().left);
  await page.screenshot({ path: 'shots/points-tools-t0.png' });
  await sleep(3500);
  const x1 = await page.evaluate(() => document.querySelector('#marqueeTrack1').getBoundingClientRect().left);
  await page.screenshot({ path: 'shots/points-tools-t1.png' });
  console.log(`tools-marquee left t0=${Math.round(x0)} t1=${Math.round(x1)} delta=${Math.round(x1 - x0)}px (no scroll)`);
  await page.close();
}
await browser.close();
