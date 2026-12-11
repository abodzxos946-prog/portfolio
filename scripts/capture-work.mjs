// التقاط لقطات المشاريع الأربعة من work-screens/*.html إلى public/images/*.webp
// التشغيل: npm run capture  (أداة تطوير فقط — لا تدخل في بناء الموقع)
// استبدال لقطة حقيقية لاحقًا: ضع الملف الجديد بنفس الاسم والمقاس في public/images/

import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public', 'images');
mkdirSync(outDir, { recursive: true });

const candidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];
const executablePath = candidates.find((p) => existsSync(p));
if (!executablePath) {
  console.error('لم يتم العثور على Chrome/Edge — ثبّت أحدهما ثم أعد المحاولة.');
  process.exit(1);
}

const SIZES = [
  { suffix: 'desktop', width: 1120, height: 1900, viewportH: 900 },
  { suffix: 'mobile', width: 390, height: 1400, viewportH: 844 },
];

async function toWebp(pngBuffer, outPath, width, height) {
  for (const quality of [82, 76, 70, 64]) {
    await sharp(pngBuffer)
      .resize(width, height, { fit: 'cover', position: 'top' })
      .webp({ quality })
      .toFile(outPath);
    const kb = statSync(outPath).size / 1024;
    if (kb <= 200) return kb;
  }
  return statSync(outPath).size / 1024;
}

const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--force-color-profile=srgb'],
});

try {
  for (let n = 1; n <= 4; n++) {
    const url = 'file:///' + path.join(root, 'work-screens', `work-${n}.html`).split(path.sep).join('/');
    for (const size of SIZES) {
      const page = await browser.newPage();
      await page.setViewport({ width: size.width, height: size.viewportH, deviceScaleFactor: 1 });
      await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
      await new Promise((r) => setTimeout(r, 600)); // استقرار الخطوط
      const shot = await page.screenshot({ type: 'png', fullPage: true });
      const out = path.join(outDir, `work-${n}-${size.suffix}.webp`);
      const kb = await toWebp(shot, out, size.width, size.height);
      console.log(`work-${n}-${size.suffix}.webp — ${size.width}x${size.height} — ${kb.toFixed(0)}KB`);
      await page.close();
    }
  }
} finally {
  await browser.close();
}
console.log('تم الالتقاط بنجاح.');
