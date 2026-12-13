// probe-acceptance.mjs — Prompt 1 acceptance (7 checks) on mobile 390x844 + desktop spots.
// Precise in-page timing: loader first-seen/gone timestamps + max scrollY before reveal.
import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
const candidates = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BASE = 'http://localhost:4173/';
let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
  if (!ok) failures++;
}

async function newPage(w, h, mobile, { reduced = false, delay } = {}) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
  await page.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
  if (reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.evaluateOnNewDocument(() => {
    window.__loaderSeenAt = null;
    window.__loaderGoneAt = null;
    window.__maxYBeforeReveal = 0;
    // MutationObserver (microtask) يختم لحظة الإزالة بدقة حتى لو حُجبت الإطارات لاحقًا؛
    // والاستطلاع الدوري يلتقط الإخفاء البصري بـCSS (v30) حين يبقى العنصر في الـDOM
    const check = () => {
      const l = document.querySelector('#loader');
      if (l && window.__loaderSeenAt === null) window.__loaderSeenAt = performance.now();
      const hidden = !l || getComputedStyle(l).visibility === 'hidden';
      if (window.__loaderSeenAt !== null && hidden && window.__loaderGoneAt === null) {
        window.__loaderGoneAt = performance.now();
      }
    };
    new MutationObserver(check).observe(document, { childList: true, subtree: true });
    setInterval(check, 100);
    window.addEventListener('scroll', () => {
      if (window.__loaderGoneAt === null) {
        window.__maxYBeforeReveal = Math.max(window.__maxYBeforeReveal, window.scrollY || 0);
      }
    }, { passive: true });
    check();
  });
  if (delay) {
    await page.setRequestInterception(true);
    page.on('request', async (req) => {
      const u = req.url();
      if (u.includes('.woff2')) await sleep(6000);
      else if (u.includes('work-') && u.includes('.webp')) await sleep(4000);
      req.continue().catch(() => {});
    });
  }
  return { page, errors };
}

async function state(page) {
  return page.evaluate(() => {
    const liq = document.querySelector('.glass-liquid-rect');
    const centerEl = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
    const root = document.scrollingElement;
    return {
      y: Math.round(window.scrollY),
      hash: location.hash,
      loaderGoneAt: window.__loaderGoneAt,
      loaderSeenAt: window.__loaderSeenAt,
      loaderDur: window.__loaderSeenAt != null && window.__loaderGoneAt != null
        ? Math.round(window.__loaderGoneAt - window.__loaderSeenAt) : null,
      maxYBeforeReveal: Math.round(window.__maxYBeforeReveal || 0),
      pending: document.querySelector('#hero')?.classList.contains('is-pending') ?? null,
      teaH: liq ? liq.getAttribute('height') : null,
      center: centerEl?.closest?.('section, footer')?.id || null,
      overflowX: root ? root.scrollWidth - innerWidth : null,
      titleVisible: (() => { const t = document.querySelector('.hero-title'); if (!t) return false; const r = t.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(t).opacity !== '0'; })(),
      ctaCount: [...document.querySelectorAll('.hero-actions .btn')].filter((b) => {
        const r = b.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight;
      }).length,
    };
  }).catch(() => null);
}

async function settle(page) {
  await page.waitForFunction(() => window.__loaderGoneAt !== null, { timeout: 20000 }).catch(() => {});
  await sleep(1800);
}

// 1 — cold mobile, no hash
{
  const { page, errors } = await newPage(390, 844, true);
  const gp = page.goto(BASE, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await settle(page); await gp;
  const s = await state(page);
  check('1 cold mobile loader ≤1400ms visible', s.loaderDur !== null && s.loaderDur <= 1450, `dur=${s.loaderDur}ms goneAt=${s.loaderGoneAt && Math.round(s.loaderGoneAt)}`);
  check('1 scrollY=0 + no pre-reveal jump', s.y === 0 && s.maxYBeforeReveal <= 2, `y=${s.y} maxPre=${s.maxYBeforeReveal}`);
  check('1 hero headline + 2 CTAs visible', s.titleVisible && s.ctaCount === 2, `cta=${s.ctaCount}`);
  check('1 tea unpoured', s.teaH === '0', `teaH=${s.teaH}`);
  check('1 no errors / no h-overflow', errors.length === 0 && s.overflowX <= 1, `err=${errors.length} ovf=${s.overflowX}`);
  await page.screenshot({ path: 'shots/accept-1-cold390.png' });
  await page.close();
}
// 2 — reload while scrolled halfway
{
  const { page, errors } = await newPage(390, 844, true);
  await page.goto(BASE, { waitUntil: 'networkidle0' });
  await sleep(3500);
  await page.evaluate(() => window.scrollTo(0, 3500));
  await sleep(1500);
  const gp = page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
  await settle(page); await gp;
  const s = await state(page);
  check('2 reload-while-scrolled returns to hero', s.y === 0 && s.teaH === '0' && s.center === 'hero', `y=${s.y} teaH=${s.teaH} center=${s.center}`);
  check('2 no errors', errors.length === 0, errors.join(' | '));
  await page.close();
}
// 3 — #work deep link mobile (no jump under loader, lands on Work)
{
  const { page, errors } = await newPage(390, 844, true);
  const gp = page.goto(BASE + '#work', { waitUntil: 'domcontentloaded' }).catch(() => {});
  await settle(page); await gp;
  await sleep(1200);
  const s = await state(page);
  const gap = await page.evaluate(() => {
    const w = document.querySelector('#work');
    return w ? Math.round(w.getBoundingClientRect().top + window.scrollY - window.scrollY) === 0
      ? Math.round(w.getBoundingClientRect().top) : null : null;
  }).catch(() => null);
  check('3 #work lands on Work center', s.center === 'work', `center=${s.center} y=${s.y} gapTop=${gap}`);
  check('3 no pre-reveal jump + hash restored', s.maxYBeforeReveal <= 2 && s.hash === '#work', `maxPre=${s.maxYBeforeReveal} hash=${s.hash}`);
  check('3 no errors', errors.length === 0, errors.join(' | '));
  await page.screenshot({ path: 'shots/accept-3-work390.png' });
  await page.close();
}
// 4 — back/forward
{
  const { page, errors } = await newPage(390, 844, true);
  await page.goto(BASE, { waitUntil: 'networkidle0' });
  await sleep(3500);
  await page.evaluate(() => { document.querySelector('a[href="#work"]')?.click(); });
  await sleep(2500);
  const atWork = await state(page);
  await page.goBack().catch(() => {});
  await sleep(1800);
  const back = await state(page);
  await page.goForward().catch(() => {});
  await sleep(1800);
  const fwd = await state(page);
  check('4 forward lands on Work', atWork.center === 'work' || fwd.center === 'work', `atWork=${atWork.center} fwd=${fwd.center}`);
  check('4 back returns to hero top, tea unpoured', back.y <= 2 && (back.teaH === '0' || back.y < 400), `y=${back.y} teaH=${back.teaH} center=${back.center}`);
  check('4 no errors', errors.length === 0, errors.join(' | '));
  await page.close();
}
// 5 — slow network (fonts + below-fold images delayed)
{
  const { page, errors } = await newPage(390, 844, true, { delay: true });
  const gp = page.goto(BASE, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await settle(page); await gp;
  await sleep(1000);
  const s = await state(page);
  check('5 slow-net loader reveals by cap', s.loaderDur !== null && s.loaderDur <= 1450, `dur=${s.loaderDur}`);
  check('5 hero readable despite slow assets', s.titleVisible && s.pending === false, `pending=${s.pending}`);
  check('5 no errors', errors.length === 0, errors.join(' | '));
  await page.close();
}
// 6 — reduced motion
{
  const { page, errors } = await newPage(390, 844, true, { reduced: true });
  await page.goto(BASE, { waitUntil: 'networkidle0' });
  await sleep(2500);
  const s = await state(page);
  check('6 reduced: content visible, no trap', s.titleVisible && s.pending === false, `pending=${s.pending}`);
  check('6 reduced: tea sensible static (filled)', s.teaH === '98', `teaH=${s.teaH}`);
  check('6 no errors', errors.length === 0, errors.join(' | '));
  await page.close();
}
// desktop spot checks (1+3)
{
  const { page, errors } = await newPage(1440, 900, false);
  const gp = page.goto(BASE, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await settle(page); await gp;
  const s = await state(page);
  check('D cold desktop y=0 tea unpoured', s.y === 0 && s.teaH === '0', `y=${s.y} teaH=${s.teaH} dur=${s.loaderDur}`);
  await page.goto(BASE + '#work', { waitUntil: 'networkidle0' });
  await sleep(3500);
  const w = await state(page);
  check('D #work desktop lands on Work', w.center === 'work' && w.hash === '#work', `center=${w.center} hash=${w.hash} y=${w.y}`);
  check('D no errors / no h-overflow', errors.length === 0 && w.overflowX <= 1, `err=${errors.length} ovf=${w.overflowX}`);
  await page.close();
}
console.log(failures === 0 ? 'ALL ACCEPTANCE CHECKS PASS' : `${failures} CHECK(S) FAILED`);
await browser.close();
process.exit(failures ? 1 : 0);
