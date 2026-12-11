import puppeteer from 'puppeteer-core';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
mkdirSync(path.join(root, 'shots'), { recursive: true });
const candidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });

async function shotsFor(width, height, mobile, tag) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
  await page.setViewport({ width, height, isMobile: mobile, hasTouch: mobile });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 2600));
  const offs = await page.evaluate(() => {
    const g = (s) => { const el = document.querySelector(s); return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : 0; };
    return { hero: g('#hero'), sketch: g('#sketch'), plane: g('#process'), contact: g('#contact'), vh: window.innerHeight };
  });
  const go = async (name, y) => {
    await page.evaluate((yy) => window.scrollTo(0, yy), Math.round(y));
    await new Promise((r) => setTimeout(r, 1100));
    await page.screenshot({ path: path.join(root, 'shots', `v2-${tag}-${name}.png`) });
    console.log(tag, name, Math.round(y));
  };
  await go('travel', offs.hero + offs.vh * 0.32);
  await go('pour', offs.hero + offs.vh * 0.85);
  await go('steam-return', offs.hero + offs.vh * 1.2);
  await go('notebook-roll', offs.hero + offs.vh * 1.78);
  await go('sketch-draw', offs.sketch + offs.vh * 0.32);
  await go('sketch-end', offs.sketch + offs.vh * 1.38);
  await go('plane-mid', offs.plane + offs.vh * 1.0);
  await go('plane-end', offs.plane + offs.vh * 1.9);
  await go('contact-early', offs.contact + offs.vh * 0.25);
  await go('contact-mid', offs.contact + offs.vh * 0.55);
  await go('contact-end', offs.contact + offs.vh * 0.95);
  if (!mobile) {
    await page.mouse.move(width * 0.55, height * 0.45);
    await new Promise((r) => setTimeout(r, 500));
    await page.screenshot({ path: path.join(root, 'shots', `v2-${tag}-cursor.png`) });
    const cur = await page.evaluate(() => {
      const c = document.querySelector('#cursor');
      const r = c.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), opacity: getComputedStyle(c).opacity };
    });
    console.log(tag, 'cursor', JSON.stringify(cur));
  }
  console.log(tag, 'errors:', errors.length ? errors : 'none');
  await page.close();
}

await shotsFor(1440, 900, false, '1440');
await shotsFor(390, 740, true, '390');
await browser.close();
