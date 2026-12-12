import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
const candidates = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 2800));
await page.evaluate(() => document.querySelector('#tools').scrollIntoView());
await new Promise((r) => setTimeout(r, 800));
const info = await page.evaluate(() => {
  const track = document.querySelector('.tools-strip-track');
  const groups = [...track.children].map((g) => {
    const r = g.getBoundingClientRect();
    return { w: Math.round(r.width), left: Math.round(r.left) };
  });
  const spans = [...track.querySelectorAll('span')].slice(0, 4).map((s) => {
    const r = s.getBoundingClientRect();
    return { t: s.textContent, left: Math.round(r.left), w: Math.round(r.width) };
  });
  const cs = getComputedStyle(track);
  return {
    trackW: Math.round(track.getBoundingClientRect().width),
    trackLeft: Math.round(track.getBoundingClientRect().left),
    transform: cs.transform, anim: cs.animationName, groups, spans,
  };
});
console.log(JSON.stringify(info, null, 1));
await browser.close();
