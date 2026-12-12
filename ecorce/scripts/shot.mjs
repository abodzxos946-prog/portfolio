// لقطة سيكشن: node scripts/shot.mjs --w=1440 --sel=#hero --out=shots/x.png [--wait=1500] [--y=600]
import puppeteer from 'puppeteer-core';

const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const [k, v] = a.replace(/^--/, '').split('=');
  return [k, v];
}));
const width = Number(args.w || 1440);
const mobile = width < 768;
const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
await page.setViewport({ width, height: mobile ? 740 : 900, isMobile: mobile, hasTouch: mobile });
await page.goto(process.env.URL || 'http://127.0.0.1:4175/', { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, Number(args.wait || 2600)));
if (args.rmloader) await page.evaluate(() => document.querySelector('#loader')?.remove());
if (args.sel) await page.evaluate((s) => document.querySelector(s)?.scrollIntoView(), args.sel);
if (args.y) await page.evaluate((y) => window.scrollTo(0, Number(y)), args.y);
await new Promise((r) => setTimeout(r, 1300));
await page.screenshot({ path: args.out || 'shots/shot.png' });
console.log('errors:', errors.length ? errors : 'none');
await browser.close();
