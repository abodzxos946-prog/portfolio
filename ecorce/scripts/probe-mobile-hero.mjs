import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 740, isMobile: true, hasTouch: true });
await page.goto('http://127.0.0.1:4175/', { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 3000));
const info = await page.evaluate(() => {
  const q = (s) => document.querySelector(s);
  const rect = (el) => { const r = el.getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width) }; };
  return {
    trust: rect(q('.trust-row')),
    trustItems: [...document.querySelectorAll('.trust-row li')].map(rect),
    eyebrow: rect(q('.hero-copy .eyebrow')),
    copy: rect(q('.hero-copy')),
    vw: window.innerWidth,
  };
});
console.log(JSON.stringify(info, null, 1));
await browser.close();
