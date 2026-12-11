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
await new Promise((r) => setTimeout(r, 2600));

async function shotAt(name, scrollY, mx, my) {
  await page.evaluate((y) => window.scrollTo(0, y), scrollY);
  await new Promise((r) => setTimeout(r, 1300));
  await page.mouse.move(mx, my, { steps: 12 });
  await new Promise((r) => setTimeout(r, 900));
  await page.screenshot({ path: `shots/v5-cursor-${name}.png` });
  const info = await page.evaluate(() => {
    const b = document.querySelector('.cursor-ball')?.getBoundingClientRect();
    const h = document.querySelector('#cursorHalo')?.getBoundingClientRect();
    return {
      ball: b ? { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width) } : null,
      halo: h ? { x: Math.round(h.x), y: Math.round(h.y), w: Math.round(h.width) } : null,
    };
  });
  console.log(name, JSON.stringify(info));
}

const offs = await page.evaluate(() => {
  const g = (s) => { const el = document.querySelector(s); return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : 0; };
  return { work: g('[data-project-panel="1"]'), footer: g('#footer') };
});
await shotAt('light-hero', 0, 720, 450);
await shotAt('dark-work', offs.work + 500, 720, 450);
await shotAt('dark-footer', offs.footer + 200, 720, 450);
await browser.close();
