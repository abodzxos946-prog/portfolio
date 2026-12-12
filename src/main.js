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

function inertLink(a) {
  // يُبقى href="#" (قابل للزحف) لكنه معطّل عن التبويب والنقر — المعالج العام يمنع القفز
  a.setAttribute('href', '#');
  a.setAttribute('aria-disabled', 'true');
  a.tabIndex = -1;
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
    if (CONFIG.email) a.setAttribute('href', `mailto:${CONFIG.email}`);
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
    const linkEl = panel.querySelector('[data-project-link]');
    if (nameEl) nameEl.textContent = p.name;
    if (typeEl) typeEl.textContent = p.type;
    if (didEl) didEl.textContent = p.did;
    if (linkEl && p.link && p.link !== '#') linkEl.setAttribute('href', p.link);
    else if (linkEl) inertLink(linkEl);
  });
  // فهرس الأعمال (v12): نفس مصدر المشاريع — صفوف الفهرس تُملأ من CONFIG.projects بالترتيب
  document.querySelectorAll('[data-index-row]').forEach((row, i) => {
    const p = CONFIG.projects[i];
    if (!p) return;
    const nameEl = row.querySelector('[data-index="name"]');
    const typeEl = row.querySelector('[data-index="type"]');
    if (nameEl) nameEl.textContent = p.name;
    if (typeEl) typeEl.textContent = p.type;
  });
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
  lenis = new Lenis({
    duration: 2.4,
    smoothWheel: true,
    wheelMultiplier: 0.35,
    touchMultiplier: mobileScroll ? 0.44 : 0.35,
    syncTouch: mobileScroll,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

const ctx = { gsap, ScrollTrigger, DrawSVGPlugin, MotionPathPlugin, reduced, mm, lenis };

// ---------- مشاهد التمرير ----------
// الهيرو والسكتش فورًا (حزم منفصلة تُحمّل بالتوازي مع اللودر)؛ الباقي في الخمول.
Promise.all([import('./scenes/hero.js'), import('./scenes/sketch.js')])
  .then(([heroMod, sketchMod]) => {
    heroMod.initHero(ctx);
    sketchMod.initSketch(ctx);
    ScrollTrigger.refresh();
  })
  .catch(() => {
    // فشل الحزمة: اكشف الهيرو بحالته الافتراضية المقروءة بدل إخفائه للأبد
    document.querySelector('#hero')?.classList.remove('is-pending');
  });

let deferredStarted = false;
function initDeferredScenes() {
  if (deferredStarted) return;
  deferredStarted = true;
  Promise.all([
    import('./scenes/work.js'),
    import('./scenes/services-plane.js'),
    import('./scenes/contact.js'),
  ])
    .then(([work, servicesPlane, contact]) => {
      work.initWork(ctx);
      servicesPlane.initServices(ctx);
      servicesPlane.initPlane(ctx);
      contact.initContact(ctx);
      ScrollTrigger.refresh();
    })
    .catch(() => {
      /* فشل تحميل كسيسة: تبقى الأقسام مقروءة بحالتها الثابتة الافتراضية */
    });
}
if (window.requestIdleCallback) window.requestIdleCallback(initDeferredScenes, { timeout: 1800 });
else window.setTimeout(initDeferredScenes, 700);

// معاينة فهرس الأعمال عند التمرير (v12) — وحدة مستقلة تمامًا في src/work-preview.js:
// تُحمّل كسيسة منفصلة للديسكتوب فقط (مؤشر دقيق + عرض ≥1024 + بلا حركة مخفّضة)،
// ولا تلمس أي مشهد تمرير. إزالتها = حذف هذه الأسطر وحذف ملف الوحدة وكتلتي HTML/CSS الموسومتين v12.
if (finePointer && !reduced && window.matchMedia('(min-width: 1024px)').matches) {
  import('./work-preview.js')
    .then((mod) => mod.initWorkPreview())
    .catch(() => { /* غياب المعاينة لا يكسر الصفحة: الفهرس يبقى روابط عادية */ });
}

// ---------- اللودر (استثناء زمني #1: ≤1.5s) ----------
function initLoader() {
  const loader = document.querySelector('#loader');
  if (!loader) return;
  let seen = false;
  try {
    seen = window.sessionStorage.getItem('portfolio-loader-seen') === '1';
  } catch {
    seen = false; // sessionStorage محجوب: شغّل اللودر طبيعيًا
  }
  if (reduced || seen) {
    loader.remove();
    ScrollTrigger.refresh();
    return;
  }

  lenis?.stop();
  // أثناء اللودر لا شيء خلفه قابل للتركيز (inert على main والهيدر)
  const mainEl = document.querySelector('main');
  const headerEl = document.querySelector('#siteHeader');
  if (mainEl) mainEl.inert = true;
  if (headerEl) headerEl.inert = true;
  // الشعار يترسم خطوة خطوة ثم يمتلئ شايًا أحمر (بديل الخربشة الاسمية — طلب مالك)
  const drawPaths = loader.querySelectorAll('.lg-draw');
  const fadeDots = loader.querySelectorAll('.lg-fade');
  const teaLevel = loader.querySelector('.lg-tea-level');
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    onComplete: () => {
      loader.remove();
      if (mainEl) mainEl.inert = false;
      if (headerEl) headerEl.inert = false;
      lenis?.start();
      ScrollTrigger.refresh();
    },
  });
  drawPaths.forEach((p, i) => {
    tl.fromTo(p, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.22 }, i * 0.09);
  });
  tl.fromTo(fadeDots, { opacity: 0 }, { opacity: 1, duration: 0.15, stagger: 0.06 }, 0.5);
  if (teaLevel) {
    tl.fromTo(teaLevel,
      { attr: { y: 48, height: 0 } },
      { attr: { y: 32, height: 16 }, duration: 0.45, ease: 'power1.inOut' }, 0.35);
  }
  tl.to(loader, { yPercent: -100, duration: 0.42, ease: 'power4.inOut' }, 0.95);
  // مفتاح التخطي يُكتب عند بدء الانزلاق (لا عند القراءة) حتى لا يُحذف عرضٌ لم يكتمل
  tl.call(() => {
    try { window.sessionStorage.setItem('portfolio-loader-seen', '1'); } catch { /* تجاهل */ }
  }, null, 0.95);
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
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: -64, duration: 1.4 });
    else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    history.pushState(null, '', id);
  });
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

// ---------- مدار الأدوات (v18): حلقة دائرية مغلقة تدور بلا نهاية حول المركز ----------
// (استبدل الماركي الخطي v15 بناءً على ملاحظة مالك: المكان كان يبدو فارغًا.
//  الكلمات تبقى مستقيمة أفقية وهي تدور، والحلقة تعمل فقط أثناء ظهور السيكشن.)
(function initToolsOrbit() {
  const orbit = document.querySelector('#toolsOrbit');
  if (!orbit) return;
  const TOOLS = ['HTML', 'CSS', 'JavaScript', 'Figma', 'GSAP', 'Supabase', 'GitHub', 'SEO'];
  const words = TOOLS.map((tool, i) => {
    const el = document.createElement('span');
    el.className = `tools-orbit-word${i % 2 ? ' is-filled' : ''}`;
    el.dir = 'ltr';
    el.textContent = tool;
    orbit.appendChild(el);
    return el;
  });
  const dots = TOOLS.map(() => {
    const el = document.createElement('span');
    el.className = 'tools-orbit-dot';
    el.setAttribute('aria-hidden', 'true');
    orbit.appendChild(el);
    return el;
  });

  const SPEED_DEG_PER_SEC = 7.5; // دورة كاملة ≈ 48 ثانية
  let angle = 0;
  let inView = false;

  function layout() {
    const rect = orbit.getBoundingClientRect();
    const radius = Math.min(rect.width, rect.height) * 0.40;
    const step = (Math.PI * 2) / TOOLS.length;
    // العنصر مثبت أصلًا عند 50%/50% (مركز المدار) — الإزاحة المطلقة هنا من المركز فقط
    words.forEach((el, i) => {
      const a = angle * (Math.PI / 180) + i * step;
      el.style.transform =
        `translate(${Math.cos(a) * radius}px, ${Math.sin(a) * radius}px) translate(-50%, -50%)`;
    });
    dots.forEach((el, i) => {
      const a = angle * (Math.PI / 180) + (i + 0.5) * step;
      el.style.transform =
        `translate(${Math.cos(a) * radius}px, ${Math.sin(a) * radius}px)`;
    });
  }

  layout(); // وضع ثابت أولي (ويبقى هو نفسه عند reduced-motion)
  window.addEventListener('resize', layout);

  if (reduced) return;
  new IntersectionObserver((entries) => { inView = entries[0].isIntersecting; }, { threshold: 0.05 })
    .observe(orbit);

  let lastT = performance.now();
  (function frame(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (inView) {
      angle = (angle + dt * SPEED_DEG_PER_SEC) % 360;
      layout();
    }
    requestAnimationFrame(frame);
  })(lastT);
})();

// ---------- نموذج التواصل → واتساب + طيران الطائرة (استثناء زمني #2) ----------
(function initForm() {
  const form = document.querySelector('#contactForm');
  if (!form) return;
  const fold = document.querySelector('#formFold');
  const plane = document.querySelector('#formPlane');
  const success = document.querySelector('#formSuccess');
  const error = document.querySelector('#formError');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = {
      name: document.querySelector('#cf-name'),
      phone: document.querySelector('#cf-phone'),
      type: document.querySelector('#cf-type'),
      details: document.querySelector('#cf-details'),
    };
    let firstInvalid = null;
    for (const el of Object.values(fields)) {
      const invalid = !el.value.trim();
      el.setAttribute('aria-invalid', String(invalid));
      if (invalid && !firstInvalid) firstInvalid = el;
    }
    if (firstInvalid) {
      error.hidden = false;
      firstInvalid.focus();
      return;
    }
    error.hidden = true;

    const msg = `مرحبًا، أنا ${fields.name.value.trim()}.\nرقم واتساب: ${fields.phone.value.trim()}\nنوع المشروع: ${fields.type.value.trim()}\nتفاصيل المشروع: ${fields.details.value.trim()}`;
    // مع الرقم النائب لا نفتح محادثة حقيقية — الطيران والنجاح يعملان، الفتح بعد الاستبدال
    if (!waIsPlaceholder) window.open(waLink(msg), '_blank', 'noopener');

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
document.fonts?.ready.then(() => ScrollTrigger.refresh());
window.addEventListener('load', () => ScrollTrigger.refresh());
