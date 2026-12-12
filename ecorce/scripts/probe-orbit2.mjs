import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function scenario(w, mobile, chipIdx, tag) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)));
  await page.setViewport({ width: w, height: mobile ? 740 : 900, isMobile: mobile, hasTouch: mobile });
  await page.goto('http://127.0.0.1:4175/', { waitUntil: 'networkidle0' });
  await sleep(3200);
  await page.evaluate(() => document.querySelector('#collection').scrollIntoView());
  await sleep(1200);
  // تأشير: إظهار الاسم فقط بلا سعر + إيقاف الدوران
  await page.evaluate((i) => {
    const chip = document.querySelectorAll('.orbit-chip')[i];
    chip.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }));
  }, chipIdx);
  await sleep(700);
  const hoverState = await page.evaluate((i) => ({
    nameVisible: getComputedStyle(document.querySelectorAll('.orbit-chip')[i].querySelector('.chip-name')).opacity,
    centerName: document.querySelector('#orbitCenterName').textContent,
    specsHidden: document.querySelector('#orbitSpecs').hidden,
    transform: document.querySelectorAll('.orbit-chip')[i].style.transform,
  }), chipIdx);
  await sleep(1500);
  const hoverState2 = await page.evaluate((i) =>
    document.querySelectorAll('.orbit-chip')[i].style.transform, chipIdx);
  await page.screenshot({ path: `shots/orbit2-${tag}-hover.png` });
  // ضغط: وضع التفاصيل
  await page.evaluate((i) => document.querySelectorAll('.orbit-chip')[i].click(), chipIdx);
  await sleep(1600);
  const detail = await page.evaluate(() => ({
    detailClass: document.querySelector('#collection').classList.contains('is-detail'),
    specsHidden: document.querySelector('#orbitSpecs').hidden,
    price: document.querySelector('#specsPrice').textContent,
    backVisible: !document.querySelector('#orbitBack').hidden,
    themeA: getComputedStyle(document.querySelector('#orbitStage')).getPropertyValue('--theme-a'),
  }));
  await page.screenshot({ path: `shots/orbit2-${tag}-detail.png` });
  // رجوع
  await page.click('#orbitBack');
  await sleep(1200);
  const afterBack = await page.evaluate(() => ({
    detailClass: document.querySelector('#collection').classList.contains('is-detail'),
    specsHidden: document.querySelector('#orbitSpecs').hidden,
  }));
  console.log(tag, JSON.stringify({ hoverState, paused: hoverState.transform === hoverState2, detail, afterBack, errors: errors.length ? errors : 'none' }));
  await page.close();
}

await scenario(1440, false, 2, '1440-desert'); // رمال ذهب
await scenario(390, true, 3, '390-winter');    // غابة الثلج
await browser.close();
