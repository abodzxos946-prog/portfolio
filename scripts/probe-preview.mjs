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

// --- ديسكتوب 1440: فهرس + معاينة عند التمرير فوق صف ---
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
await page.setViewport({ width: 1440, height: 900 });
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 2800));

const rowInfo = await page.evaluate(() => {
  const row = document.querySelectorAll('[data-index-row]')[1];
  const r = row.getBoundingClientRect();
  const previewExists = Boolean(document.querySelector('.work-preview'));
  return {
    previewExists,
    top: Math.round(r.top + window.scrollY),
    center: { x: Math.round(r.left + r.width * 0.45), y: Math.round(r.top + r.height / 2) },
  };
});
console.log('desktop row2:', JSON.stringify(rowInfo));

await page.evaluate((y) => window.scrollTo(0, y), rowInfo.top - 260);
await new Promise((r) => setTimeout(r, 1200));
await page.screenshot({ path: path.join(root, 'shots', 'preview-index-1440.png') });

const pt = await page.evaluate(() => {
  const row = document.querySelectorAll('[data-index-row]')[1];
  const r = row.getBoundingClientRect();
  return { x: Math.round(r.left + r.width * 0.45), y: Math.round(r.top + r.height / 2) };
});
await page.mouse.move(pt.x, pt.y, { steps: 12 });
await new Promise((r) => setTimeout(r, 900));
const state = await page.evaluate(() => {
  const p = document.querySelector('.work-preview');
  const r = p.getBoundingClientRect();
  return {
    visible: p.classList.contains('is-visible'),
    rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
    img: p.querySelector('img')?.getAttribute('src'),
    opacity: getComputedStyle(p).opacity,
  };
});
console.log('preview state:', JSON.stringify(state));
await page.screenshot({ path: path.join(root, 'shots', 'preview-hover-1440.png') });
console.log('desktop errors:', errors.length ? errors : 'none');
await page.close();

// --- جوال 390: الفهرس ظاهر كقائمة، ولا معاينة ---
const mob = await browser.newPage();
await mob.setViewport({ width: 390, height: 740, isMobile: true, hasTouch: true });
await mob.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 2800));
const mobInfo = await mob.evaluate(() => {
  const idx = document.querySelector('.work-index');
  const r = idx.getBoundingClientRect();
  return {
    previewExists: Boolean(document.querySelector('.work-preview')),
    indexTop: Math.round(r.top + window.scrollY),
    hintVisible: getComputedStyle(document.querySelector('.work-index-hint')).display !== 'none',
  };
});
console.log('mobile:', JSON.stringify(mobInfo));
await mob.evaluate((y) => window.scrollTo(0, y), mobInfo.indexTop - 80);
await new Promise((r) => setTimeout(r, 1200));
await mob.screenshot({ path: path.join(root, 'shots', 'preview-index-390.png') });
await mob.close();
await browser.close();
