// فحص QA برمجي شامل (أداة تطوير — لا تدخل في البناء)
// الاستخدام: npm run preview (في طرفية أخرى) ثم: node scripts/qa-check.mjs
// يفحص: أخطاء الكونسول، التجاوز الأفقي، لقطات عند مواضع تمرير محورية،
// اختبار freeze/reverse (نفس transform بعد العودة لنفس الموضع)، ووضع reduced-motion.

import puppeteer from 'puppeteer-core';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shotsDir = path.join(root, 'shots');
mkdirSync(shotsDir, { recursive: true });
const BASE = process.env.QA_URL || 'http://localhost:4173/';

const candidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];
const executablePath = candidates.find((p) => existsSync(p));
if (!executablePath) { console.error('لا يوجد Chrome/Edge'); process.exit(1); }

const WIDTHS = (process.env.QA_WIDTHS || '360,390,430,768,1024,1440,1920').split(',').map(Number);
const report = [];

const browser = await puppeteer.launch({
  executablePath, headless: true,
  args: ['--no-sandbox', '--disable-gpu'],
});

async function scrollToY(page, y) {
  await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await new Promise((r) => setTimeout(r, 850)); // استقرار scrub (0.6s smoothing)
}

for (const width of WIDTHS) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });

  const mobile = width < 768;
  await page.setViewport({
    width, height: mobile ? 740 : 900,
    isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1,
  });
  await page.goto(BASE, { waitUntil: 'networkidle0', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 2200)); // اللودر ≤1.5s + استقرار

  const metrics = await page.evaluate(() => {
    const vw = window.innerWidth;
    const overflowing = [];
    document.querySelectorAll('body *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && (r.right > vw + 1 || r.left < -1)) {
        // تجاهل عناصر مقصوصة بأب overflow hidden/clip
        let node = el;
        let clipped = false;
        while (node && node !== document.body) {
          const ov = getComputedStyle(node).overflowX;
          if (ov === 'hidden' || ov === 'clip') { clipped = true; break; }
          node = node.parentElement;
        }
        if (!clipped) overflowing.push(`${el.tagName}.${(el.className?.baseVal ?? el.className ?? '').toString().slice(0, 40)}`);
      }
    });
    return {
      scrollW: document.documentElement.scrollWidth,
      innerW: vw,
      overflowEls: overflowing.slice(0, 8),
      loaderGone: !document.querySelector('#loader'),
      dir: document.documentElement.dir,
      lang: document.documentElement.lang,
    };
  });

  const shots = {};
  const sectionY = async (sel, frac = 0) => page.evaluate((s, f) => {
    const el = document.querySelector(s);
    if (!el) return 0;
    const vh = window.innerHeight;
    return el.offsetTop + (el.dataset.pinExtra ? 0 : 0) + f * vh;
  }, sel, frac);

  // لقطات محورية (مواضع نسبية من بدايات الأقسام)
  const plan = [
    ['hero-start', 0],
    ['hero-pour', null],
    ['hero-end', null],
    ['sketch-early', null],
    ['sketch-mid', null],
    ['work1-mid', null],
    ['work2-mid', null],
    ['services-mid', null],
    ['services-end', null],
    ['plane-mid', null],
    ['plane-end', null],
    ['contact', null],
    ['footer', null],
  ];
  const pos = {};
  pos['hero-start'] = 0;
  // positions relative to sections (offsetTop of pinned sections = pin start)
  const offs = await page.evaluate(() => {
    // موضع مطلق موثوق عبر getBoundingClientRect + scrollY (offsetTop مضلل مع pin-spacers)
    const g = (s) => {
      const el = document.querySelector(s);
      return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : 0;
    };
    return {
      hero: g('#hero'), sketch: g('#sketch'),
      work1: g('[data-project-panel="1"]'), work2: g('[data-project-panel="2"]'),
      services: g('#services'), plane: g('#process'), contact: g('#contact'),
      footer: g('#footer'), vh: window.innerHeight,
      docH: document.documentElement.scrollHeight,
    };
  });
  pos['hero-pour'] = Math.round(offs.vh * 0.8);
  pos['hero-end'] = offs.hero + offs.vh * 1.85;
  pos['sketch-early'] = offs.sketch + offs.vh * 0.3;
  pos['sketch-mid'] = offs.sketch + offs.vh * 0.9;
  pos['work1-mid'] = offs.work1 + offs.vh * 0.85;
  pos['work2-mid'] = offs.work2 + offs.vh * 0.85;
  pos['services-mid'] = offs.services + offs.vh * 1.3;
  pos['services-end'] = offs.services + offs.vh * 2.1;
  pos['plane-mid'] = offs.plane + offs.vh * 1.0;
  pos['plane-end'] = offs.plane + offs.vh * 1.85;
  pos['contact'] = offs.contact + offs.vh * 0.35;
  pos['footer'] = offs.docH;

  for (const [name] of plan) {
    await scrollToY(page, pos[name]);
    shots[name] = pos[name];
    await page.screenshot({ path: path.join(shotsDir, `qa-${width}-${name}.png`) });
  }

  // اختبار freeze/reverse عند منتصف صبّ الشاي
  const probe = () => page.evaluate(() => {
    const tilt = document.querySelector('.part-tilt');
    const liq = document.querySelector('.glass-liquid-rect');
    const copy = document.querySelector('#heroCopy');
    const zoom = document.querySelector('#heroZoom');
    const cs = (el) => (el ? getComputedStyle(el).transform : 'none');
    return {
      tilt: cs(tilt),
      liquidY: liq ? liq.getAttribute('y') : null,
      liquidH: liq ? liq.getAttribute('height') : null,
      copy: cs(copy),
      zoom: cs(zoom),
      scrollY: Math.round(window.scrollY),
    };
  });

  const midY = pos['hero-pour'];
  await scrollToY(page, midY);
  const first = await probe();
  // freeze-hold: بدون تمرير، العينة بعد 700ms يجب أن تطابق الأولى (لا انجراف)
  await new Promise((r) => setTimeout(r, 700));
  const frozen = await probe();
  await scrollToY(page, offs.hero + offs.vh * 1.9); // للأمام حتى قرب نهاية الهيرو
  await scrollToY(page, midY); // ثم رجوع لنفس الموضع
  const reversed = await probe();
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const stripScroll = (o) => { const { scrollY, ...rest } = o; return rest; };
  const reverseOK = same(stripScroll(first), stripScroll(reversed));
  const freezeOK = same(stripScroll(first), stripScroll(frozen));

  // عكس متعدد المشاهد: قيس تحويل عنصر ممثل لكل مشهد عند منتصفه ثم بعد التقدم والرجوع
  const probeEl = (sel) => page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return 'missing';
    const cs = getComputedStyle(el);
    return `${cs.transform}|${cs.opacity}`;
  }, sel);
  const sceneReverse = {};
  const sceneProbes = [
    ['sketch', offs.sketch + offs.vh * 0.3, offs.sketch + offs.vh * 1.5, '.pencil-sketch'],
    ['work1', offs.work1 + offs.vh * 0.85, offs.work1 + offs.vh * 1.6, '.device-laptop'],
    ['plane', offs.plane + offs.vh * 1.0, offs.plane + offs.vh * 1.8, '.plane-svg--desktop .paper-plane'],
    ['contact', offs.contact + offs.vh * 0.35, offs.docH, '.phone-screen-g'],
  ];
  for (const [name, yA, yB, sel] of sceneProbes) {
    await scrollToY(page, Math.round(yA));
    const a1 = await probeEl(sel);
    await scrollToY(page, Math.round(yB));
    await scrollToY(page, Math.round(yA));
    const a2 = await probeEl(sel);
    sceneReverse[name] = { ok: a1 === a2, first: a1, returned: a2 };
  }

  // لقطتا حد اللوحة (نهاية الأولى ↔ بداية الثانية) لفحص الوميض بصريًا
  await scrollToY(page, Math.round(offs.work1 + offs.vh * 1.68));
  await page.screenshot({ path: path.join(shotsDir, `qa-${width}-work1-end.png`) });
  await scrollToY(page, Math.round(offs.work2 + offs.vh * 0.12));
  await page.screenshot({ path: path.join(shotsDir, `qa-${width}-work2-start.png`) });

  // resize أثناء التثبيت: لا أخطاء، لا overflow بعد تغيير العرض ثم العودة
  await scrollToY(page, Math.round(midY));
  await page.setViewport({ width: 1024, height: 800, deviceScaleFactor: 1 });
  await new Promise((r) => setTimeout(r, 900));
  const afterResize = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
  }));
  await page.setViewport({ width, height: mobile ? 740 : 900, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
  await new Promise((r) => setTimeout(r, 900));

  report.push({
    width, ...metrics, consoleErrors: errors.slice(0, 4),
    positions: shots,
    freezeHold: freezeOK,
    reverse: { ok: reverseOK, first: stripScroll(first), reversed: stripScroll(reversed) },
    sceneReverse,
    afterResize,
  });
  console.log(`[${width}] overflow=${metrics.scrollW - metrics.innerW}px els=${metrics.overflowEls.length} errors=${errors.length} reverse=${reverseOK ? 'PASS' : 'FAIL'} freeze=${freezeOK ? 'PASS' : 'FAIL'} scenes=${Object.values(sceneReverse).map((s) => (s.ok ? 'PASS' : 'FAIL')).join('/')}`);
  await page.close();
}

// reduced-motion
{
  const page = await browser.newPage();
  page.on('pageerror', (e) => report.push({ reducedError: String(e).slice(0, 200) }));
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.setViewport({ width: 390, height: 740, isMobile: true, hasTouch: true });
  await page.goto(BASE, { waitUntil: 'networkidle0', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1200));
  const rm = await page.evaluate(() => {
    const vis = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return 'missing';
      const cs = getComputedStyle(el);
      return { opacity: cs.opacity, display: cs.display };
    };
    return {
      loader: vis('#loader'),
      heroTitle: vis('.hero-title'),
      nbOpen: vis('.nb-open'),
      fillBlock: (() => { const el = document.querySelector('.fill-block'); return el ? getComputedStyle(el).opacity : 'missing'; })(),
      laptopReveal: (() => { const el = document.querySelector('#laptopReveal'); return el ? el.style.clipPath || getComputedStyle(el).clipPath : 'missing'; })(),
      phoneScreen: vis('.phone-screen-g'),
      note1: (() => { const el = document.querySelector('.note-1'); return el ? getComputedStyle(el).transform : 'missing'; })(),
    };
  });
  await page.screenshot({ path: path.join(shotsDir, 'qa-reduced-390-top.png') });
  await scrollToY(page, await page.evaluate(() => document.querySelector('#work').offsetTop + 300));
  await page.screenshot({ path: path.join(shotsDir, 'qa-reduced-390-work.png') });
  report.push({ reducedMotion: rm });
  console.log('[reduced] ', JSON.stringify(rm));
  await page.close();
}

await browser.close();
// تقرير JSON نقي UTF-8 (ملخصات الاختبارات على stdout فقط — D-25)
const reportPath = path.join(shotsDir, 'qa-report.json');
writeFileSync(reportPath, JSON.stringify(report, null, 1), 'utf8');
console.log(`report written: ${reportPath}`);
