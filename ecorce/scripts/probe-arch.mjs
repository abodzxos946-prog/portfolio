import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto('http://127.0.0.1:4175/', { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 2000));
const info = await page.evaluate(() => {
  const a = document.querySelector('.hero-arch').getBoundingClientRect();
  const n = document.querySelector('.hero-name').getBoundingClientRect();
  const cs = getComputedStyle(document.querySelector('.hero-arch'));
  return {
    arch: { left: Math.round(a.left), right: Math.round(a.right), top: Math.round(a.top), width: Math.round(a.width) },
    name: { left: Math.round(n.left), right: Math.round(n.right), width: Math.round(n.width) },
    archInlineSize: cs.inlineSize, archLeft: cs.left, archRight: cs.right,
  };
});
console.log(JSON.stringify(info, null, 1));
await browser.close();
