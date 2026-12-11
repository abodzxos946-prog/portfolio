import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';

const candidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 667, isMobile: true, hasTouch: true });
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 2600));
const offTop = await page.evaluate(() => {
  const el = document.querySelector('#sketch');
  return Math.round(el.getBoundingClientRect().top + window.scrollY);
});
await page.evaluate((y) => window.scrollTo(0, y), offTop + 1000);
await new Promise((r) => setTimeout(r, 1400));
const info = await page.evaluate(() => {
  const q = (s) => document.querySelector(s);
  const rect = (el) => el ? { top: Math.round(el.getBoundingClientRect().top), h: Math.round(el.getBoundingClientRect().height), bottom: Math.round(el.getBoundingClientRect().bottom) } : null;
  return {
    vh: window.innerHeight,
    section: rect(q('#sketch')),
    side: rect(q('.sketch-side')),
    stage: rect(q('.sketch-stage')),
    page: rect(q('.sketch-page')),
    svg: rect(q('.sketch-svg')),
    laptop: rect(q('#laptopReveal')),
    stageWords: rect(q('.stage-words')),
  };
});
console.log(JSON.stringify(info, null, 1));
await browser.close();
