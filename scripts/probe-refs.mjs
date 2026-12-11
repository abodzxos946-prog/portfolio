import puppeteer from 'puppeteer-core';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'shots', 'refs');
mkdirSync(outDir, { recursive: true });
const candidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });

const SITES = [
  { name: 'tab', url: 'https://tabkitchenbakery.com/' },
  { name: 'ink', url: 'https://www.liquidink.design/' },
];
const report = {};

for (const site of SITES) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(site.url, { waitUntil: 'networkidle2', timeout: 90000 }).catch(() => {});
  await new Promise((r) => setTimeout(r, 3500));
  const info = await page.evaluate(() => {
    const fonts = [...new Set([...document.fonts].map((f) => f.family))].slice(0, 12);
    const rootVars = {};
    const cs = getComputedStyle(document.documentElement);
    return {
      title: document.title,
      height: document.documentElement.scrollHeight,
      fonts,
      gsap: Boolean(window.gsap),
      bodyBg: getComputedStyle(document.body).backgroundColor,
    };
  }).catch((e) => ({ error: String(e).slice(0, 120) }));
  const stops = [];
  const fractions = [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1];
  for (let i = 0; i < fractions.length; i++) {
    const f = fractions[i];
    await page.evaluate((fr) => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo(0, fr * max);
    }, f);
    await new Promise((r) => setTimeout(r, 1100));
    const samp = await page.evaluate(() => {
      const el = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
      let bg = 'none';
      let node = el;
      while (node && bg === 'rgba(0, 0, 0, 0)') { bg = getComputedStyle(node).backgroundColor; node = node.parentElement; }
      const h = document.querySelector('h1,h2');
      return { centerBg: bg, heading: h ? h.innerText.trim().slice(0, 60) : '' };
    }).catch(() => ({}));
    stops.push({ f, ...samp });
    await page.screenshot({ path: path.join(outDir, `${site.name}-${i}.png`) });
  }
  report[site.name] = { ...info, stops };
  console.log(site.name, 'done', JSON.stringify(info).slice(0, 200));
  await page.close();
}

writeFileSync(path.join(outDir, 'refs-report.json'), JSON.stringify(report, null, 1), 'utf8');
await browser.close();
console.log('refs done');
