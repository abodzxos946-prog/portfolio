// probe-cold.mjs — first-load corruption reproduction (cache disabled + throttling).
// Journey: slow scroll top->bottom recording center section, pin spacers, overlaps.
import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
const candidates = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BASE = 'http://localhost:4173/?debugSt=1';

const ctx = await browser.createBrowserContext();
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
await page.setViewport({ width: 1440, height: 900 });
const client = await page.createCDPSession();
await client.send('Network.enable');
await client.send('Network.setCacheDisabled', { cacheDisabled: true });
await client.send('Network.emulateNetworkConditions', {
  offline: false, latency: 250, downloadThroughput: (400 * 1024) / 8, uploadThroughput: (200 * 1024) / 8,
});

async function snapshot(page, label) {
  return page.evaluate(() => {
    const secs = ['#hero', '#sketch', '#ribbon', '#work', '#services', '#process', '#tools', '#contact']
      .map((sel) => { const el = document.querySelector(sel); if (!el) return `${sel}:null`; const r = el.getBoundingClientRect(); return `${sel}@${Math.round(r.top + window.scrollY)}h${Math.round(el.offsetHeight)}`; });
    const panels = [...document.querySelectorAll('.work-panel')].map((p) => {
      const r = p.getBoundingClientRect(); const cs = getComputedStyle(p);
      return `#p${p.dataset.projectPanel}:top${Math.round(r.top)} pos${cs.position}`;
    });
    const st = window.__ST?.getAll?.().map((t) => {
      const trig = t.trigger?.id || (t.trigger?.className || '').toString().slice(0, 24);
      return `${trig}[${Math.round(t.start)}..${Math.round(t.end)} p${t.progress?.toFixed(2)} pin:${!!t.pin}]`;
    });
    return {
      y: Math.round(window.scrollY), docH: document.documentElement.scrollHeight,
      fonts: document.fonts?.status, loader: !!document.querySelector('#loader'),
      spacers: document.querySelectorAll('.pin-spacer').length,
      secs, panels, triggers: st,
    };
  }).then((s) => { console.log(label, JSON.stringify(s)); return s; }).catch((e) => { console.log(label, 'ERR', String(e).slice(0, 120)); return null; });
}

const t0 = Date.now();
const gp = page.goto(BASE, { waitUntil: 'domcontentloaded' }).catch(() => {});
await page.waitForFunction(() => !!document.querySelector('#hero') && (() => { const l = document.querySelector('#loader'); return !l || getComputedStyle(l).visibility === 'hidden'; })(), { timeout: 30000 }).catch(() => {});
console.log('loader gone after', Date.now() - t0, 'ms');
await snapshot(page, '[after-loader]');
// Journey starts IMMEDIATELY (worst case: user scrolls the moment the visual
// loader disappears, while throttled chunks/fonts are still in flight).

// Slow journey: record center section sequence + overlaps
await page.mouse.move(720, 450);
const seen = [];
const overlaps = [];
const shotDone = new Set();
for (let i = 0; i < 170; i++) {
  const st = await page.evaluate(() => {
    const cy = innerHeight / 2;
    const centerEl = document.elementFromPoint(innerWidth / 2, cy);
    const sec = centerEl?.closest?.('section, footer');
    // overlap: a fixed work panel whose rect intersects ribbon/process/sketch rects
    const fixedPanels = [...document.querySelectorAll('.work-panel')].filter((p) => getComputedStyle(p).position === 'fixed');
    const overlapInfo = fixedPanels.map((p) => {
      const pr = p.getBoundingClientRect();
      return { panel: p.dataset.projectPanel, top: Math.round(pr.top), bottom: Math.round(pr.bottom) };
    });
    return { y: Math.round(scrollY), center: sec?.id || sec?.className?.toString().slice(0, 20) || centerEl?.tagName, fixed: overlapInfo };
  }).catch(() => null);
  if (st) {
    seen.push(st.center);
    // panel fixed is expected while its own section active; flag if center is ribbon/sketch/process while panel fixed visible
    if (st.fixed.length && ['ribbon', 'sketch', 'process'].includes(st.center)) {
      overlaps.push({ ...st, step: i });
    }
  }
  await page.mouse.wheel({ deltaY: 500 });
  await sleep(300);
  const st2 = seen[seen.length - 1];
  if (st && st2 && !shotDone.has(st2) && ['ribbon', 'process'].includes(st2)) {
    shotDone.add(st2);
    await page.screenshot({ path: `shots/cold-${st2}.png` });
  }
  for (const f of st?.fixed || []) {
    const key = 'panel' + f.panel;
    if (!shotDone.has(key)) { shotDone.add(key); await page.screenshot({ path: `shots/cold-p${f.panel}.png` }); }
  }
}
console.log('fonts status at journey end:', await page.evaluate(() => document.fonts?.status).catch(() => null));
console.log('CENTER SEQUENCE:', seen.join(' > '));
console.log('OVERLAPS (panel fixed while center=ribbon/sketch/process):', JSON.stringify(overlaps.slice(0, 6)));
await snapshot(page, '[journey-end]');
// Reverse journey quick check (through Lenis, like the real back-to-top button)
await page.evaluate(() => { const l = window.__getLenis?.(); if (l) l.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0); });
await sleep(1500);
const top = await page.evaluate(() => ({ y: Math.round(scrollY), teaH: document.querySelector('.glass-liquid-rect')?.getAttribute('height') }));
console.log('[back-to-top]', JSON.stringify(top));
console.log('errors:', errors.length ? errors : 'none');
await ctx.close();
await browser.close();
