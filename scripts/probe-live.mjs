import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';

const candidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
await page.setViewport({ width: 390, height: 740, isMobile: true, hasTouch: true });
await page.goto('https://abodzxos946-prog.github.io/portfolio/', { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise((r) => setTimeout(r, 3000));
await page.screenshot({ path: 'shots/live-mobile-hero.png' });
const info = await page.evaluate(() => ({
  title: document.title,
  name: document.querySelector('[data-name]')?.textContent,
  email: document.querySelector('[data-email]')?.getAttribute('href'),
  logo: Boolean(document.querySelector('.brand-logo svg')),
  overflow: document.documentElement.scrollWidth - window.innerWidth,
}));
console.log(JSON.stringify(info), 'errors:', errors.length ? errors : 'none');
await browser.close();
