// probe-p2.mjs — Prompt 2 verification: honest CTAs/labels, anchors, ribbon, form, mobile nav, FAQ, pricing sequence.
import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
const candidates = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BASE = 'http://localhost:4173/';
let failures = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`); if (!ok) failures++; };

async function newPage(w, h, mobile) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
  await page.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
  return { page, errors };
}

// --- desktop: soon labels, statuses, live button, index anchors, ribbon, FAQ ---
{
  const { page, errors } = await newPage(1440, 900, false);
  await page.goto(BASE, { waitUntil: 'networkidle0' });
  await sleep(3500);
  const d = await page.evaluate(() => {
    const soon = [...document.querySelectorAll('[data-wa], [data-platform]')].map((a) => ({
      cls: a.className, chip: a.querySelector('.soon-chip')?.textContent || null,
      bg: getComputedStyle(a).backgroundColor, disabled: a.getAttribute('aria-disabled'),
    }));
    const email = document.querySelector('[data-email]')?.getAttribute('href') || '';
    const statuses = [...document.querySelectorAll('[data-project-status]')].map((e) => e.textContent);
    const links = [...document.querySelectorAll('[data-project-link]')].map((a) => ({ hidden: a.hidden, href: a.getAttribute('href') }));
    const rows = [...document.querySelectorAll('[data-index-row]')].map((a) => a.getAttribute('href'));
    const rowStatus = [...document.querySelectorAll('[data-index="status"]')].map((e) => e.textContent);
    const mainNav = document.querySelector('.main-nav');
    const navVisible = mainNav ? getComputedStyle(mainNav).display !== 'none' : false;
    return { soon, emailOk: email.startsWith('mailto:') && email.includes('subject='), statuses, links, rows, rowStatus, navVisible };
  }).catch(() => null);
  check('P2 unconfigured CTAs labelled soon+secondary', !!d && d.soon.length >= 3 && d.soon.every((s) => s.chip === 'قريبًا' && s.disabled === 'true'), JSON.stringify(d?.soon?.map((s) => s.chip)));
  check('P2 email prefilled compose link', !!d?.emailOk);
  check('P2 project status labels honest (live first)', !!d && d.statuses[0].includes('حي') && d.statuses.slice(1).every((t) => t.includes('تجريبية')), JSON.stringify(d?.statuses));
  check('P2 live button only on SYILVA', !!d && d.links[0].hidden === false && d.links[0].href.includes('syilva') && d.links.slice(1).every((l) => l.hidden === true), JSON.stringify(d?.links));
  check('P2 index rows jump to own panels', !!d && d.rows.every((h) => h && h.startsWith('#project-')) && d.rowStatus[0].includes('حي'), JSON.stringify(d?.rows));
  check('P2 desktop main-nav visible', !!d?.navVisible);

  // ribbon: cards are links, next button navigates
  await page.evaluate(() => document.querySelector('#ribbon')?.scrollIntoView());
  await sleep(1500);
  const rib = await page.evaluate(() => ({
    cards: document.querySelectorAll('.ribbon-card').length,
    cardHrefs: [...document.querySelectorAll('.ribbon-card')].slice(0, 2).map((a) => a.getAttribute('href')),
    prev: !!document.querySelector('#ribbonPrev'), next: !!document.querySelector('#ribbonNext'),
  })).catch(() => null);
  check('P2 ribbon cards are links + nav buttons', !!rib && rib.cards === 10 && rib.cardHrefs.every((h) => h.startsWith('#project-')) && rib.prev && rib.next, JSON.stringify(rib));
  await page.click('#ribbonNext').catch(() => {});
  await sleep(2200);
  const afterNext = await page.evaluate(() => location.hash).catch(() => '');
  check('P2 ribbon Next navigates to a project panel', afterNext.startsWith('#project-'), `hash=${afterNext}`);

  // FAQ + terms
  const faq = await page.evaluate(() => ({
    items: document.querySelectorAll('.faq-item').length,
    terms: document.querySelectorAll('.term-item').length,
  })).catch(() => null);
  check('P2 FAQ + terms rendered from config', !!faq && faq.items === 6 && faq.terms === 6, JSON.stringify(faq));
  await page.evaluate(() => document.querySelector('#faq')?.scrollIntoView());
  await sleep(800);
  await page.click('.faq-item summary').catch(() => {});
  await sleep(500);
  const open = await page.evaluate(() => document.querySelector('.faq-item')?.open).catch(() => false);
  check('P2 FAQ item expands', open === true);
  check('P2 desktop no errors', errors.length === 0, errors.join(' | '));
  await page.screenshot({ path: 'shots/p2-faq-1440.png' });
  await page.close();
}

// --- form states (mobile) ---
{
  const { page, errors } = await newPage(390, 844, true);
  await page.goto(BASE, { waitUntil: 'networkidle0' });
  await sleep(3500);
  await page.evaluate(() => document.querySelector('#contact')?.scrollIntoView());
  await sleep(1500);
  const untouched = await page.evaluate(() => ({
    invalidAttrs: document.querySelectorAll('#contactForm [aria-invalid]').length,
    errVisible: [...document.querySelectorAll('#contactForm .field-error')].some((e) => !e.hidden),
  })).catch(() => null);
  check('P2 form untouched: no invalid styling/errors', !!untouched && untouched.invalidAttrs === 0 && !untouched.errVisible, JSON.stringify(untouched));
  await page.click('#cf-submit').catch(() => {});
  await sleep(700);
  const afterSubmit = await page.evaluate(() => ({
    nameInvalid: document.querySelector('#cf-name')?.getAttribute('aria-invalid'),
    errName: document.querySelector('#err-name')?.textContent,
    errHidden: document.querySelector('#err-name')?.hidden,
    focused: document.activeElement?.id,
  })).catch(() => null);
  check('P2 form submit-empty: inline error + focus first', !!afterSubmit && afterSubmit.nameInvalid === 'true' && afterSubmit.errHidden === false && afterSubmit.focused === 'cf-name', JSON.stringify(afterSubmit));
  await page.type('#cf-name', 'أحمد محمد');
  await page.type('#cf-phone', '01001234567');
  await page.select('#cf-type', 'صفحة هبوط');
  await page.type('#cf-details', 'عندي متجر صغير وأريد صفحة هبوط لحملة جديدة خلال أسبوعين.');
  await sleep(400);
  const cleared = await page.evaluate(() => document.querySelector('#cf-name')?.getAttribute('aria-invalid')).catch(() => null);
  check('P2 form valid input clears error', cleared === null, `aria-invalid=${cleared}`);
  await page.screenshot({ path: 'shots/p2-contact-soon-390.png' });
  await page.click('#cf-submit').catch(() => {});
  await sleep(3000);
  const sent = await page.evaluate(() => ({
    successVisible: !document.querySelector('#formSuccess')?.hidden,
    successText: document.querySelector('#formSuccess')?.textContent,
    btnDisabled: document.querySelector('#cf-submit')?.disabled,
  })).catch(() => null);
  check('P2 form valid: honest compose state + no duplicate', !!sent && sent.successVisible && sent.successText.includes('البريد') && sent.btnDisabled === true, JSON.stringify(sent));
  await page.click('#cf-submit').catch(() => {});
  await sleep(400);
  check('P2 form mobile no errors', errors.length === 0, errors.join(' | '));
  await page.close();
}

// --- mobile: bottom nav + pricing sequential + deep panel anchor ---
{
  const { page, errors } = await newPage(390, 844, true);
  await page.goto(BASE, { waitUntil: 'networkidle0' });
  await sleep(3500);
  const nav = await page.evaluate(() => {
    const n = document.querySelector('.mobile-nav');
    return { display: n ? getComputedStyle(n).display : null, links: n ? n.querySelectorAll('a').length : 0 };
  }).catch(() => null);
  check('P2 mobile bottom nav visible with 5 links', !!nav && nav.display !== 'none' && nav.links === 5, JSON.stringify(nav));
  await page.evaluate(() => document.querySelector('#services')?.scrollIntoView());
  await sleep(1500);
  const seq = await page.evaluate(() => {
    const notes = [...document.querySelectorAll('[data-note]')].map((n) => { const r = n.getBoundingClientRect(); return { top: Math.round(r.top + window.scrollY), bottom: Math.round(r.bottom + window.scrollY) }; });
    return notes;
  }).catch(() => null);
  const sequential = !!seq && seq.length === 3 && seq[1].top >= seq[0].bottom - 2 && seq[2].top >= seq[1].bottom - 2;
  check('P2 pricing cards sequential on mobile (no overlap)', sequential, JSON.stringify(seq));
  await page.screenshot({ path: 'shots/p2-services-mobile.png' });
  // mobile nav click -> contact
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(600);
  await page.click('.mobile-nav a[href="#contact"]').catch(() => {});
  await sleep(2500);
  const atContact = await page.evaluate(() => location.hash).catch(() => '');
  check('P2 mobile nav navigates to contact', atContact === '#contact', `hash=${atContact}`);
  check('P2 mobile no errors', errors.length === 0, errors.join(' | '));
  await page.close();
}
// --- deep link to a project panel ---
{
  const { page, errors } = await newPage(390, 844, true);
  await page.goto(BASE + '#project-mihmas', { waitUntil: 'networkidle0' });
  await sleep(4500);
  const s = await page.evaluate(() => {
    const p = document.querySelector('#project-mihmas');
    return { hash: location.hash, panelTopGap: p ? Math.round(p.getBoundingClientRect().top) : null };
  }).catch(() => null);
  check('P2 deep link #project-mihmas lands at panel', !!s && s.hash === '#project-mihmas' && s.panelTopGap !== null && Math.abs(s.panelTopGap) < 200, JSON.stringify(s));
  check('P2 deep-link no errors', errors.length === 0, errors.join(' | '));
  await page.close();
}
console.log(failures === 0 ? 'ALL P2 CHECKS PASS' : `${failures} P2 CHECK(S) FAILED`);
await browser.close();
process.exit(failures ? 1 : 0);
