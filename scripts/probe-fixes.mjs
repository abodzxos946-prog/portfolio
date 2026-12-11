import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';

const candidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });

async function probe(width, height, mobile) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, isMobile: mobile, hasTouch: mobile });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 2600));
  const offs = await page.evaluate(() => {
    const g = (s) => { const el = document.querySelector(s); return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : 0; };
    return { plane: g('#process'), services: g('#services'), vh: window.innerHeight, servicesH: document.querySelector('#services').getBoundingClientRect().height };
  });
  // نهاية الطائرة
  await page.evaluate((y) => window.scrollTo(0, y), offs.plane + offs.vh * 1.95);
  await new Promise((r) => setTimeout(r, 1100));
  const planeInfo = await page.evaluate(() => {
    const out = {};
    document.querySelectorAll('[data-step]').forEach((s, i) => {
      const r = s.getBoundingClientRect();
      out['step' + (i + 1)] = { top: Math.round(r.top), bottom: Math.round(r.bottom), opacity: getComputedStyle(s).opacity };
    });
    const field = document.querySelector('.plane-field').getBoundingClientRect();
    out.field = { top: Math.round(field.top), bottom: Math.round(field.bottom) };
    out.vh = window.innerHeight;
    return out;
  });
  // نهاية الخدمات: rects العنوان والميتا لكل ملاحظة
  await page.evaluate((y) => window.scrollTo(0, y), offs.services + offs.servicesH - offs.vh + 50);
  await new Promise((r) => setTimeout(r, 1100));
  const svcInfo = await page.evaluate(() => {
    const res = [];
    document.querySelectorAll('[data-note]').forEach((n) => {
      const nr = n.getBoundingClientRect();
      const tr = n.querySelector('h3').getBoundingClientRect();
      const mr = n.querySelector('.note-meta').getBoundingClientRect();
      res.push({
        note: [Math.round(nr.top), Math.round(nr.bottom)],
        title: [Math.round(tr.top), Math.round(tr.bottom)],
        meta: [Math.round(mr.top), Math.round(mr.bottom)],
      });
    });
    return res;
  });
  await page.screenshot({ path: `shots/probe-services-${width}.png` });
  console.log(`=== ${width}x${height} planeEnd:`, JSON.stringify(planeInfo));
  console.log(`=== ${width}x${height} servicesEnd:`, JSON.stringify(svcInfo));
  await page.close();
}

await probe(390, 740, true);
await probe(1440, 900, false);
await browser.close();
