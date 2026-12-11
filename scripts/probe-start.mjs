import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';

const candidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });

async function scenario(label, setup) {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 740, isMobile: true, hasTouch: true });
  const samples = [];
  const iv = setInterval(async () => {
    try { samples.push(Math.round(await page.evaluate(() => window.scrollY))); } catch { /* navigating */ }
  }, 400);
  await page.goto('http://localhost:4173/', { waitUntil: 'domcontentloaded' });
  if (setup) await setup(page);
  await new Promise((r) => setTimeout(r, 7000));
  clearInterval(iv);
  const finalY = await page.evaluate(() => Math.round(window.scrollY));
  console.log(label, 'finalY=', finalY, 'samples=', samples.join(','));
  await page.close();
}

// 1) فتح جديد نظيف (بروفايل جديد)
await scenario('fresh:', null);

// 2) اسكرول لوسط الصفحة ثم إعادة تحميل (محاكاة إعادة فتح الرابط على الجوال) — في نفس السياق
{
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 740, isMobile: true, hasTouch: true });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 3000));
  await page.evaluate(() => window.scrollTo(0, 3000));
  await new Promise((r) => setTimeout(r, 1500));
  const before = await page.evaluate(() => Math.round(window.scrollY));
  const samples = [];
  const iv = setInterval(async () => {
    try { samples.push(Math.round(await page.evaluate(() => window.scrollY))); } catch { /* */ }
  }, 400);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 7000));
  clearInterval(iv);
  const after = await page.evaluate(() => Math.round(window.scrollY));
  console.log(`reload-after-scroll: before=${before} after=${after} samples=`, samples.join(','));
  await page.close();
}
await browser.close();
