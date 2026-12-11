// Sec8 — التواصل: كوب فارغ بليمون + هاتف يقلب ويهتز وفقاعة «عندي مشروع…»
// التمرير خلال القسم (بلا تثبيت — المحتوى طويل، DESIGN.md §5.8). كل شيء scrubbed وقابل للعكس.

export function initContact(ctx) {
  const { gsap, ScrollTrigger, reduced } = ctx;
  const section = document.querySelector('#contact');
  if (!section) return;

  const lemon = section.querySelector('.glass-lemon');
  const backG = section.querySelector('.phone-back-g');
  const screenG = section.querySelector('.phone-screen-g');
  const bubble = section.querySelector('.phone-bubble');
  const dots = section.querySelectorAll('.typing-dot');
  const phone = section.querySelector('#contactPhone');

  if (reduced) {
    // الحالة النهائية: شاشة الهاتف ظاهرة والرسالة مقروءة
    gsap.set(backG, { opacity: 0 });
    gsap.set(screenG, { opacity: 1, scaleX: 1, transformOrigin: '50% 50%' });
    gsap.set(bubble, { opacity: 1, scale: 1 });
    gsap.set(dots, { opacity: 1 });
    gsap.set(lemon, { opacity: 1 });
    return;
  }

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
    },
  });

  // شريحة الليمون تظهر على الكوب الفارغ
  tl.fromTo(lemon, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.6 }, 0);

  // قلب الهاتف: الظهر ينكمش ثم تظهر الشاشة من نفس المركز
  tl.to(backG, { scaleX: 0.05, duration: 1.4 }, 1.4);
  tl.fromTo(screenG, { scaleX: 0.05, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 1.4 }, 2.5);

  // اهتزاز الهاتف أثناء القلب — داخل التايملاين نفسه (لا CSS animation)
  tl.to(phone, {
    keyframes: [
      { x: -3, duration: 0.18 },
      { x: 3, duration: 0.18 },
      { x: -3, duration: 0.18 },
      { x: 3, duration: 0.18 },
      { x: 0, duration: 0.18 },
    ],
  }, 2.2);

  // الفقاعة ثم نقاط الكتابة
  tl.fromTo(bubble, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.1 }, 3.6);
  dots.forEach((dot, i) => {
    tl.to(dot, { opacity: 1, duration: 0.4 }, 4.4 + i * 0.35);
  });

  // كشف الفوتر بالتمرير (src/scenes/contact.js — choreo §9)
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
