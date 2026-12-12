import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
await page.setViewport({ width: 1440, height: 900 });
await page.goto('http://127.0.0.1:4175/', { waitUntil: 'networkidle0' });
await sleep(5000); // سبلاش (~2.5s) + دخول الهيرو

const state0 = await page.evaluate(() => ({
  splashGone: !document.querySelector('#splash'),
  kitCount: document.querySelector('#kitCountNum').textContent,
  lifted: document.querySelectorAll('.bench-item.is-lifted').length,
  title3: document.querySelector('#titleLine3').textContent,
}));
console.log('initial:', JSON.stringify(state0));

// اختيار مزاج After Dark
await page.click('[data-tab="night"]');
await sleep(1200);
const state1 = await page.evaluate(() => ({
  kitCount: document.querySelector('#kitCountNum').textContent,
  lifted: document.querySelectorAll('.bench-item.is-lifted').length,
  title3: document.querySelector('#titleLine3').textContent,
  mood: document.querySelector('#kitMood').textContent,
}));
console.log('after dark tab:', JSON.stringify(state1));
await page.screenshot({ path: 'shots/v22-bench-night.png' });

// إزالة من الدوك ثم إضافة للحقيبة
await page.click('.kit-chip');
await sleep(600);
const state2 = await page.evaluate(() => ({
  kitCount: document.querySelector('#kitCountNum').textContent,
  chips: document.querySelectorAll('.kit-chip').length,
}));
await page.click('#kitAddBtn');
await sleep(700);
const state3 = await page.evaluate(() => ({
  bag: document.querySelector('#bagCount').textContent,
  bagHidden: document.querySelector('#bagCount').hidden,
}));
console.log('dock/bag:', JSON.stringify({ state2, state3 }));

// الكاروسيل: تقدم تلقائي + إيقاف عند التأشير + سعر عند الضغط على المركزي
await page.evaluate(() => document.querySelector('#collection').scrollIntoView());
await sleep(1500);
const cap0 = await page.evaluate(() => document.querySelector('#cfTitle').textContent);
await sleep(5200);
const cap1 = await page.evaluate(() => document.querySelector('#cfTitle').textContent);
await page.mouse.move(720, 620);
await sleep(400);
await page.evaluate(() => document.querySelector('#cfFrame').dispatchEvent(new PointerEvent('pointerenter', { bubbles: true })));
await sleep(300);
const capHover = await page.evaluate(() => document.querySelector('#cfTitle').textContent);
await sleep(5200);
const capHover2 = await page.evaluate(() => document.querySelector('#cfTitle').textContent);
const priceBeforeClick = await page.evaluate(() => document.querySelector('#cfMeta').textContent.includes('SAR'));
await page.evaluate(() => {
  const cards = document.querySelectorAll('.cf-card');
  const idx = [...cards].findIndex((c) => c.style.zIndex === '100');
  cards[idx >= 0 ? idx : 0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
});
await sleep(700);
const priceAfterClick = await page.evaluate(() => ({
  meta: document.querySelector('#cfMeta').textContent.includes('SAR'),
  addHidden: document.querySelector('#cfAddBtn').hidden,
}));
console.log('coverflow:', JSON.stringify({ cap0, cap1, capHover, paused: capHover === capHover2, priceBeforeClick, priceAfterClick }));
console.log('errors:', errors.length ? errors : 'none');
await browser.close();
