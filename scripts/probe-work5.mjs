import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
const candidates = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const [w, mobile, tag] of [[1440, false, '1440'], [390, true, '390']]) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)));
  await page.setViewport({ width: w, height: mobile ? 740 : 900, isMobile: mobile, hasTouch: mobile });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
  await sleep(3000);
  const info = await page.evaluate(() => {
    const panel = document.querySelector('[data-project-panel="5"]');
    const row = document.querySelectorAll('[data-index-row]')[4];
    return {
      panelTop: Math.round(panel.getBoundingClientRect().top + window.scrollY),
      vh: window.innerHeight,
      rowName: row?.querySelector('[data-index="name"]')?.textContent,
      linkHref: document.querySelector('[data-project-panel="5"] [data-project-link]')?.getAttribute('href'),
      imgDesktop: document.querySelector('[data-project-panel="5"] .shot-desktop')?.getAttribute('src'),
    };
  });
  await page.evaluate((y) => window.scrollTo(0, y), info.panelTop + info.vh * 0.55);
  await sleep(1800);
  await page.screenshot({ path: `shots/work5-${tag}.png` });
  console.log(tag, JSON.stringify(info), 'errors:', errors.length ? errors : 'none');
  await page.close();
}
await browser.close();
