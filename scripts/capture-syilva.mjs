// التقاط لقطات مشروع SYILVA الحي لعرضها في بانل البورتفوليو (نفس مقاسات باقي المشاريع)
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public', 'images');
mkdirSync(outDir, { recursive: true });
const URL = 'https://abodzxos946-prog.github.io/syilva/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});

async function capture(name, w, h, outW, outH, mobile) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
  await page.goto(URL, { waitUntil: 'networkidle0' });
  await sleep(6500); // السبلاش + دخول الهيرو + جاهزية قماش الضوء
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(1200);
  const raw = await page.screenshot({ fullPage: true });
  await page.close();
  const dest = path.join(outDir, name);
  let quality = 72;
  let buf = await sharp(raw).resize(outW, outH, { fit: 'cover', position: 'top' }).webp({ quality }).toBuffer();
  while (buf.length > 200_000 && quality > 50) {
    quality -= 8;
    buf = await sharp(raw).resize(outW, outH, { fit: 'cover', position: 'top' }).webp({ quality }).toBuffer();
  }
  const { writeFileSync } = await import('node:fs');
  writeFileSync(dest, buf);
  console.log(name, `${buf.length} bytes q=${quality}`);
}

await capture('work-5-desktop.webp', 1120, 900, 1120, 1900, false);
await capture('work-5-mobile.webp', 390, 844, 390, 1400, true);
await browser.close();
