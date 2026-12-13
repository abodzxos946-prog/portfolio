import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
const candidates = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function scenario(label, mode) {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument(() => {
    window.__seenAt = null; window.__goneAt = null; window.__pendingOffAt = null;
    const check = () => {
      const l = document.querySelector('#loader');
      if (l && window.__seenAt === null) window.__seenAt = performance.now();
      if (window.__seenAt !== null && !l && window.__goneAt === null) window.__goneAt = performance.now();
      const h = document.querySelector('#hero');
      if (h && !h.classList.contains('is-pending') && window.__pendingOffAt === null && window.__seenAt !== null) {
        window.__pendingOffAt = performance.now();
      }
    };
    new MutationObserver(check).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    check();
  });
  if (mode !== 'none') {
    await page.setRequestInterception(true);
    page.on('request', async (req) => {
      const u = req.url();
      if (mode === 'fonts' && u.includes('.woff2')) await sleep(6000);
      else if (mode === 'images' && u.includes('work-') && u.includes('.webp')) await sleep(4000);
      req.continue().catch(() => {});
    });
  }
  const t0 = Date.now();
  const gp = page.goto('http://localhost:4173/', { waitUntil: 'domcontentloaded' }).catch(() => {});
  // external poll of pending state (queues behind long tasks, shows blockage)
  let lastPend = null;
  for (let i = 0; i < 40; i++) {
    const p = await page.evaluate(() => document.querySelector('#hero')?.classList.contains('is-pending') ?? null).catch(() => null);
    if (p !== lastPend) { console.log(label, `poll t=${Date.now() - t0}ms pending=${p}`); lastPend = p; }
    if (p === false) break;
    await sleep(200);
  }
  await gp;
  await sleep(800);
  const s = await page.evaluate(() => ({
    seen: Math.round(window.__seenAt || 0), gone: Math.round(window.__goneAt || 0),
    dur: window.__seenAt ? Math.round(window.__goneAt - window.__seenAt) : null,
    pendOff: window.__pendingOffAt ? Math.round(window.__pendingOffAt - (window.__seenAt || 0)) : null,
    y: Math.round(window.scrollY),
  })).catch(() => null);
  console.log(label, JSON.stringify(s));
  await page.close();
}
await scenario('[none] ', 'none');
await scenario('[fonts]', 'fonts');
await scenario('[images]', 'images');
await browser.close();
