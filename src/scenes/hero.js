// Sec2 — الهيرو: مكتب من الأعلى (pinned ≈200%vh، scrubbed بالكامل)
// v2 واقعية الصبّ: البراد يسافر فعليًا إلى الكوباية (MotionPath) ثم يميل،
// تيار مدبّب متموّج بخط تدفق، حلقات ارتطام على السطح، بخار متحرك بـ dashoffset،
// والقلم يتدحرج بعيدًا عن الغلاف أثناء فتح الدفتر (تفاعل ثانوي واقعي).
// 0–16% سفر البراد · 15–26% ميل · 24–42% صبّ وامتلاء · 43–56% عودة وبخار ·
// 59–100% خروج العنوان + زووم + فتح الدفتر (القلم يبتعد) + طائرة
// v27: الهيرو داكن كهيرو SYILVA — ضوء نافذة + إطار طاولة + دخول عنوان مقنّع
// (الدخول الزمني الوحيد هنا كاللودر؛ بقية القصة سكرول scrubbed كما هي).

import { initWindowLight } from '../window-light.js';

const RIBBON_A = 'M426,146 C440,162 448,178 453,191 C458,202 464,208 470,211 C477,213 482,211 480,205 C472,188 462,168 447,156 C438,149 430,147 426,146 Z';
const RIBBON_B = 'M426,146 C444,161 452,177 457,190 C462,201 467,207 472,210 C479,212 483,210 481,204 C474,187 465,167 448,154 C439,147 430,146 426,146 Z';
const RIBBON_C = 'M426,146 C437,163 445,179 450,192 C455,203 462,209 468,212 C475,214 481,212 479,206 C470,189 459,169 445,158 C437,151 429,148 426,146 Z';

export function initHero(ctx) {
  const { gsap, ScrollTrigger, reduced } = ctx;
  const scope = document.querySelector('#hero');
  if (!scope) return;

  const travel = scope.querySelector('.teapot-travel');
  const shadow = scope.querySelector('.teapot-shadow');
  const tilt = scope.querySelector('.part-tilt');
  const lid = scope.querySelector('.part-lid');
  const ribbon = scope.querySelector('.tea-ribbon');
  const flow = scope.querySelector('.tea-flow');
  const rings = scope.querySelectorAll('.pour-ring');
  const splash = scope.querySelector('.tea-splash');
  const liquid = scope.querySelector('.glass-liquid-rect');
  const surface = scope.querySelector('.glass-surface');
  const stopA = scope.querySelector('.tea-stop-a');
  const stopB = scope.querySelector('.tea-stop-b');
  const steamPaths = scope.querySelectorAll('.steam-path');
  const steamUnder = scope.querySelectorAll('.steam-under');
  const copy = scope.querySelector('#heroCopy');
  const zoom = scope.querySelector('#heroZoom');
  const strap = scope.querySelector('.nb-strap');
  const closed = scope.querySelector('.nb-closed');
  const open = scope.querySelector('.nb-open');
  const plane = scope.querySelector('#heroPlane');
  const pencil = scope.querySelector('.hero-pencil');
  const hint = scope.querySelector('#scrollHint');
  const underline = scope.querySelector('.hero-underline');

  // v27: شعاع النافذة يُهيَّأ هنا (حزمة الهيرو الكسولة) ويُفتتح مع الدخول
  // v29: إنشاء سياق WebGL مؤجَّل للخمول — تجميع الشادر قد يحجب الخيط الرئيسي
  // على أجهزة ضعيفة فيؤخر إخفاء اللودر عن سقفه؛ الكشف أولًا والشعاع يلحق بهدوء.
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lightCanvas = scope.querySelector('.hero-light-canvas');
  let lightImpl = null;
  let litRequested = false;
  const light = {
    setLit(v) {
      litRequested = v;
      if (lightImpl) lightImpl.setLit(v);
    },
  };
  const startLight = () => {
    lightImpl = initWindowLight(lightCanvas, { reduced, finePointer });
    if (litRequested) lightImpl.setLit(true);
  };
  // لا تجميع أبدًا تحت اللودر: إن كان ظاهرًا عند الخمول يُعاد الجدولة حتى يختفي
  const tryStart = () => {
    if (document.querySelector('#loader')) { setTimeout(tryStart, 400); return; }
    startLight();
  };
  if (window.requestIdleCallback) window.requestIdleCallback(tryStart, { timeout: 2000 });
  else setTimeout(tryStart, 2000);
  const maskInners = scope.querySelectorAll('.mask-line-inner');
  const copyEntrance = scope.querySelectorAll('.hero-copy .eyebrow, .hero-sub, .hero-actions, .hero-trust');
  const benchFrame = scope.querySelector('.bench-frame');

  const LIQ_FULL_Y = 230; // امتلاء 80% من مقصّ الزجاج (≈206–329)
  const LIQ_BASE_Y = 328;

  // v15: كشف الهيرو الآن — الحالات الابتدائية تُضبط في نفس المهمة قبل أي رسم تالٍ
  // (رفع is-pending يمنع فلاش «الكوباية مصبوبة» على الاتصالات البطيئة قبل وصول هذه الحزمة)
  scope.classList.remove('is-pending');

  if (reduced) {
    // الحالة النهائية الثابتة: شاي مملوء + بخار ساكن + دفتر مفتوح + عنوان ظاهر
    gsap.set(tilt, { rotation: 0, transformOrigin: '97% 4%' });
    gsap.set([ribbon, flow, ...rings], { opacity: 0 });
    gsap.set(liquid, { attr: { y: LIQ_FULL_Y, height: LIQ_BASE_Y - LIQ_FULL_Y } });
    gsap.set(surface, { attr: { cy: LIQ_FULL_Y, rx: 46 }, opacity: 1 });
    gsap.set(steamPaths, { opacity: 0.7, strokeDasharray: 'none', strokeDashoffset: 0, y: 0 });
    gsap.set(steamUnder, { opacity: 0.22, strokeDasharray: 'none', strokeDashoffset: 0, y: 0 });
    gsap.set(copy, { x: 0, opacity: 1 });
    gsap.set(underline, { scaleX: 1 });
    gsap.set(zoom, { scale: 1 });
    gsap.set(strap, { opacity: 0 });
    gsap.set(closed, { opacity: 0 });
    gsap.set(open, { opacity: 1, scaleX: 1, transformOrigin: '100% 50%' });
    gsap.set(plane, { opacity: 0 });
    gsap.set(pencil, { x: 0, y: 0, rotation: 16 });
    gsap.set(maskInners, { yPercent: 0 });
    light.setLit(true);
    return;
  }

  // تجهيز الحالات الابتدائية
  gsap.set(tilt, { transformOrigin: '97% 4%', rotation: 0 });
  gsap.set(lid, { transformOrigin: '15% 90%', rotation: 0 });
  gsap.set(ribbon, { opacity: 0, scaleX: 0.25, transformOrigin: '7% 6%' });
  gsap.set(flow, { opacity: 0, strokeDashoffset: 0 });
  gsap.set(rings, { opacity: 0 });
  gsap.set(splash, { opacity: 0, scale: 0.2, transformOrigin: '50% 50%' });
  gsap.set(steamPaths, { strokeDasharray: '42 58', strokeDashoffset: 0, opacity: 0 });
  gsap.set(steamUnder, { strokeDasharray: '42 58', strokeDashoffset: 0, opacity: 0 });
  gsap.set(open, { opacity: 0, scaleX: 0.08, transformOrigin: '100% 50%' });
  gsap.set(closed, { scaleX: 1, transformOrigin: '100% 50%' });
  gsap.set(plane, { opacity: 0 });
  gsap.set(pencil, { rotation: 16 });

  // دخول العنوان المقنّع كهيرو SYILVA (زمني وحيد عند التهيئة — لا يلمس خط السكرول)
  gsap.set(maskInners, { yPercent: 115 });
  light.setLit(true);
  gsap.to(maskInners, { yPercent: 0, duration: 0.85, stagger: 0.12, ease: 'power3.out', delay: 0.1 });
  gsap.from(copyEntrance, { y: 18, opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out', delay: 0.25 });
  if (benchFrame) gsap.from(benchFrame, { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out', delay: 0.4 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: scope,
      start: 'top top',
      // v29: مسافة أقصر على الجوال (بلا سكرول أعمى) + أولوية Refresh قصوى (أعلى الصفحة)
      end: () => (window.innerWidth < 768 ? '+=160%' : '+=200%'),
      scrub: 0.5,
      pin: true,
      pinSpacing: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      refreshPriority: 100,
      onToggle: (self) => scope.classList.toggle('is-animating', self.isActive),
      // بعد خروج العنوان يصبح غير قابل للتركيز بلوحة المفاتيح
      onUpdate: (self) => { copy.inert = self.progress > 0.72; },
    },
  });

  // تلميح التمرير يختفي مبكرًا
  tl.to(hint, { opacity: 0, duration: 0.8 }, 0);

  // 0–16%: البراد يسافر من مكانه إلى فوق الكوباية (قوس خفيف + رفع وهمي للظل)
  tl.to(travel, {
    motionPath: {
      path: '#heroPourPath',
      align: '#heroPourPath',
      alignOrigin: [0.52, 0.48],
      autoRotate: false,
      start: 0,
      end: 1,
    },
    duration: 1.6,
  }, 0);
  tl.to(shadow, { scale: 0.82, transformOrigin: '50% 50%', duration: 1.3 }, 0.3);

  // غبار الهواء ينساب مع الزووم (عمق مكاني) + الأغصان تنجرف قليلًا + حلقة القهوة مع اكتمال الصبّ
  tl.to(scope.querySelectorAll('.motes span'), { y: -110, x: 24, duration: 10, ease: 'none', stagger: 0.3 }, 0);
  tl.to(scope.querySelectorAll('.hero-leaf'), { y: -16, x: 10, duration: 10, ease: 'none', stagger: 1.5 }, 0);
  tl.to(scope.querySelector('.coffee-ring'), { opacity: 0.18, duration: 0.8 }, 3.4);

  // 15–26%: الميل نحو الكوباية (الدوران حول شفة الفوهة محليًا، بإيقاع دخول مميز)
  tl.to(tilt, { rotation: 16, duration: 1.1, ease: 'power1.inOut' }, 1.5);
  tl.to(lid, { rotation: -10, duration: 1.0 }, 1.9);

  // 24–42%: الصبّ — شريط مدبّب ينمو من الفوهة + تدفق منقّط + تموّج + امتلاء
  tl.fromTo(ribbon, { scaleX: 0.25, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.5 }, 2.3);
  tl.to(flow, { opacity: 1, duration: 0.3 }, 2.4);
  tl.to(flow, { strokeDashoffset: -132, duration: 1.7 }, 2.5);
  tl.to(ribbon, { attr: { d: RIBBON_B }, duration: 0.55, ease: 'sine.inOut' }, 2.6);
  tl.to(ribbon, { attr: { d: RIBBON_C }, duration: 0.55, ease: 'sine.inOut' }, 3.15);
  tl.to(ribbon, { attr: { d: RIBBON_A }, duration: 0.5, ease: 'sine.inOut' }, 3.7);
  tl.fromTo(
    liquid,
    { attr: { y: LIQ_BASE_Y, height: 0 } },
    { attr: { y: LIQ_FULL_Y, height: LIQ_BASE_Y - LIQ_FULL_Y }, duration: 1.7 }, 2.5,
  );
  tl.fromTo(
    surface,
    { attr: { cy: LIQ_BASE_Y, rx: 30 }, opacity: 0 },
    { attr: { cy: LIQ_FULL_Y, rx: 46 }, opacity: 1, duration: 1.5 }, 2.7,
  );
  // تموّج سطح السائل أثناء الصبّ (يخمد مع الامتلاء)
  tl.to(surface, {
    keyframes: [
      { scaleX: 1.05, scaleY: 0.94, duration: 0.4 },
      { scaleX: 1, scaleY: 1, duration: 0.4 },
      { scaleX: 1.03, scaleY: 0.97, duration: 0.4 },
      { scaleX: 1, scaleY: 1, duration: 0.4 },
    ],
    transformOrigin: '50% 50%',
  }, 2.8);
  // حلقات ارتطام التيار عند السطح مع تاج الارتطام
  rings.forEach((ring, i) => {
    const at = 2.8 + i * 0.65;
    tl.fromTo(ring,
      { attr: { rx: 6, ry: 2 }, opacity: 0.85 },
      { attr: { rx: 38, ry: 8 }, opacity: 0, duration: 0.7 }, at);
    tl.fromTo(splash,
      { opacity: 0.9, scale: 0.5 },
      { opacity: 0, scale: 1.7, duration: 0.45 }, at);
  });
  // تعميق لون الشاي + تسطير العنوان مع اكتمال الصبّ
  tl.to(stopA, { attr: { 'stop-color': '#B33A22' }, duration: 1.3 }, 2.9);
  tl.to(stopB, { attr: { 'stop-color': '#641708' }, duration: 1.3 }, 2.9);
  tl.fromTo(underline, { scaleX: 0 }, { scaleX: 1, duration: 0.9 }, 3.5);

  // 43–56%: انتهاء الصبّ — استقامة، تراجع التيار من الفوهة، عودة البراد، بخار متحرك
  tl.to(tilt, { rotation: 0, duration: 0.8 }, 4.3);
  tl.to(lid, { rotation: 0, duration: 0.7 }, 4.4);
  tl.fromTo(ribbon, { scaleX: 1 }, { scaleX: 0.35, opacity: 0, duration: 0.6 }, 4.35);
  tl.to(flow, { opacity: 0, duration: 0.5 }, 4.4);
  tl.to(travel, {
    motionPath: {
      path: '#heroPourPath',
      align: '#heroPourPath',
      alignOrigin: [0.52, 0.48],
      autoRotate: false,
      start: 1,
      end: 0,
    },
    duration: 1.0,
  }, 4.8);
  tl.to(shadow, { scale: 1, duration: 0.8 }, 4.9);
  steamPaths.forEach((p, i) => {
    const at = 4.9 + i * 0.25;
    tl.to(p, { strokeDashoffset: -(70 + i * 30), duration: 1.3 }, at);
    tl.to(p, { y: -12, duration: 1.3 }, at);
    tl.to(p, { opacity: 0.75, duration: 0.5 }, at);
    tl.to(p, { opacity: 0.3, duration: 0.5 }, 6.15);
  });
  steamUnder.forEach((p, i) => {
    const at = 4.9 + i * 0.25;
    tl.to(p, { strokeDashoffset: -(70 + i * 30), duration: 1.3 }, at);
    tl.to(p, { y: -12, duration: 1.3 }, at);
    tl.to(p, { opacity: 0.22, duration: 0.5 }, at);
    tl.to(p, { opacity: 0.08, duration: 0.5 }, 6.15);
  });

  // 59–100%: خروج العنوان + زووم الكاميرا + فتح الدفتر (القلم يتدحرج بعيدًا أولًا)
  tl.to(copy, {
    x: () => -window.innerWidth * 0.55,
    opacity: 0,
    duration: 1.6,
  }, 5.9);
  tl.to(zoom, {
    scale: () => (window.innerWidth < 768 ? 1.3 : 1.45),
    duration: 3.4,
  }, 6.3);
  // توقع: القلم ينزاح قليلًا نحو العمود قبل أن يلمسه الغلاف
  tl.to(pencil, { x: 16, rotation: 21, duration: 0.6 }, 7.5);
  tl.to(strap, { x: 70, opacity: 0, duration: 0.6 }, 7.7);
  // تدحرج: القلم ينساب عن الغلاف إلى المكتب ويستقر بانحراف خفيف
  tl.to(pencil, {
    keyframes: [
      { x: -45, y: 24, rotation: 31, duration: 0.6 },
      { x: () => -window.innerWidth * 0.09, y: 48, rotation: 25, duration: 0.6 },
    ],
  }, 8.1);
  tl.to(closed, { scaleX: 0.35, duration: 0.8 }, 8.3);
  tl.to(closed, { opacity: 0, duration: 0.35 }, 8.85);
  tl.fromTo(open, { opacity: 0, scaleX: 0.35 }, { opacity: 1, scaleX: 1, duration: 1.0 }, 8.85);
  // الطائرة تعبر المشهد في النهاية
  tl.fromTo(
    plane,
    { opacity: 0, x: 0, y: 0, rotation: 0 },
    { opacity: 1, duration: 0.3 }, 9.0,
  );
  tl.to(plane, {
    x: () => -window.innerWidth * 0.45,
    y: -140,
    rotation: -22,
    duration: 0.9,
  }, 9.15);
  tl.to(plane, { opacity: 0, duration: 0.25 }, 9.8);
}
