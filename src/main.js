// ============================================================
// main.js — منسّق الموقع: GSAP + Lenis + كل التفاعلات العامة
// القاعدة الذهبية: كل حركة تمرير scrubbed وقابلة للعكس بدقة.
// الاستثناءات الزمنية الوحيدة: اللودر، طيران النموذج، الماركي، الهيدر/المؤشر/المغناطيسية.
// ============================================================

import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import Lenis from 'lenis';
import { CONFIG } from './content.js';
// ملحوظة أداء: كل المشاهد تُحمّل كحزم منفصلة (dynamic import) وتُهيّأ بعد اللودر/في الخمول
// — حتى لا تتنافس تهيئة الـpins مع أول رسم (LCP/TBT)، وتُوفَّر كاملة على الجوال الاستاتيكي.

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, MotionPathPlugin);
// v26: تجاهل قفزات شريط عنوان الجوال حتى لا يعيد حساب الـpins مع كل سكرول صغير
ScrollTrigger.config({ ignoreMobileResize: true });
// v29: لحظة بدء الحزمة — سقف اللودر الصلب 1400ms يُحسب منها (برومبت 1)
const BOOT_START = performance.now();
window.__bootStarted = true;

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// v14: دفاع ثانٍ بعد سكربت الهيدر — الموقع يفتح على الهيرو دائمًا (بلا استرجاع موضع سابق)
try {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo(0, 0);
} catch { /* بيئات مقيدة */ }
// الجوال يأخذ نفس التجربة المتحركة المعاد تركيبها (قرار مالك v9: الاستاتيك أُلغي — الحركة مع السكرول أساسية)
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const mm = gsap.matchMedia();

const waLink = (msg) =>
  `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;

// رقم واتساب الافتراضي رمز placeholder: الروابط تبقى معطّلة حتى يُستبدل برقم حقيقي
const WA_PLACEHOLDER = '966500000000';
const waIsPlaceholder = !CONFIG.whatsapp || CONFIG.whatsapp === WA_PLACEHOLDER;

// v29 (برومبت 2): أي رابط غير مهيأ لا يبدو CTA نشطًا — يُوسم «قريبًا» بصريًا
// وثانويًا (is-soon) ويُعطَّل فعليًا عن التبويب والنقر.
const STATUS_LABELS = {
  live: 'موقع حي — نموذج تجريبي',
  concept: 'معاينة تجريبية',
};
function inertLink(a) {
  a.setAttribute('href', '#');
  a.setAttribute('aria-disabled', 'true');
  a.tabIndex = -1;
  a.classList.add('is-soon');
  if (!a.querySelector('.soon-chip')) {
    const chip = document.createElement('span');
    chip.className = 'soon-chip';
    chip.textContent = 'قريبًا';
    a.appendChild(chip);
  }
}

// ---------- تطبيق CONFIG (الاستبدال المستقبلي في مكان واحد) ----------
function applyConfig() {
  document.querySelectorAll('[data-name]').forEach((el) => {
    el.textContent = CONFIG.name;
  });
  document.title = document.title.replaceAll('[الاسم]', CONFIG.name);
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', metaDesc.getAttribute('content').replaceAll('[الاسم]', CONFIG.name));

  document.querySelectorAll('[data-wa]').forEach((a) => {
    if (waIsPlaceholder) inertLink(a);
    else a.setAttribute('href', waLink('مرحبًا، عندي مشروع وأرغب في الاستشارة.'));
  });
  document.querySelectorAll('[data-email]').forEach((a) => {
    if (!CONFIG.email) return;
    const subject = encodeURIComponent('طلب مشروع موقع');
    const body = encodeURIComponent('مرحبًا عبد الحميد،\nأرغب في مشروع موقع.\nنوع المشروع: \nهدف الموقع: \nالجدول الزمني المفضل: \nهل يوجد موقع حالي؟ ');
    a.setAttribute('href', `mailto:${CONFIG.email}?subject=${subject}&body=${body}`);
  });
  document.querySelectorAll('[data-platform]').forEach((a) => {
    const url = CONFIG[a.dataset.platform];
    if (url && url !== '#') a.setAttribute('href', url);
    else inertLink(a);
  });
  document.querySelectorAll('[data-svc-price]').forEach((el) => {
    const svc = CONFIG.services?.[Number(el.dataset.svcPrice)];
    if (svc) el.textContent = svc.price;
  });
  document.querySelectorAll('[data-svc-time]').forEach((el) => {
    const svc = CONFIG.services?.[Number(el.dataset.svcTime)];
    if (svc) el.textContent = svc.time;
  });
  document.querySelectorAll('[data-project-panel]').forEach((panel, i) => {
    const p = CONFIG.projects[i];
    if (!p) return;
    const nameEl = panel.querySelector('[data-project="name"]');
    const typeEl = panel.querySelector('[data-project="type"]');
    const didEl = panel.querySelector('[data-project="did"]');
    const statusEl = panel.querySelector('[data-project-status]');
    const linkEl = panel.querySelector('[data-project-link]');
    if (nameEl) nameEl.textContent = p.name;
    if (typeEl) typeEl.textContent = p.type;
    if (didEl) didEl.textContent = p.did;
    if (statusEl) statusEl.textContent = STATUS_LABELS[p.status] || '';
    if (linkEl && p.link && p.link !== '#') {
      linkEl.setAttribute('href', p.link);
      linkEl.hidden = false;
      // نص الزر الوحيد الحي يصرّح بفتح موقع فعلي (البقية معاينات بلا رابط)
      for (const node of linkEl.childNodes) {
        if (node.nodeType === 3 && node.textContent.trim()) { node.textContent = 'افتح الموقع الحي '; break; }
      }
    } else if (linkEl) {
      linkEl.hidden = true; // بلا رابط حي لا زر وهمي — الحالة تُقرأ من الشارة
    }
  });
  // فهرس الأعمال (v12): نفس مصدر المشاريع — كل صف يقفز إلى لوحة مشروعه (v29)
  document.querySelectorAll('[data-index-row]').forEach((row, i) => {
    const p = CONFIG.projects[i];
    if (!p) return;
    const nameEl = row.querySelector('[data-index="name"]');
    const typeEl = row.querySelector('[data-index="type"]');
    const statusEl = row.querySelector('[data-index="status"]');
    if (nameEl) nameEl.textContent = p.name;
    if (typeEl) typeEl.textContent = p.type;
    if (statusEl) statusEl.textContent = STATUS_LABELS[p.status] || '';
    if (p.slug) row.setAttribute('href', `#project-${p.slug}`);
  });
  // شارة «الأكثر طلبًا» من الإعدادات فقط: تُزال من أي ملاحظة لم تُعلَّم badge
  document.querySelectorAll('[data-note]').forEach((note, i) => {
    const tag = note.querySelector('.note-tag');
    if (tag && !CONFIG.services?.[i]?.badge) tag.remove();
  });
  // سطر التوفر: يظهر فقط إن كتبه المالك في الإعدادات
  if (CONFIG.availability) {
    document.querySelectorAll('[data-availability]').forEach((el) => {
      el.textContent = CONFIG.availability;
      el.hidden = false;
    });
  }
  // الشروط والأسئلة من CONFIG (تُبنى مرة واحدة هنا — المصدر الوحيد)
  const termsGrid = document.querySelector('#termsGrid');
  if (termsGrid && CONFIG.terms) {
    termsGrid.innerHTML = CONFIG.terms.map((t) =>
      `<div class="term-item"><h3>${t.label}</h3><p>${t.value}</p></div>`).join('');
  }
  const faqList = document.querySelector('#faqList');
  if (faqList && CONFIG.faq) {
    faqList.innerHTML = CONFIG.faq.map((f) =>
      `<details class="faq-item"><summary>${f.q}</summary><p>${f.a}</p></details>`).join('');
  }
  const yearEl = document.querySelector('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}
applyConfig();

// ---------- Lenis + ScrollTrigger (تكامل قياسي) ----------
// v13 (قرار مالك): السكرول كان سريعًا جدًا — قياس قبل التعديل: 3360px في ~2.5s (ذروة ~1750px/s).
// الإبطاء: duration 1.15→2.4 ومضاعفا العجلة/اللمس 0.35 (المالك: لسه سريع، أبطأ كمان).
// (جرّبنا رفع scrub أيضًا فرفضه QA: المشاهد ظلت تتحرك بعد وقوف السكرول — أبقيناه أصليًا.)
let lenis = null;
if (!reduced) {
  // v16 (قرار مالك): إبطاء إضافي 60% على الجوال فقط — اللمس الطبيعي كان يتجاهل touchMultiplier،
  // فـsyncTouch يُفعَّل للشاشات اللمسية/الجوال بمضاعف 0.44 (قياس قبل: سحبة 420px =‏ 405px سكرول؛
  // كان 0.4 ثم زاده المالك 10% — انظر ملحق v17 في REVIEW)
  const mobileScroll = matchMedia('(pointer: coarse), (max-width: 1023px)').matches;
  // v29 (طلب مالك): سرعة لمس الجوال +10% فقط (0.484 ← 0.532) — الديسكتوب كما هو
  lenis = new Lenis({
    duration: 2.4,
    smoothWheel: true,
    wheelMultiplier: 0.35,
    touchMultiplier: mobileScroll ? 0.532 : 0.35,
    syncTouch: mobileScroll,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

const ctx = { gsap, ScrollTrigger, DrawSVGPlugin, MotionPathPlugin, reduced, mm, lenis };

// ---------- مشاهد التمرير ----------
// v29 (إصلاح التحميل الأولي — برومبت 1): التهيئة بسباق خطوط سقفه 350ms (لا انتظار
// حدث load الكامل ولا fonts.ready مفتوحًا)؛ وعند وجود هاش عميق تُهيَّأ كل المشاهد
// فورًا (لا خمول) حتى يحدث الهبوط على الهدف بعد كل الـpins دفعة واحدة.
const fontsRace = Promise.race([
  document.fonts?.ready ?? Promise.resolve(),
  new Promise((resolve) => setTimeout(resolve, 350)),
]);
let deferredReady = null;
let sketchReady = null;
// v29: الهيرو وحده بوابة الكشف (أول ما يراه المستخدم)؛ السكتش يتبعه فورًا لكن
// لا يحبس الكشف — وعند الهاش العميق ينتظره الكشفُ متى احتاج موضعُه مساحةَ تثبيته.
const sceneReady = fontsRace
  .then(() => import('./scenes/hero.js'))
  .then((heroMod) => {
    heroMod.initHero(ctx);
    ScrollTrigger.refresh(true);
    // v30 (إثبات فيديو 55): كل الـpins تُنشأ قبل فك قفل السكرول — إنشاء السكتش
    // أو المؤجلات بعد فتح السكرول يُدخل مساحات الـpin فوق موضع المستخدم فيقفز
    // ويتداخل المشهد. لكن بدءها الثقيل أثناء نافذة اللودر يحجب مؤقّت سقفه،
    // لذا تبدأ فور إخفاء اللودر بصريًا (CSS exit) — والقفل يبقى حتى اكتمالها.
    ensurePostLoaderInit();
  })
  .catch(() => {
    // فشل الحزمة: اكشف الهيرو بحالته الافتراضية المقروءة بدل إخفائه للأبد،
    // ولا تترك المؤجلات معلّقة خلف سلسلة مكسورة (v30)
    document.querySelector('#hero')?.classList.remove('is-pending');
    ensurePostLoaderInit();
  });

// يبدأ السكتش والمؤجلات فور اختفاء اللودر بصريًا (CSS exit أو إزالة DOM)
let postLoaderInit = null;
function ensurePostLoaderInit() {
  if (postLoaderInit) return postLoaderInit;
  postLoaderInit = new Promise((resolve) => {
    const poll = setInterval(() => {
      const l = document.querySelector('#loader');
      if (!l || getComputedStyle(l).visibility === 'hidden') {
        clearInterval(poll);
        sketchReady = import('./scenes/sketch.js')
          .then((sketchMod) => { sketchMod.initSketch(ctx); ScrollTrigger.refresh(true); })
          .catch(() => {});
        initDeferredScenes();
        resolve();
      }
    }, 100);
  });
  return postLoaderInit;
}

let deferredStarted = false;
function initDeferredScenes() {
  if (deferredStarted) return deferredReady;
  deferredStarted = true;
  deferredReady = Promise.all([
    import('./scenes/work.js'),
    import('./scenes/services-plane.js'),
    import('./scenes/contact.js'),
    import('./curved-ribbon.js'),
  ])
    .then(async ([work, servicesPlane, contact, ribbon]) => {
      // v30: فواصل إطار بين المجموعات حتى لا تحجب التهيئة مؤقّت سقف اللودر
      const yieldFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
      await work.initWork(ctx);
      await yieldFrame();
      servicesPlane.initServices(ctx);
      await yieldFrame();
      servicesPlane.initPlane(ctx);
      await yieldFrame();
      contact.initContact(ctx);
      await yieldFrame();
      ribbon.initCurvedRibbon(ctx);
      ScrollTrigger.refresh(true);
    })
    .catch(() => {
      /* فشل تحميل كسيسة: تبقى الأقسام مقروءة بحالتها الثابتة الافتراضية */
    });
  return deferredReady;
}
// v29: المشاهد المؤجلة لا تنطلق قبل الكشف (تهيئتها الثقيلة كانت تحجب مؤقّت سقف اللودر)
function kickDeferred() {
  if (revealFinished || window.__deepHash) initDeferredScenes();
  else setTimeout(kickDeferred, 250);
}
if (window.requestIdleCallback) window.requestIdleCallback(kickDeferred, { timeout: 1800 });
else window.setTimeout(kickDeferred, 700);

// معاينة فهرس الأعمال عند التمرير (v12) — وحدة مستقلة تمامًا في src/work-preview.js:
// تُحمّل كسيسة منفصلة للديسكتوب فقط (مؤشر دقيق + عرض ≥1024 + بلا حركة مخفّضة)،
// ولا تلمس أي مشهد تمرير. إزالتها = حذف هذه الأسطر وحذف ملف الوحدة وكتلتي HTML/CSS الموسومتين v12.
if (finePointer && !reduced && window.matchMedia('(min-width: 1024px)').matches) {
  import('./work-preview.js')
    .then((mod) => mod.initWorkPreview())
    .catch(() => { /* غياب المعاينة لا يكسر الصفحة: الفهرس يبقى روابط عادية */ });
}

// ---------- اللودر والكشف (استثناء زمني #1 — سقف صلب 1400ms من بدء الحزمة، v29) ----------
// الكشف مُنسَّق مرة واحدة (finishReveal): انتظار تهيئة المشاهد (ضمن ميزانية
// السقف)، ثم refresh(true)، ثم فك القفل، ثم الهبوط الوحيد: قمة الصفحة بلا هاش
// أو الهدف العميق بإزاحة الهيدر (اللوحات المثبتة بلا إزاحة). سكربت inline في
// الـHTML يفرض نفس الكشف عند 1000ms من التحليل حتى لو تأخر وصول هذه الحزمة.
let revealFinished = false;
let userTookScroll = false;
let userScrolledAfterReveal = false;
['wheel', 'touchmove', 'keydown'].forEach((ev) => window.addEventListener(ev, () => {
  if (revealFinished) userScrolledAfterReveal = true;
  else if (window.scrollY > 4) userTookScroll = true;
}, { passive: true, capture: true }));

function scrollToHashTarget(hash, instant = false) {
  const el = document.getElementById(hash.slice(1));
  if (!el) return false;
  const offset = el.closest('.work-panel') ? 0 : -84;
  if (lenis && !reduced) lenis.scrollTo(el, { offset, immediate: instant, duration: instant ? 0 : 1.2 });
  else if (instant) window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY + offset));
  else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  return true;
}

async function finishReveal() {
  if (revealFinished) return;
  revealFinished = true;
  const failsafeRevealed = window.__loaderRevealed === true;
  // v30: الانتظار يشمل كل المشاهد المثبتة بلا سقف — فك القفل قبل اكتمالها يعيد
  // إنتاج تداخل الأعمال فوق العملية (فيديو 55). كل وعود الإعداد تلتقط أخطاءها
  // فتستقر دائمًا؛ وشبكة الأمان الـinline فيها مهلة أخيرة (8s) ضد الحبس فقط.
  ensurePostLoaderInit();
  if (!deferredReady) initDeferredScenes();
  const scenesWait = Promise.all([sceneReady, postLoaderInit, sketchReady, deferredReady]).catch(() => {});
  await scenesWait;
  window.__scenesReady = true;
  ScrollTrigger.sort();
  ScrollTrigger.refresh(true);
  window.__loaderRevealed = true;
  document.documentElement.classList.remove('loader-lock');
  const mainEl = document.querySelector('main');
  if (mainEl) mainEl.inert = false;
  const headerEl = document.querySelector('#siteHeader');
  if (headerEl) headerEl.inert = false;
  lenis?.start();
  const hash = window.__deepHash || location.hash;
  if (hash && !(failsafeRevealed && userTookScroll)) {
    scrollToHashTarget(hash, true);
    try { history.replaceState(null, '', hash); } catch { /* تجاهل */ }
    // تصحيح إزاحة متأخرة (تبديل خطوط/قياسات): إعادة هبوط صامتة إن لم يلمس المستخدم السكرول
    requestAnimationFrame(() => setTimeout(() => {
      if (!userScrolledAfterReveal) scrollToHashTarget(hash, true);
    }, 300));
  } else if (!(failsafeRevealed && userTookScroll)) {
    if (lenis && !reduced) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }
}

function proceedReveal() {
  // v30: الكشف (فك القفل) بعد اكتمال كل الـpins — اللوحات البصرية لها سقفها الخاص
  void finishReveal();
}

function initLoader() {
  const loader = document.querySelector('#loader');
  let seen = false;
  try {
    seen = window.sessionStorage.getItem('portfolio-loader-seen') === '1';
  } catch {
    seen = false; // sessionStorage محجوب: شغّل اللودر طبيعيًا
  }
  if (reduced || seen) {
    loader?.remove();
    proceedReveal();
    return;
  }
  if (!loader) { // أزاله سقف الـ1400ms الـinline قبل وصول الحزمة
    proceedReveal();
    return;
  }

  lenis?.stop();
  // أثناء اللودر لا شيء خلفه قابل للتركيز (inert على main والهيدر)
  const mainEl = document.querySelector('main');
  const headerEl = document.querySelector('#siteHeader');
  if (mainEl) mainEl.inert = true;
  if (headerEl) headerEl.inert = true;
  // الشعار يترسم خطوة خطوة ثم يمتلئ شايًا أحمر — مضغوط ليكتمل الكشف في 1.12s
  const drawPaths = loader.querySelectorAll('.lg-draw');
  const fadeDots = loader.querySelectorAll('.lg-fade');
  const teaLevel = loader.querySelector('.lg-tea-level');
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    onComplete: () => loader.remove(),
  });
  drawPaths.forEach((p, i) => {
    tl.fromTo(p, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.16 }, i * 0.06);
  });
  tl.fromTo(fadeDots, { opacity: 0 }, { opacity: 1, duration: 0.1, stagger: 0.04 }, 0.25);
  if (teaLevel) {
    tl.fromTo(teaLevel,
      { attr: { y: 48, height: 0 } },
      { attr: { y: 32, height: 16 }, duration: 0.3, ease: 'power1.inOut' }, 0.2);
  }
  tl.to(loader, { yPercent: -100, duration: 0.28, ease: 'power4.inOut' }, 0.5);
  // مفتاح التخطي + بدء تسلسل الكشف عند بدء الانزلاق (لا عند القراءة)
  tl.call(() => {
    try { window.sessionStorage.setItem('portfolio-loader-seen', '1'); } catch { /* تجاهل */ }
    proceedReveal();
  }, null, 0.5);
}
initLoader();

// ---------- شريط التقدم + الهيدر ----------
gsap.to('#progressFill', {
  scaleX: 1,
  ease: 'none',
  scrollTrigger: { start: 0, end: 'max', scrub: 0.6 },
});

const header = document.querySelector('#siteHeader');
ScrollTrigger.create({
  start: 0,
  end: 'max',
  onUpdate: (self) => {
    const hide = self.direction === 1 && window.scrollY > 160;
    header?.classList.toggle('is-hidden', hide);
  },
});

// ---------- روابط المراسي مع Lenis ----------
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (!id || id === '#') { e.preventDefault(); return; }
    if (!document.getElementById(id.slice(1))) return;
    e.preventDefault();
    scrollToHashTarget(id);
    history.pushState(null, '', id);
  });
});

// v29: رجوع/تقدّم وبقاء في الذاكرة — هبوط فوري نظيف على الهدف أو القمة دائمًا
window.addEventListener('hashchange', () => {
  if (location.hash) scrollToHashTarget(location.hash, true);
});
window.addEventListener('popstate', () => {
  if (location.hash) scrollToHashTarget(location.hash, true);
  else if (lenis && !reduced) lenis.scrollTo(0, { immediate: true });
  else window.scrollTo(0, 0);
});
window.addEventListener('pageshow', (e) => {
  ScrollTrigger.refresh(true);
  if (e.persisted && revealFinished && !location.hash) {
    if (lenis && !reduced) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }
});

// ---------- المؤشر المخصص (ديسكتوب فقط) ----------
if (finePointer && !reduced) {
  document.body.classList.add('has-cursor');
  const cursor = document.querySelector('#cursor');
  // ظاهر من أول لحظة في منتصف الشاشة (لا ينتظر أول حركة) — تتبع شبه فوري (0.12s)
  gsap.set(cursor, { x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const xTo = gsap.quickTo(cursor, 'x', { duration: 0.12, ease: 'power3' });
  const yTo = gsap.quickTo(cursor, 'y', { duration: 0.12, ease: 'power3' });
  // هالة متأخرة تتبع الكرة ببطء — تُبرز الحركة في العين والتسجيلات
  const haloEl = document.querySelector('#cursorHalo');
  if (haloEl) gsap.set(haloEl, { x: window.innerWidth / 2, y: window.innerHeight / 2 });
  // الحلقة المفرّغة هي المؤشر الآن: تتبع دقيق سريع (0.12s) كالكرة سابقًا
  const haloXTo = haloEl ? gsap.quickTo(haloEl, 'x', { duration: 0.12, ease: 'power3' }) : null;
  const haloYTo = haloEl ? gsap.quickTo(haloEl, 'y', { duration: 0.12, ease: 'power3' }) : null;
  window.addEventListener('mousemove', (e) => {
    // تثبيت المؤشر داخل الشاشة دائمًا: الحلقة كاملة الظهور حتى عند الحواف
    const cx = Math.min(Math.max(e.clientX, 26), window.innerWidth - 26);
    const cy = Math.min(Math.max(e.clientY, 26), window.innerHeight - 26);
    xTo(cx);
    yTo(cy);
    haloXTo?.(Math.min(Math.max(e.clientX, 16), window.innerWidth - 16));
    haloYTo?.(Math.min(Math.max(e.clientY, 16), window.innerHeight - 16));
  }, { passive: true });
  document.addEventListener('mouseover', (e) => {
    const field = e.target.closest('input, textarea, select');
    const targets = haloEl ? [cursor, haloEl] : [cursor];
    targets.forEach((t) => t.classList.toggle('is-field', Boolean(field)));
    if (field) {
      targets.forEach((t) => t.classList.remove('is-link', 'is-open'));
    } else if (e.target.closest('[data-cursor-open]')) {
      targets.forEach((t) => { t.classList.add('is-open'); t.classList.remove('is-link'); });
    } else if (e.target.closest('a, button, label')) {
      targets.forEach((t) => { t.classList.add('is-link'); t.classList.remove('is-open'); });
    } else {
      targets.forEach((t) => t.classList.remove('is-link', 'is-open'));
    }
  });
}

// ---------- التأثير المغناطيسي على الأزرار الرئيسية ----------
if (finePointer && !reduced) {
  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      gsap.to(el, {
        x: (e.clientX - (r.left + r.width / 2)) * 0.28,
        y: (e.clientY - (r.top + r.height / 2)) * 0.28,
        duration: 0.4,
        ease: 'power3.out',
      });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'power3.out' });
    });
  });
}

// ---------- تموّج اللمس + اهتزاز عند الأزرار الرئيسية ----------
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('[data-ripple]');
  if (!el || reduced) return;
  const r = el.getBoundingClientRect();
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  ripple.style.left = `${e.clientX - r.left}px`;
  ripple.style.top = `${e.clientY - r.top}px`;
  el.appendChild(ripple);
  window.setTimeout(() => ripple.remove(), 650);
  if (el.closest('.btn, .to-top, .work-link') && 'vibrate' in navigator) {
    navigator.vibrate(10);
  }
});

// الأدوات: شرائط CSS متحركة لا نهائية (v19) — لا JS مطلوب.

// ---------- نموذج التواصل → واتساب + طيران الطائرة (استثناء زمني #2) ----------
(function initForm() {
  const form = document.querySelector('#contactForm');
  if (!form) return;
  const fold = document.querySelector('#formFold');
  const plane = document.querySelector('#formPlane');
  const success = document.querySelector('#formSuccess');
  const error = document.querySelector('#formError');

  // v29 (برومبت 2): تحقق لمسي لكل حقل — لا تلوين invalid قبل اللمس/الإرسال،
  // أخطاء عربية مرتبطة بـaria-describedby، وتركيز على أول خطأ، ومنع مزدوج.
  const fields = {
    name: document.querySelector('#cf-name'),
    phone: document.querySelector('#cf-phone'),
    type: document.querySelector('#cf-type'),
    details: document.querySelector('#cf-details'),
  };
  const submitBtn = document.querySelector('#cf-submit');
  let composing = false;
  const RULES = {
    name: (v) => (v.trim().length >= 2 ? '' : 'من فضلك اكتب اسمك.'),
    phone: (v) => (/^\+?[0-9\s-]{7,}$/.test(v.trim()) ? '' : 'اكتب رقمًا صحيحًا للتواصل (أرقام فقط، ٧ خانات على الأقل).'),
    type: (v) => (v ? '' : 'اختر نوع المشروع.'),
    details: (v) => (v.trim().length >= 10 ? '' : 'اكتب سطرين على الأقل عن مشروعك وهدفه.'),
  };
  function validateField(key, { show = true } = {}) {
    const el = fields[key];
    const errEl = document.querySelector(`#err-${key}`);
    const message = RULES[key](el.value);
    if (show) {
      if (message) {
        el.setAttribute('aria-invalid', 'true');
        if (errEl) { errEl.textContent = message; errEl.hidden = false; }
      } else {
        el.removeAttribute('aria-invalid');
        if (errEl) errEl.hidden = true;
      }
    }
    return message;
  }
  for (const [key, el] of Object.entries(fields)) {
    el.addEventListener('blur', () => validateField(key));
    el.addEventListener('input', () => {
      if (el.getAttribute('aria-invalid') === 'true') validateField(key);
      if (composing) { composing = false; if (submitBtn) submitBtn.disabled = false; }
    });
    el.addEventListener('change', () => {
      if (el.getAttribute('aria-invalid') === 'true') validateField(key);
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (composing) return;
    let firstInvalid = null;
    for (const key of Object.keys(fields)) {
      const message = validateField(key);
      if (message && !firstInvalid) firstInvalid = fields[key];
    }
    if (firstInvalid) {
      error.hidden = false;
      firstInvalid.focus();
      return;
    }
    error.hidden = true;
    composing = true;
    if (submitBtn) submitBtn.disabled = true;

    const msg = `مرحبًا عبد الحميد، أنا ${fields.name.value.trim()}.\nرقم التواصل: ${fields.phone.value.trim()}\nنوع المشروع: ${fields.type.value.trim()}\nتفاصيل المشروع وهدفه: ${fields.details.value.trim()}\nالجدول الزمني المفضل: (أُذكر في رسالتي التالية)\nهل يوجد موقع حالي؟ (أُذكر في رسالتي التالية)`;
    // صادق بلا خادم: واتساب حقيقي إن هُيّئ، وإلا رسالة إيميل مُركَّبة تُفتح في تطبيق البريد
    if (!waIsPlaceholder) {
      window.open(waLink(msg), '_blank', 'noopener');
      success.textContent = 'فتحنا لك محادثة واتساب بالرسالة جاهزة — أتمم الإرسال منها وهردّ عليك قريبًا.';
    } else if (CONFIG.email) {
      const href = `mailto:${CONFIG.email}?subject=${encodeURIComponent('طلب مشروع موقع — ' + fields.type.value.trim())}&body=${encodeURIComponent(msg)}`;
      window.location.href = href;
      success.textContent = 'جهّزنا رسالتك في تطبيق البريد — أتمم إرسالها من هناك وهردّ عليك قريبًا.';
    }

    if (reduced) {
      success.hidden = false;
      return;
    }

    const tl = gsap.timeline();
    tl.to(fold, {
      scaleY: 0.08,
      opacity: 0,
      transformOrigin: '50% 100%',
      duration: 0.5,
      ease: 'power2.in',
    })
      .fromTo(plane,
        { opacity: 0, x: 0, y: 0, scale: 0.4, rotation: 0 },
        { opacity: 1, scale: 1, duration: 0.2, ease: 'power2.out' },
        '-=0.1',
      )
      .to(plane, {
        motionPath: {
          path: [
            { x: 0, y: 0 },
            { x: -90, y: -70 },
            { x: () => -window.innerWidth * 0.42, y: () => -window.innerHeight * 0.42 },
          ],
          autoRotate: false,
        },
        rotation: -24,
        opacity: 0,
        duration: 1.1,
        ease: 'power2.in',
      })
      .add(() => {
        success.hidden = false;
      });
  });
})();

// ---------- ارجع للأعلى: إعادة لفّ القصة كلها ----------
document.querySelector('#toTop')?.addEventListener('click', () => {
  if (lenis) lenis.scrollTo(0, { duration: 1.4 });
  else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
});

// ---------- ساعة حية + لون كرة المؤشر وعدّاد الفصول حسب القسم الظاهر ----------
(function initLiveDetails() {
  const clockEl = document.querySelector('#liveClock');
  if (clockEl) {
    const tick = () => {
      try {
        clockEl.textContent = new Intl.DateTimeFormat('ar-EG', {
          hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Cairo',
        }).format(new Date());
      } catch { /* بيئة بلا مناطق زمنية: يبقى النص الاحتياطي */ }
    };
    tick();
    window.setInterval(tick, 20000);
  }
  const numEl = document.querySelector('#chapterNum');
  const nameEl = document.querySelector('#chapterName');
  const accentSections = [...document.querySelectorAll('[data-accent]')];
  let ticking = false;
  function updateFromScroll() {
    ticking = false;
    const line = window.innerHeight * 0.55;
    let current = accentSections[0];
    for (const el of accentSections) {
      const r = el.getBoundingClientRect();
      if (r.top <= line && r.bottom >= line) { current = el; break; }
      if (r.top > line) break;
      current = el;
    }
    if (!current) return;
    if (numEl) numEl.textContent = current.dataset.chapter;
    if (nameEl) nameEl.textContent = current.dataset.chapterName;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; window.requestAnimationFrame(updateFromScroll); }
  }, { passive: true });
  updateFromScroll();
})();

// ---------- تحديث القياسات بعد الخطوط والصور ----------
// v26 شبكة أمان شاملة: أي تغيّر مقاس فعلي (تكبير النافذة، شريط متصفح، تدوير، عودة للتويب)
// يعيد حساب الـpins بعد مهلة قصيرة — بنفس منطق أيقونة الديفايس التي كانت «تصلح» كل شيء يدويًا.
// حارس المقاس يمنع حلقة لا نهائية (الـrefresh نفسه يغيّر ارتفاع الجسم بإضافة مساحات الـpin).
let refreshTimer = 0;
let lastMeasuredSize = '';
function scheduleRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    const size = `${document.body.scrollWidth}x${document.body.scrollHeight}`;
    if (size !== lastMeasuredSize) {
      lastMeasuredSize = size;
      ScrollTrigger.refresh(true);
    }
  }, 180);
}
document.fonts?.ready.then(() => {
  ScrollTrigger.refresh(true);
  // تبديل الخطوط الفعلي قد يزيح هدف الهاش بضع عشرات البكسلات — إعادة هبوط صامتة
  if (revealFinished && window.__deepHash && !userScrolledAfterReveal) {
    scrollToHashTarget(window.__deepHash, true);
  }
});
window.addEventListener('load', () => {
  ScrollTrigger.refresh(true);
  setTimeout(() => ScrollTrigger.refresh(true), 1200);
  setTimeout(() => ScrollTrigger.refresh(true), 3500);
});
new ResizeObserver(scheduleRefresh).observe(document.body);
window.visualViewport?.addEventListener('resize', scheduleRefresh);
window.addEventListener('orientationchange', scheduleRefresh);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) scheduleRefresh();
});
