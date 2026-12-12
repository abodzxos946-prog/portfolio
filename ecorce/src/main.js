// ============================================================
// main.js — منسّق «لِحَاء»: لودر + Lenis/GSAP + محتوى ديناميكي + مشهد الزجاجة
// ============================================================
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { FRAGRANCES, GALLERY } from './data/fragrances.js';

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

try {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo(0, 0);
} catch { /* بيئات مقيدة */ }

/* ---------- اللودر (≤1.2s، يُكتب عند بدء الانسحاب فقط) ---------- */
const loader = document.querySelector('#loader');
let loaderDone = false;
function finishLoader() {
  if (loaderDone) return;
  loaderDone = true;
  try { sessionStorage.setItem('liha-loader-seen', '1'); } catch { /* وضع خاص */ }
  loader.classList.add('is-done');
  setTimeout(() => loader.remove(), 800);
}
let seenBefore = false;
try { seenBefore = Boolean(sessionStorage.getItem('liha-loader-seen')); } catch { seenBefore = false; }
if (seenBefore || reduced) {
  loader.remove();
  loaderDone = true;
} else {
  window.addEventListener('load', () => setTimeout(finishLoader, 350), { once: true });
  setTimeout(finishLoader, 1150);
}

/* ---------- Lenis + GSAP ---------- */
let lenis = null;
if (!reduced) {
  const mobileScroll = matchMedia('(pointer: coarse), (max-width: 1023px)').matches;
  // إيقاع فاخر هادئ (مُراجَع ومقاس في خطوة 7): أبطأ من الإعداد الأولي بـ~30%
  lenis = new Lenis({
    duration: 2.2,
    smoothWheel: true,
    wheelMultiplier: 0.6,
    touchMultiplier: mobileScroll ? 0.6 : 0.55,
    syncTouch: mobileScroll,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: -68 });
    else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  });
});

/* ---------- المحتوى الديناميكي: كاروسيل العطور ومعرض الحملة ---------- */
const money = (n) => `${n} ر.س`;
document.querySelector('#collectionRail').innerHTML = FRAGRANCES.map((f) => `
  <figure class="fragrance-card">
    <img src="${f.image}" alt="عطر ${f.nameAr}" width="800" height="1000" loading="lazy" decoding="async">
    <figcaption>
      <p class="fragrance-name">${f.nameAr}</p>
      <p class="fragrance-latin" dir="ltr">${f.nameLatin}</p>
      <p class="fragrance-notes">${f.notes} · ${f.family}</p>
      <p class="fragrance-price">${money(f.price)}</p>
    </figcaption>
  </figure>`).join('');

document.querySelector('#wornStrip').innerHTML = GALLERY.map((g) => `
  <figure class="worn-card"><img src="${g.src}" alt="${g.alt}" width="700" height="900" loading="lazy" decoding="async"></figure>`).join('');

/* ---------- حروف الحلقات (بديل textPath الموثوق) ---------- */
function buildRing(container, phrase) {
  if (!container) return () => {};
  const letters = [...phrase].map((ch) => {
    const s = document.createElement('span');
    s.className = 'ring-letter';
    s.textContent = ch === ' ' ? '\u00a0' : ch;
    container.appendChild(s);
    return s;
  });
  function layout() {
    const size = container.clientWidth;
    if (!size) return;
    const radius = size / 2 - 8;
    letters.forEach((s, i) => {
      const a = (i / letters.length) * 360;
      s.style.transform = `translate(-50%, -50%) rotate(${a}deg) translateY(${-radius}px)`;
    });
  }
  layout();
  window.addEventListener('resize', layout);
  document.fonts?.ready.then(layout);
  return layout;
}
buildRing(document.querySelector('#ringText'), 'LIHA · MAISON DE PARFUM · GRASSE · TAIF · ');
buildRing(document.querySelector('#ringText2'), 'LABDANUM · BENZOIN · SANDALWOOD · VANILLA · ');

/* ---------- أزرار النية ---------- */
document.querySelectorAll('.intent-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.intent-pill').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-pressed', 'true');
  });
});

/* ---------- مشهد الزجاجة (حزمة كسولة بعد أول رسم) ---------- */
const notesCounter = document.querySelector('#notesCounter');
document.fonts?.ready.then(() => {
  const kickoff = () => {
    import('./scene/bottle.js')
      .then((mod) => mod.initBottleScene({
        gsap, ScrollTrigger, reduced,
        onNotesProgress: (t) => {
          if (notesCounter) notesCounter.textContent = String(Math.round(t * 100)).padStart(3, '0');
        },
      }))
      .catch(() => {
        document.documentElement.classList.add('webgl-failed');
        const fb = document.querySelector('#bottleFallback');
        if (fb) fb.hidden = false;
      });
  };
  if (window.requestIdleCallback) window.requestIdleCallback(kickoff, { timeout: 1800 });
  else setTimeout(kickoff, 500);
});

/* ---------- حركات الكشف والبارالاكس ---------- */
if (!reduced) {
  const reveal = (selector) => gsap.utils.toArray(selector).forEach((el) => {
    gsap.from(el, {
      y: 40, opacity: 0, duration: 0.85, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });
  reveal('.signature-copy');
  reveal('.signature-photo');
  reveal('.fragrance-card');
  reveal('.notes-copy');
  reveal('.diagram-copy');
  reveal('.worn-card');
  reveal('.atelier-panel');
  reveal('.cta-title');

  // كلمات النوتات تنزلق خلف الزجاجة مع السكرول
  gsap.to('.notes-word-1', {
    xPercent: 14, ease: 'none',
    scrollTrigger: { trigger: '#notes', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
  });
  gsap.to('.notes-word-3', {
    xPercent: -12, ease: 'none',
    scrollTrigger: { trigger: '#notes', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
  });
  // شريط المعرض يتحرك قليلًا مع السكرول
  gsap.fromTo('#wornStrip', { x: 40 }, {
    x: -40, ease: 'none',
    scrollTrigger: { trigger: '#worn', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
  });
}

document.querySelector('#year').textContent = String(new Date().getFullYear());
window.addEventListener('load', () => ScrollTrigger.refresh());
