// ============================================================
// main.js — منسّق «لِحَاء» v22: سبلاش Forge + ضوء نافذة + طاولة + Coverflow
// ============================================================
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { GALLERY } from './data/fragrances.js';
import { initWindowLight } from './scene/window-light.js';
import { initBench } from './scene/bench.js';
import { initCoverflow } from './scene/coverflow.js';

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

try {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo(0, 0);
} catch { /* restricted */ }

/* ---------- Lenis + GSAP (سرعة مُراجَعة ومقاسة — انظر PROGRESS خطوة 7/9) ---------- */
let lenis = null;
if (!reduced) {
  const mobileScroll = matchMedia('(pointer: coarse), (max-width: 1023px)').matches;
  lenis = new Lenis({
    duration: 2.2,
    smoothWheel: true,
    wheelMultiplier: 0.54,
    touchMultiplier: mobileScroll ? 0.54 : 0.5,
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

/* ---------- حقيبة التسوق (تجريبية محلية) ---------- */
let bagCount = 0;
const bagBadge = document.querySelector('#bagCount');
const toastEl = document.querySelector('#toast');
let toastTimer = 0;
function showToast(text) {
  document.querySelector('#toastText').textContent = text;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2400);
}
window.addEventListener('syilva:add-bag', (e) => {
  bagCount += 1;
  bagBadge.hidden = false;
  bagBadge.textContent = String(bagCount);
  showToast(`Added ${e.detail?.name ?? 'perfume'} to your bag ✓`);
});
window.addEventListener('syilva:add-kit', (e) => {
  const n = Array.isArray(e.detail) ? e.detail.length : 0;
  if (!n) return;
  bagCount += n;
  bagBadge.hidden = false;
  bagBadge.textContent = String(bagCount);
  showToast(`Added ${n} ${n === 1 ? 'perfume' : 'perfumes'} to your bag ✓`);
});

/* ---------- معرض الحملة ---------- */
document.querySelector('#wornStrip').innerHTML = GALLERY.map((g) => `
  <figure class="worn-card"><img src="${g.src}" alt="${g.alt}" width="700" height="900" loading="lazy" decoding="async"></figure>`).join('');

/* ---------- حلقة نصية للمخطط ---------- */
function buildRing(container, phrase) {
  if (!container) return;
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
}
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

/* ---------- ضوء النافذة + الطاولة + الكاروسيل ---------- */
const light = initWindowLight(document.querySelector('#lightCanvas'), { reduced, finePointer });
initBench({ gsap, reduced, finePointer });
initCoverflow({ reduced });

/* ---------- سبلاش Forge + دخول الهيرو ---------- */
const splashEl = document.querySelector('#splash');
const splashWord = document.querySelector('#splashWord');
const COOLING = ['#FFF6DD', '#FFC285', '#E0483E', '#F8F9FA'];
let heroLit = false;

function heroIntro() {
  if (heroLit) return;
  heroLit = true;
  light.setLit(true);
  if (reduced) {
    gsap.set('.mask-inner', { yPercent: 0 });
    return;
  }
  gsap.to('.mask-inner', { yPercent: 0, duration: 0.85, stagger: 0.12, ease: 'power3.out' });
  gsap.fromTo('.bench-photo', { scale: 1.08, filter: 'blur(14px)', opacity: 0.01 },
    { scale: 1, filter: 'blur(0px)', opacity: 1, duration: 1.4, ease: 'power3.out' });
  gsap.from(['.eyebrow', '.hero-sub', '.hero-ctas', '.trust-row'], { y: 18, opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out', delay: 0.15 });
  gsap.from(['.picker-row', '.bench-frame', '.kit-dock'], { y: 24, opacity: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out', delay: 0.35 });
}
gsap.set('.mask-inner', { yPercent: 108 });

function endSplash(instant) {
  if (!splashEl || splashEl.dataset.done) return;
  splashEl.dataset.done = '1';
  try { sessionStorage.setItem('syilva-splash-seen', '1'); } catch { /* blocked */ }
  if (instant) {
    splashEl.remove();
    heroIntro();
    return;
  }
  const word = splashWord.getBoundingClientRect();
  const logo = document.querySelector('.brand-word')?.getBoundingClientRect();
  heroIntro();
  if (logo && word.height > 0) {
    gsap.to(splashWord, {
      x: logo.left - word.left,
      y: logo.top - word.top,
      scale: logo.height / word.height,
      transformOrigin: '0% 0%',
      duration: 0.9,
      ease: 'power4.inOut',
    });
  }
  gsap.to(splashEl, {
    opacity: 0, duration: 0.9, ease: 'power2.inOut', delay: 0.15,
    onComplete: () => splashEl.remove(),
  });
}

let seenSplash = false;
try { seenSplash = Boolean(sessionStorage.getItem('syilva-splash-seen')); } catch { seenSplash = false; }
const skipSplash = reduced || seenSplash || document.documentElement.hasAttribute('data-nosplash') ||
  matchMedia('(max-width: 1023px)').matches;

if (!splashEl || skipSplash) {
  splashEl?.remove();
  heroIntro();
} else {
  const brand = 'SYILVA';
  const FIRST = 0.3; const EVERY = 0.17; const STRIKE = 0.42;
  const rand = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  [...brand].forEach((ch, i) => {
    const wrap = document.createElement('span');
    wrap.className = 'splash-letter';
    wrap.textContent = ch;
    splashWord.appendChild(wrap);
    gsap.set(wrap, { opacity: 0, transformOrigin: '50% 100%' });
    const at = FIRST + i * EVERY;
    gsap.timeline({ delay: at })
      .to(wrap, { opacity: 1, duration: 0.05 })
      .fromTo(wrap, { y: '-0.32em', scaleY: 1.1, scaleX: 0.94 },
        { y: '0em', scaleY: 0.82, scaleX: 1.14, duration: STRIKE * 0.35, ease: 'power2.out' })
      .to(wrap, { scaleY: 1, scaleX: 1, duration: STRIKE * 0.65, ease: 'elastic.out(1, 0.55)' })
      .to(wrap, { color: COOLING[3], duration: 1.2 }, at);
    // شرارات عند نقطة الضربة
    for (let s = 0; s < 9; s++) {
      const spark = document.createElement('span');
      spark.className = 'splash-spark';
      const size = 2 + 2.5 * rand(i * 17 + s * 5);
      spark.style.width = `${size}px`;
      spark.style.height = `${size}px`;
      wrap.appendChild(spark);
      const angle = -Math.PI * (0.1 + 0.8 * rand(i * 31 + s));
      const speed = 50 + 90 * rand(i * 7 + s * 3);
      const fall = 30 + 50 * rand(i * 11 + s * 7);
      spark.animate([
        { opacity: 0, transform: 'translate(0,0)' },
        { opacity: 1, transform: 'translate(0,0)', offset: 0.02 },
        { opacity: 1, transform: `translate(${Math.cos(angle) * speed * 0.6}px, ${Math.sin(angle) * speed * 0.6}px)` },
        { opacity: 0, transform: `translate(${Math.cos(angle) * speed}px, ${Math.sin(angle) * speed + fall}px)` },
      ], { duration: 550 + 350 * rand(s * 3 + i), delay: (at + STRIKE * 0.35) * 1000, fill: 'both', easing: 'ease-out' });
    }
  });
  const dot = document.createElement('span');
  dot.className = 'splash-dot';
  dot.textContent = '.';
  splashWord.appendChild(dot);
  const dotAt = FIRST + brand.length * EVERY + 0.06;
  gsap.set(dot, { opacity: 0 });
  gsap.fromTo(dot, { opacity: 0, y: '-1.6em' },
    { opacity: 1, y: '0em', duration: 0.48, delay: dotAt, ease: 'power2.in' });
  gsap.fromTo('.splash-sub', { opacity: 0 }, { opacity: 1, duration: 0.8, delay: dotAt });

  const handoffAt = (dotAt + 0.48 + 0.5) * 1000;
  const handoffTimer = setTimeout(() => endSplash(false), handoffAt);
  const skip = () => { clearTimeout(handoffTimer); endSplash(true); };
  splashEl.addEventListener('pointerdown', skip, { once: true });
  window.addEventListener('keydown', skip, { once: true });
}

/* ---------- كشف الأقسام وبارالاكس ---------- */
if (!reduced) {
  const reveal = (selector) => gsap.utils.toArray(selector).forEach((el) => {
    gsap.from(el, {
      y: 40, opacity: 0, duration: 0.85, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });
  reveal('.signature-copy');
  reveal('.signature-photo');
  reveal('.notes-copy');
  reveal('.diagram-copy');
  reveal('.atelier-panel');
  reveal('.cta-title');

  gsap.to('.notes-word-1', {
    xPercent: 14, ease: 'none',
    scrollTrigger: { trigger: '#notes', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
  });
  gsap.to('.notes-word-3', {
    xPercent: -12, ease: 'none',
    scrollTrigger: { trigger: '#notes', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
  });
  gsap.fromTo('#wornStrip', { x: 40 }, {
    x: -40, ease: 'none',
    scrollTrigger: { trigger: '#worn', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
  });
}
ScrollTrigger.create({
  trigger: '#notes', start: 'top 80%', end: 'bottom 20%',
  onUpdate: (self) => {
    const c = document.querySelector('#notesCounter');
    if (c) c.textContent = String(Math.round(self.progress * 100)).padStart(3, '0');
  },
});

/* الهيدر يكتسب خلفية مجمّدة داكنة بعد أول تمرير كي يظل مقروءًا فوق الأقسام الفاتحة */
const headerEl = document.querySelector('#siteHeader');
const syncHeader = () => headerEl?.classList.toggle('is-scrolled', window.scrollY > 12);
window.addEventListener('scroll', syncHeader, { passive: true });
syncHeader();

document.querySelector('#year').textContent = String(new Date().getFullYear());
window.addEventListener('load', () => ScrollTrigger.refresh());
