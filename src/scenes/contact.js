// Sec8 — التواصل (v2 بقرار المالك): البراد يصبّ من بداية تمرير القسم،
// الشاي ينزل باستمرار مع التمرير، والكوباية بجانب الموبايل تمتلئ حتى النهاية،
// ثم البخار يصعد متحركًا وشريحة الليمون تستقر على الحافة. الهاتف يقلب ويهتز
// أثناء الصبّ وفقاعة «عندي مشروع…». كل شيء scrubbed وقابل للعكس بدقة.

const RIBBON_A = 'M278,198 C290,218 300,234 306,247 C310,255 314,259 320,260 C326,261 330,258 328,252 C320,234 310,214 296,204 C288,199 281,197 278,198 Z';
const RIBBON_B = 'M278,198 C294,217 304,233 310,246 C314,254 318,258 322,259 C328,260 331,257 329,251 C323,233 314,213 297,202 C289,197 281,196 278,198 Z';
const RIBBON_C = 'M278,198 C287,219 297,235 303,248 C307,256 312,260 318,261 C324,262 329,259 327,253 C318,235 307,215 294,206 C287,201 280,198 278,198 Z';

export function initContact(ctx) {
  const { gsap, ScrollTrigger, reduced } = ctx;
  const section = document.querySelector('#contact');
  if (!section) return;

  const travel = section.querySelector('.teapot-travel');
  const shadow = section.querySelector('.teapot-shadow');
  const tilt = section.querySelector('.part-tilt');
  const lid = section.querySelector('.part-lid');
  const ribbon = section.querySelector('.tea-ribbon');
  const flow = section.querySelector('.tea-flow');
  const rings = section.querySelectorAll('.pour-ring');
  const splash = section.querySelector('.tea-splash');
  const liquid = section.querySelector('.glass-liquid-rect');
  const surface = section.querySelector('.glass-surface');
  const stopA = section.querySelector('.contact-stop-a');
  const stopB = section.querySelector('.contact-stop-b');
  const steamPaths = section.querySelectorAll('.steam-path');
  const steamUnder = section.querySelectorAll('.steam-under');
  const lemon = section.querySelector('.glass-lemon');
  const backG = section.querySelector('.phone-back-g');
  const screenG = section.querySelector('.phone-screen-g');
  const bubble = section.querySelector('.phone-bubble');
  const dots = section.querySelectorAll('.typing-dot');
  const phone = section.querySelector('#contactPhone');

  const LIQ_FULL_Y = 274;
  const LIQ_BASE_Y = 372;

  if (reduced) {
    // الحالة النهائية: كوباية ممتلئة وبخار ساكن وليمون مستقر وهاتف مقلوب بشاشة ظاهرة
    gsap.set(tilt, { rotation: 0, transformOrigin: '97% 5%' });
    gsap.set([ribbon, flow, ...rings], { opacity: 0 });
    gsap.set(liquid, { attr: { y: LIQ_FULL_Y, height: LIQ_BASE_Y - LIQ_FULL_Y } });
    gsap.set(surface, { attr: { cy: LIQ_FULL_Y, rx: 46 }, opacity: 1 });
    gsap.set(stopA, { attr: { 'stop-color': '#B33A22' } });
    gsap.set(stopB, { attr: { 'stop-color': '#641708' } });
    gsap.set(steamPaths, { opacity: 0.7, strokeDasharray: 'none', strokeDashoffset: 0, y: 0 });
    gsap.set(steamUnder, { opacity: 0.22, strokeDasharray: 'none', strokeDashoffset: 0, y: 0 });
    gsap.set(lemon, { opacity: 1, y: 0 });
    gsap.set(backG, { opacity: 0 });
    gsap.set(screenG, { opacity: 1, scaleX: 1, transformOrigin: '50% 50%' });
    gsap.set(bubble, { opacity: 1, scale: 1 });
    gsap.set(dots, { opacity: 1 });
    return;
  }

  // تجهيز الحالات الابتدائية
  gsap.set(tilt, { transformOrigin: '97% 5%', rotation: 0 });
  gsap.set(lid, { transformOrigin: '15% 90%', rotation: 0 });
  gsap.set(ribbon, { opacity: 0, scaleX: 0.25, transformOrigin: '7% 6%' });
  gsap.set(flow, { opacity: 0, strokeDashoffset: 0 });
  gsap.set(rings, { opacity: 0 });
  gsap.set(splash, { opacity: 0, scale: 0.5, transformOrigin: '50% 50%' });
  gsap.set(steamPaths, { strokeDasharray: '42 58', strokeDashoffset: 0, opacity: 0 });
  gsap.set(steamUnder, { strokeDasharray: '42 58', strokeDashoffset: 0, opacity: 0 });
  gsap.set(lemon, { opacity: 0, y: -18 });
  gsap.set(screenG, { scaleX: 0.05, opacity: 0, transformOrigin: '50% 50%' });
  gsap.set(backG, { opacity: 1, transformOrigin: '50% 50%' });
  gsap.set(bubble, { opacity: 0, scale: 0.6, transformOrigin: '15% 100%' });
  gsap.set(dots, { opacity: 0.15 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section,
      start: 'top 75%',
      end: 'bottom 55%',
      scrub: 0.6,
      invalidateOnRefresh: true,
      refreshPriority: 40,
    },
  });

  // 0–20%: البراد يتحرك من مكانه إلى فوق الكوباية
  tl.to(travel, {
    motionPath: {
      path: '#contactPourPath',
      align: '#contactPourPath',
      alignOrigin: [0.5, 0.5],
      autoRotate: false,
      start: 0,
      end: 1,
    },
    duration: 1.6,
  }, 0.4);
  tl.to(shadow, { scale: 0.82, transformOrigin: '50% 50%', duration: 1.3 }, 0.7);

  // 19–29%: الميل ثم بدء الصبّ
  tl.to(tilt, { rotation: 16, duration: 1.0 }, 1.9);
  tl.to(lid, { rotation: -10, duration: 0.9 }, 2.2);

  // 27–68%: الشاي ينزل باستمرار مع التمرير والكوباية تمتلئ (حلقات + تموّج سطح)
  tl.fromTo(ribbon, { scaleX: 0.25, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.5 }, 2.7);
  tl.to(flow, { opacity: 1, duration: 0.3 }, 2.8);
  tl.to(flow, { strokeDashoffset: -260, duration: 3.9 }, 2.9);
  tl.to(ribbon, { attr: { d: RIBBON_B }, duration: 1.3, ease: 'sine.inOut' }, 3.0);
  tl.to(ribbon, { attr: { d: RIBBON_C }, duration: 1.3, ease: 'sine.inOut' }, 4.3);
  tl.to(ribbon, { attr: { d: RIBBON_A }, duration: 1.2, ease: 'sine.inOut' }, 5.6);
  tl.fromTo(
    liquid,
    { attr: { y: LIQ_BASE_Y, height: 0 } },
    { attr: { y: LIQ_FULL_Y, height: LIQ_BASE_Y - LIQ_FULL_Y }, duration: 3.8 }, 3.0,
  );
  tl.fromTo(
    surface,
    { attr: { cy: LIQ_BASE_Y, rx: 30 }, opacity: 0 },
    { attr: { cy: LIQ_FULL_Y, rx: 46 }, opacity: 1, duration: 3.4 }, 3.2,
  );
  tl.to(surface, {
    keyframes: [
      { scaleX: 1.05, scaleY: 0.94, duration: 0.9 },
      { scaleX: 1, scaleY: 1, duration: 0.9 },
      { scaleX: 1.03, scaleY: 0.97, duration: 0.9 },
      { scaleX: 1, scaleY: 1, duration: 0.9 },
    ],
    transformOrigin: '50% 50%',
  }, 3.4);
  rings.forEach((ring, i) => {
    const at = 3.8 + i * 1.2;
    tl.fromTo(ring,
      { attr: { rx: 6, ry: 2 }, opacity: 0.85 },
      { attr: { rx: 38, ry: 8 }, opacity: 0, duration: 1.1 }, at);
    tl.fromTo(splash,
      { opacity: 0.9, scale: 0.5 },
      { opacity: 0, scale: 1.7, duration: 0.7 }, at);
  });
  tl.to(stopA, { attr: { 'stop-color': '#B33A22' }, duration: 3.0 }, 3.6);
  tl.to(stopB, { attr: { 'stop-color': '#641708' }, duration: 3.0 }, 3.6);

  // أثناء الصبّ: الهاتف يقلب ويهتز وفقاعة الرسالة تظهر
  tl.to(backG, { scaleX: 0.05, duration: 1.2 }, 3.2);
  tl.fromTo(screenG, { scaleX: 0.05, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 1.2 }, 4.2);
  tl.to(phone, {
    keyframes: [
      { x: -3, duration: 0.2 },
      { x: 3, duration: 0.2 },
      { x: -3, duration: 0.2 },
      { x: 3, duration: 0.2 },
      { x: 0, duration: 0.2 },
    ],
  }, 4.0);
  tl.fromTo(bubble, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.8 }, 5.6);
  dots.forEach((dot, i) => {
    tl.to(dot, { opacity: 1, duration: 0.4 }, 6.4 + i * 0.35);
  });

  // الليمون يسقط أبكر وأوضح (أثناء اكتمال الامتلاء) ويبقى ظاهرًا حتى النهاية
  tl.fromTo(lemon, { opacity: 0, y: -30, rotation: -35 }, { opacity: 1, y: 0, rotation: 0, duration: 1.1, ease: 'power2.out' }, 6.3);

  // 70–88%: انتهاء الصبّ — البراد يستقيم ويعود، البخار يصعد متحركًا
  tl.to(tilt, { rotation: 0, duration: 0.8 }, 7.0);
  tl.to(lid, { rotation: 0, duration: 0.7 }, 7.1);
  tl.fromTo(ribbon, { scaleX: 1 }, { scaleX: 0.35, opacity: 0, duration: 0.6 }, 7.0);
  tl.to(flow, { opacity: 0, duration: 0.5 }, 7.1);
  tl.to(travel, {
    motionPath: {
      path: '#contactPourPath',
      align: '#contactPourPath',
      alignOrigin: [0.5, 0.5],
      autoRotate: false,
      start: 1,
      end: 0,
    },
    duration: 1.1,
  }, 7.3);
  tl.to(shadow, { scale: 1, duration: 0.9 }, 7.4);
  steamPaths.forEach((p, i) => {
    const at = 7.2 + i * 0.25;
    tl.to(p, { strokeDashoffset: -(70 + i * 30), duration: 1.6 }, at);
    tl.to(p, { y: -12, duration: 1.6 }, at);
    tl.to(p, { opacity: 0.75, duration: 0.5 }, at);
    tl.to(p, { opacity: 0.4, duration: 0.5 }, 9.4);
  });
  steamUnder.forEach((p, i) => {
    const at = 7.2 + i * 0.25;
    tl.to(p, { strokeDashoffset: -(70 + i * 30), duration: 1.6 }, at);
    tl.to(p, { y: -12, duration: 1.6 }, at);
    tl.to(p, { opacity: 0.22, duration: 0.5 }, at);
    tl.to(p, { opacity: 0.12, duration: 0.5 }, 9.4);
  });
  // كشف الفوتر بالتمرير (choreo §9)
  gsap.from('.footer-inner > *', {
    y: 36,
    opacity: 0,
    stagger: 0.08,
    ease: 'none',
    scrollTrigger: {
      trigger: '#footer',
      start: 'top 88%',
      end: 'top 45%',
      scrub: 0.6,
    },
  });
}
