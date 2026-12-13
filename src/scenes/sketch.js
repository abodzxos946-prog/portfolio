// Sec3 — كل مشروع يبدأ بخط (pinned ≈180%vh، scrubbed)
// 0–30% قلم يرسم (DrawSVG) · 30–55% تحبير · 55–80% ألوان ونصوص حقيقية · 80–100% كشف اللابتوب

export function initSketch(ctx) {
  const { gsap, ScrollTrigger, reduced } = ctx;
  const scope = document.querySelector('#sketch');
  if (!scope) return;

  const drawLines = scope.querySelectorAll('.draw-line');
  const inkLines = scope.querySelectorAll('.ink-line');
  const fillBlocks = scope.querySelectorAll('.fill-block');
  const realHero = scope.querySelector('.real-text-hero');
  const realBtn = scope.querySelector('.real-text-btn');
  const realCards = scope.querySelectorAll('.real-text-cards text');
  const pencil = scope.querySelector('.pencil-sketch');
  const reveal = scope.querySelector('#laptopReveal');
  const words = scope.querySelectorAll('.stage-word');

  if (reduced) {
    // الحالة النهائية: موقع حقيقي ظاهر والكلمة الأخيرة مهيمنة
    gsap.set(drawLines, { drawSVG: '100%' });
    gsap.set(inkLines, { opacity: 1 });
    gsap.set(fillBlocks, { opacity: 1 });
    gsap.set([realHero, realBtn, ...realCards], { opacity: 1 });
    gsap.set(reveal, { clipPath: 'inset(0% 0 0 0)', y: 0 });
    gsap.set(pencil, { opacity: 0 });
    gsap.set(words, { opacity: 0 });
    gsap.set(words[words.length - 1], { opacity: 1 });
    return;
  }

  gsap.set(pencil, { opacity: 1 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: scope,
      start: 'top top',
      end: () => (window.innerWidth < 768 ? '+=120%' : '+=150%'),
      scrub: 0.75,
      pin: true,
      pinSpacing: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      refreshPriority: 90,
      onToggle: (self) => scope.classList.toggle('is-animating', self.isActive),
    },
  });

  // 0–30%: القلم يُقاد بمسار واحد متصل بمقبض ثابت (الدوران في transform الداخلية للرسم نفسه)،
  // وكل خط يُرسم في مقطع المسار الذي يمرّ فيه فعليًا — السنّ على جبهة الرسم دائمًا.
  tl.to(pencil, {
    motionPath: {
      path: '#sketchGuide',
      align: '#sketchGuide',
      alignOrigin: [0.008, 0.5],
      autoRotate: false,
      start: 0,
      end: 1,
    },
    duration: 3,
  }, 0);

  const guide = scope.querySelector('#sketchGuide');
  const guideLen = guide.getTotalLength();
  const guidePointAt = (f) => guide.getPointAtLength(f * guideLen);
  // إيجاد كسر المسار الأقرب لنقطة (بدءًا من كسر أدنى اختياري) بالعيّنات
  function fractionNear(pt, from = 0) {
    let best = from;
    let bestD = Infinity;
    const N = 600;
    for (let i = Math.floor(from * N); i <= N; i++) {
      const f = i / N;
      const p = guidePointAt(f);
      const d = (p.x - pt.x) ** 2 + (p.y - pt.y) ** 2;
      if (d < bestD) { bestD = d; best = f; }
    }
    return best;
  }
  let cursorF = 0;
  drawLines.forEach((line) => {
    const len = line.getTotalLength();
    const f0 = fractionNear(line.getPointAtLength(0), cursorF);
    const f1 = fractionNear(line.getPointAtLength(len), f0);
    const at = f0 * 3;
    const dur = Math.max(0.12, (f1 - f0) * 3);
    tl.fromTo(line, { drawSVG: '0%' }, { drawSVG: '100%', duration: dur }, at);
    cursorF = f1;
  });
  tl.to(pencil, { opacity: 0, duration: 0.4 }, 3.0);
  tl.to(scope.querySelectorAll('.draw-line'), { opacity: 0.35, duration: 0.5 }, 3.2);

  // تبديل كلمة المرحلة مع انزلاق وميل خفيف: فكرة → تخطيط عند 30%
  tl.fromTo(words[0], { opacity: 1, yPercent: 0, rotation: 0 }, { opacity: 0, yPercent: -12, rotation: 1.5, duration: 0.4 }, 2.7);
  tl.fromTo(words[1], { opacity: 0, yPercent: 14, rotation: -2 }, { opacity: 1, yPercent: 0, rotation: 0, duration: 0.4 }, 3.0);

  // 30–55%: التحبير فوق الرصاص (تعبير بصري واحد بأقنعة مزدوجة — انحراف موثق في PLAN)
  inkLines.forEach((line, i) => {
    tl.fromTo(line, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 3.2 + i * 0.28);
  });
  tl.fromTo(words[1], { opacity: 1, yPercent: 0, rotation: 0 }, { opacity: 0, yPercent: -12, rotation: 1.5, duration: 0.4 }, 4.9);
  tl.fromTo(words[2], { opacity: 0, yPercent: 14, rotation: -2 }, { opacity: 1, yPercent: 0, rotation: 0, duration: 0.4 }, 5.2);

  // 55–80%: الألوان ثم النصوص الحقيقية تباعًا مع كتلها
  fillBlocks.forEach((block, i) => {
    tl.fromTo(block, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 5.6 + i * 0.3);
  });
  tl.fromTo(realHero, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 6.6);
  realCards.forEach((t, i) => {
    tl.fromTo(t, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 7.0 + i * 0.25);
  });
  tl.fromTo(realBtn, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 7.6);
  tl.fromTo(words[2], { opacity: 1, yPercent: 0, rotation: 0 }, { opacity: 0, yPercent: -12, rotation: 1.5, duration: 0.4 }, 7.7);
  tl.fromTo(words[3], { opacity: 0, yPercent: 14, rotation: -2 }, { opacity: 1, yPercent: 0, rotation: 0, duration: 0.4 }, 8.0);

  // 80–100%: اللابتوب يصعد من الأسفل بكشف clip-path.
  // التمركز الأفقي CSS صرف (50% من الصفحة) على الغلاف — GSAP لا يلمس تحويله أبدًا
  // (كان يخزّن translateX بالبكسل فيزيح اللابتوب عند تغيير عرض النافذة بعد التحميل)،
  // والصعود العمودي على العنصر الداخلي فقط.
  const miniLaptop = reveal.querySelector('.mini-laptop');
  tl.fromTo(
    reveal,
    { clipPath: 'inset(100% 0% 0% 0%)' },
    { clipPath: 'inset(0% 0% 0% 0%)', duration: 2.0 }, 8.0,
  );
  tl.fromTo(miniLaptop, { y: 48 }, { y: 0, duration: 2.0 }, 8.0);
}
