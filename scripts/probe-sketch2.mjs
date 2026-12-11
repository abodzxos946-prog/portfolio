import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';

const candidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 665, height: 800, isMobile: false });
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 2800));
const offTop = await page.evaluate(() => {
  const el = document.querySelector('#sketch');
  return Math.round(el.getBoundingClientRect().top + window.scrollY);
});
await page.evaluate((y) => window.scrollTo(0, y), offTop + 1050);
await new Promise((r) => setTimeout(r, 1600));
const info = await page.evaluate(() => {
  const q = (s) => document.querySelector(s);
  const rect = (el) => el ? { left: Math.round(el.getBoundingClientRect().left), right: Math.round(el.getBoundingClientRect().right), top: Math.round(el.getBoundingClientRect().top), bottom: Math.round(el.getBoundingClientRect().bottom), w: Math.round(el.getBoundingClientRect().width) } : null;
  const lap = q('#laptopReveal');
  const cs = lap ? getComputedStyle(lap) : null;
  return {
    vh: window.innerHeight, vw: window.innerWidth,
    section: rect(q('#sketch')),
    page: rect(q('.sketch-page')),
    laptop: rect(lap),
    laptopStyle: cs ? { position: cs.position, transform: cs.transform, marginLeft: cs.marginLeft, marginRight: cs.marginRight, clipPath: cs.clipPath, insetInlineStart: cs.insetInlineStart, insetInlineEnd: cs.insetInlineEnd, right: cs.right, left: cs.left } : null,
    inlineTransform: lap ? lap.style.transform : null,
    inlineCssText: lap ? lap.style.cssText : null,
    inlineInsetStart: lap ? lap.style.insetInlineStart : null,
  };
});
console.log(JSON.stringify(info, null, 1));
await page.screenshot({ path: 'shots/probe-sketch-665.png' });
await browser.close();
