// Sec2 — الهيرو: مكتب من الأعلى (pinned ≈200%vh، scrubbed بالكامل)
// 0–40% صبّ الشاي · 40–55% استقامة + بخار · 55–100% خروج العنوان + زووم + فتح الدفتر
import { prepDraw } from './util.js';

export function initHero(ctx) {
  const { gsap, ScrollTrigger, reduced } = ctx;
  const scope = document.querySelector('#hero');
  if (!scope) return;

  const tilt = scope.querySelector('.part-tilt');
  const lid = scope.querySelector('.part-lid');
  const stream = scope.querySelector('.tea-stream');
  const streamCore = scope.querySelector('.tea-stream-core');
  const splash = scope.querySelector('.tea-splash');
  const liquid = scope.querySelector('.glass-liquid-rect');
  const surface = scope.querySelector('.glass-surface');
  const stopA = scope.querySelector('.tea-stop-a');
  const stopB = scope.querySelector('.tea-stop-b');
  const steamPaths = scope.querySelectorAll('.steam-path');
  const copy = scope.querySelector('#heroCopy');
  const zoom = scope.querySelector('#heroZoom');
  const strap = scope.querySelector('.nb-strap');
  const closed = scope.querySelector('.nb-closed');
  const open = scope.querySelector('.nb-open');
  const plane = scope.querySelector('#heroPlane');
  const hint = scope.querySelector('#scrollHint');

  const LIQ_FULL_Y = 230; // امتلاء 80% من مقصّ الزجاج (≈206–329)
  const LIQ_BASE_Y = 328;
  const underline = scope.querySelector('.hero-underline');

  if (reduced) {
    // الحالة النهائية الثابتة: شاي مملوء + بخار + دفتر مفتوح + عنوان ظاهر
    gsap.set(tilt, { rotation: 0, transformOrigin: '97% 4%' });
    gsap.set([stream, streamCore], { opacity: 0 });
    gsap.set(liquid, { attr: { y: LIQ_FULL_Y, height: LIQ_BASE_Y - LIQ_FULL_Y } });
    gsap.set(surface, { attr: { cy: LIQ_FULL_Y, rx: 46 }, opacity: 1 });
    gsap.set(steamPaths, { opacity: 0.7 });
    gsap.set(copy, { x: 0, opacity: 1 });
    gsap.set(underline, { scaleX: 1 });
    gsap.set(zoom, { scale: 1 });
    gsap.set(strap, { opacity: 0 });
    gsap.set(closed, { opacity: 0 });
    gsap.set(open, { opacity: 1, scaleX: 1, transformOrigin: '100% 50%' });
    gsap.set(plane, { opacity: 0 });
    return;
  }

  // تجهيز الحالات الابتدائية
  prepDraw(stream);
  prepDraw(streamCore);
  prepDraw(steamPaths);
  gsap.set(steamPaths, { opacity: 0 });
  // transformOrigin نسبي محلي عند شفة الفوهة (97%,4% من صندوق مجموعة الإبريق)
  // — محلي بالكامل فلا يتأثر بانعكاس CSS على جذر SVG
  gsap.set(tilt, { transformOrigin: '97% 4%', rotation: 0 });
  gsap.set(lid, { transformOrigin: '15% 90%', rotation: 0 });
  gsap.set(splash, { opacity: 0, scale: 0.2, transformOrigin: '50% 50%' });
  gsap.set(open, { opacity: 0, scaleX: 0.08, transformOrigin: '100% 50%' });
  gsap.set(closed, { scaleX: 1, transformOrigin: '100% 50%' });
  gsap.set(plane, { opacity: 0 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: scope,
      start: 'top top',
      end: '+=200%',
      scrub: 0.6,
      pin: true,
      pinSpacing: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onToggle: (self) => scope.classList.toggle('is-animating', self.isActive),
      // بعد خروج العنوان يصبح غير قابل للتركيز بلوحة المفاتيح (لا عناصر خفية قابلة للتبويب)
      onUpdate: (self) => { copy.inert = self.progress > 0.72; },
    },
  });

  // تلميح التمرير يختفي مبكرًا
  tl.to(hint, { opacity: 0, duration: 0.8 }, 0);

  // 0–40%: الميل + التيار + امتلاء السائل
  tl.to(tilt, { rotation: 16, duration: 1.4 }, 0);
  tl.to(lid, { rotation: -10, duration: 1.2 }, 0.4);
  tl.to(stream, { strokeDashoffset: 0, duration: 1.5 }, 0.7);
  tl.to(streamCore, { strokeDashoffset: 0, duration: 1.5 }, 0.9);
  tl.to(splash, { opacity: 0.9, scale: 1, duration: 0.5 }, 2.0);
  tl.fromTo(
    liquid,
    { attr: { y: LIQ_BASE_Y, height: 0 } },
    { attr: { y: LIQ_FULL_Y, height: LIQ_BASE_Y - LIQ_FULL_Y }, duration: 2.8 }, 1.1,
  );
  tl.fromTo(
    surface,
    { attr: { cy: LIQ_BASE_Y, rx: 30 }, opacity: 0 },
    { attr: { cy: LIQ_FULL_Y, rx: 46 }, opacity: 1, duration: 2.4 }, 1.6,
  );
  // تعميق لون الشاي مع الامتلاء
  tl.to(stopA, { attr: { 'stop-color': '#D98F3E' }, duration: 1.6 }, 2.4);
  tl.to(stopB, { attr: { 'stop-color': '#6E3208' }, duration: 1.6 }, 2.4);
  // تسطير الشاي يُرسم مع اكتمال الصبّ (scrubbed، لا يظهر من أول إطار)
  tl.fromTo(underline, { scaleX: 0 }, { scaleX: 1, duration: 1.1 }, 3.1);

  // 40–55%: استقامة الإبريق، توقف التيار، صعود البخار
  tl.to(tilt, { rotation: 0, duration: 1.0 }, 4.0);
  tl.to(lid, { rotation: 0, duration: 0.9 }, 4.1);
  tl.to(stream, { attr: { 'stroke-width': 1.2 }, duration: 0.6 }, 4.05);
  tl.to(streamCore, { attr: { 'stroke-width': 0.6 }, duration: 0.6 }, 4.05);
  tl.to([stream, streamCore], { opacity: 0, duration: 0.55 }, 4.3);
  tl.to(splash, { opacity: 0, duration: 0.4 }, 4.2);
  steamPaths.forEach((p, i) => {
    const at = 4.3 + i * 0.2;
    tl.to(p, { strokeDashoffset: 0, duration: 1.0 }, at);
    tl.to(p, { opacity: 0.85, duration: 0.5 }, at);
    tl.to(p, { y: -34, duration: 1.6 }, at); // صعود الخصلات
    tl.to(p, { opacity: 0, duration: 0.45 }, 5.25); // تلاشٍ قبل بدء الزووم
  });

  // 55–100%: خروج العنوان يسارًا (inline-end فيزيائيًا) + زووم الكاميرا + فتح الدفتر
  tl.to(copy, {
    x: () => -window.innerWidth * 0.55,
    opacity: 0,
    duration: 1.8,
  }, 5.5);
  tl.to(zoom, {
    scale: () => (window.innerWidth < 768 ? 1.3 : 1.45),
    duration: 3.8,
  }, 5.8);
  tl.to(strap, { x: 70, opacity: 0, duration: 0.6 }, 7.4);
  tl.to(closed, { scaleX: 0.08, duration: 0.9 }, 8.0);
  tl.to(closed, { opacity: 0, duration: 0.25 }, 8.65);
  tl.fromTo(open, { opacity: 0, scaleX: 0.08 }, { opacity: 1, scaleX: 1, duration: 1.1 }, 8.55);
  // الطائرة تعبر المشهد في النهاية
  tl.fromTo(
    plane,
    { opacity: 0, x: 0, y: 0, rotation: 0 },
    { opacity: 1, duration: 0.3 }, 8.7,
  );
  tl.to(plane, {
    x: () => -window.innerWidth * 0.45,
    y: -140,
    rotation: -22,
    duration: 1.1,
  }, 8.9);
  tl.to(plane, { opacity: 0, duration: 0.3 }, 9.75);
}
