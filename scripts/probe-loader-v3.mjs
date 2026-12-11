import puppeteer from 'puppeteer-core';
import { existsSync, readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const m = html.match(/<svg class="loader-logo"[\s\S]*?<\/svg>/);
if (!m) { console.error('loader svg not found'); process.exit(1); }
const candidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 500 });
const filled = m[0].replace('class="lg-tea-level" x="18" y="48" width="28" height="0"', 'class="lg-tea-level" x="18" y="32" width="28" height="16"');
await page.setContent(`<body style="background:#FAF7F5;display:grid;place-items:center;height:100vh;margin:0">${filled}</body>`);
await new Promise((r) => setTimeout(r, 400));
await page.screenshot({ path: 'shots/v3-loader-name.png' });
console.log('shot done');
await browser.close();
