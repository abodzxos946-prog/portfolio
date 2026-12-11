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
await new Promise((r) => setTimeout(r, 3000));

// محاكاة سكرول سريع بإصبع/عجلة: 14 نبضة × 240px كل 120ms = سكرول حماسي نموذجي
const t0 = Date.now();
const samples = [];
const sampler = setInterval(async () => {
  const y = await page.evaluate(() => Math.round(window.scrollY));
  samples.push({ t: Date.now() - t0, y });
}, 200);
for (let i = 0; i < 14; i++) {
  await page.mouse.wheel({ deltaY: 240 });
  await new Promise((r) => setTimeout(r, 120));
}
await new Promise((r) => setTimeout(r, 3500));
clearInterval(sampler);
const reached = samples[samples.length - 1];
console.log('samples (t ms, scrollY):');
console.log(samples.map((s) => `${s.t}:${s.y}`).join(' '));
console.log(`finalY=${reached.y} in ~${reached.t}ms`);
await browser.close();
