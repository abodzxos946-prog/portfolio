import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
const candidates = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function scenario(label, delayFonts) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1536, height: 864 });
  if (delayFonts) {
    await page.setRequestInterception(true);
    page.on('request', async (req) => {
      if (req.url().includes('.woff2')) await sleep(3500);
      req.continue().catch(() => {});
    });
  }
  await page.goto('http://localhost:4173/', { waitUntil: 'domcontentloaded' });
  await sleep(6500);
  const s0 = await page.evaluate(() => Math.round(window.scrollY));
  await page.screenshot({ path: `shots/broken-${label}-hero0.png` });
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 1.0));
  await sleep(2200);
  await page.screenshot({ path: `shots/broken-${label}-heroMid.png` });
  const s1 = await page.evaluate(() => Math.round(window.scrollY));
  console.log(label, 'scrollY after jump:', s0, '->', s1);
  await page.close();
}

await scenario('normal', false);
await scenario('slowfonts', true);
await browser.close();
