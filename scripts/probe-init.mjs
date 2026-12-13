// probe-init.mjs — STEP 1 instrumentation (Prompt 1): initial-load diagnosis.
// Samples scrollY/hash/doc-height/loader/hero-pending/tea-fill/center-section over time
// for: cold mobile, slow fonts, scrolled reload, #work deep link (mobile + desktop).
import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
const candidates = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BASE = 'http://localhost:4173/';

async function newPage(w, h, mobile, delayFontsMs = 0) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
  await page.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
  if (delayFontsMs > 0) {
    await page.setRequestInterception(true);
    page.on('request', async (req) => {
      if (req.url().includes('.woff2')) await sleep(delayFontsMs);
      req.continue().catch(() => {});
    });
  }
  return { page, errors };
}

async function sample(page) {
  return page.evaluate(() => {
    const liq = document.querySelector('.glass-liquid-rect');
    const centerEl = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
    const sec = centerEl?.closest?.('section, footer');
    return {
      y: Math.round(window.scrollY),
      hash: location.hash,
      docH: document.documentElement.scrollHeight,
      loader: !!document.querySelector('#loader'),
      pending: document.querySelector('#hero')?.classList.contains('is-pending') ?? null,
      teaH: liq ? liq.getAttribute('height') : null,
      teaY: liq ? liq.getAttribute('y') : null,
      center: sec?.id || centerEl?.tagName || null,
    };
  }).catch(() => null);
}

async function watch(label, page, budgetMs) {
  const t0 = Date.now();
  let prev = '';
  let loaderGoneAt = null;
  const seen = [];
  while (Date.now() - t0 < budgetMs) {
    const s = await sample(page);
    if (s) {
      const key = JSON.stringify(s);
      if (key !== prev) {
        console.log(label, `t=${Date.now() - t0}ms`, JSON.stringify(s));
        prev = key;
        if (s.center) seen.push(s.center);
      }
      if (!s.loader && loaderGoneAt === null) loaderGoneAt = Date.now() - t0;
      if (loaderGoneAt !== null && Date.now() - t0 > loaderGoneAt + 3500) break;
    }
    await sleep(250);
  }
  console.log(label, 'SUMMARY loaderGoneAt=', loaderGoneAt, 'sectionsSeen=', [...new Set(seen)].join(','));
  return loaderGoneAt;
}

// A: cold mobile no hash
{
  const { page, errors } = await newPage(390, 844, true);
  const gp = page.goto(BASE, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await watch('[A cold-390]', page, 12000);
  await gp;
  console.log('[A] errors:', errors.length ? errors : 'none');
  await page.close();
}
// B: slow fonts mobile
{
  const { page, errors } = await newPage(390, 844, true, 6000);
  const gp = page.goto(BASE, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await watch('[B slowfonts-390]', page, 20000);
  await gp;
  console.log('[B] errors:', errors.length ? errors : 'none');
  await page.close();
}
// C: reload while scrolled
{
  const { page, errors } = await newPage(390, 844, true);
  await page.goto(BASE, { waitUntil: 'networkidle0' });
  await sleep(4000);
  await page.evaluate(() => window.scrollTo(0, 3500));
  await sleep(1500);
  const before = await sample(page);
  console.log('[C] before reload:', JSON.stringify(before));
  const gp = page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
  await watch('[C reload-390]', page, 12000);
  await gp;
  console.log('[C] errors:', errors.length ? errors : 'none');
  await page.close();
}
// D: #work deep link mobile
{
  const { page, errors } = await newPage(390, 844, true);
  const gp = page.goto(BASE + '#work', { waitUntil: 'domcontentloaded' }).catch(() => {});
  await watch('[D hash-work-390]', page, 14000);
  await gp;
  const info = await page.evaluate(() => {
    const w = document.querySelector('#work');
    return { workTop: w ? Math.round(w.getBoundingClientRect().top + window.scrollY) : null, y: Math.round(window.scrollY) };
  }).catch(() => null);
  console.log('[D] final:', JSON.stringify(info), 'errors:', errors.length ? errors : 'none');
  await page.close();
}
// E: #work desktop
{
  const { page, errors } = await newPage(1440, 900, false);
  const gp = page.goto(BASE + '#work', { waitUntil: 'domcontentloaded' }).catch(() => {});
  await watch('[E hash-work-1440]', page, 12000);
  await gp;
  console.log('[E] errors:', errors.length ? errors : 'none');
  await page.close();
}
await browser.close();
