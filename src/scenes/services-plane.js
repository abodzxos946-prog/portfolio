// Sec5 — الخدمات: ملاحظات لاصقة تصعد وتتراكم صعودًا (كل جديدة تهبط فوق السابقة بصريًا
// من الأعلى، فيبقى سطرا السعر/التسليم للملاحظات السفلية ظاهرين دائمًا) — scrubbed، والعكس يقشّر.
// Sec6 — الطائرة الورقية: مسار يُرسم + MotionPath + كشف الخطوات
// عند الوصول مع مقطع احتفاظ أخير (flight 0–85%).
import { prepDraw, progressAtPoint } from './util.js';

const NOTE_ROTATIONS = [-3, 2, -2];
// إزاحة أفقية متدرجة: كل ملاحظة علوية مزاحة يسارًا عن التي تحتها فينكشف عنوان السفلية
const NOTE_X = [46, 0, -46];

// خطوة الكومة الصاعدة محسوبة حيًّا: أكبر خطوة ممكنة بشرطيْن —
// (أ) لا تغطي الملاحظةُ العلوية عنوانَ التي تحتها (تداخل ≤ الحشوة العلوية)،
// (ب) الكومة كلها داخل مساحة الحاوية المتاحة دون قصّ سفلي.
function currentStep(section, notes) {
  const pile = section.querySelector('.notes-pile');
  const h = notes[0].offsetHeight || 210;
  const top = notes[0].offsetTop || 0;
  const avail = (pile?.clientHeight || 600) - top - h;
  const padTop = parseFloat(getComputedStyle(notes[0]).paddingTop) || 20;
  return Math.max(80, Math.min(h - padTop, avail / 2));
}

function noteFinals(section, notes) {
  const step = currentStep(section, notes);
  // كومة صاعدة: الأولى أسفل (y أكبر)، الأخيرة أعلى — فيظلّ أسفل كل ملاحظة (ميتا) مكشوفًا
  const xScale = window.innerWidth < 768 ? 0.55 : 1;
  return NOTE_ROTATIONS.map((rotation, i) => ({
    y: (NOTE_ROTATIONS.length - 1 - i) * step,
    x: NOTE_X[i] * xScale,
    rotation,
  }));
}

export function initServices(ctx) {
  const { gsap, ScrollTrigger, reduced } = ctx;
  const section = document.querySelector('#services');
  if (!section) return;
  const notes = section.querySelectorAll('[data-note]');
  if (!notes.length) return;
  const finals = noteFinals(section, notes);

  if (reduced) {
    notes.forEach((note, i) => {
      gsap.set(note, { xPercent: 50, x: finals[i].x, y: finals[i].y, rotation: finals[i].rotation });
      gsap.set(note.querySelector('.note-ground'), { opacity: 1, scaleX: 1 });
    });
    return;
  }

  // v29 (برومبت 2 — جوال): الكومة المثبتة تقصّ النص على الجوال؛ تحت 768px
  // الملاحظات قائمة متتابعة مقروءة بكاملها (CSS) بلا أي حركة مثبتة.
  if (window.innerWidth < 768) {
    gsap.set(notes, { clearProps: 'transform,opacity' });
    return;
  }

  gsap.set(notes, { xPercent: 50 });
  const grounds = section.querySelectorAll('.note-ground');
  gsap.set(grounds, { opacity: 0, scaleX: 0.7, transformOrigin: '50% 50%' });

  const startY = () => window.innerHeight * 0.48;
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.55,
      invalidateOnRefresh: true,
      refreshPriority: 60,
      onToggle: (self) => section.classList.toggle('is-animating', self.isActive),
    },
  });

  notes.forEach((note, i) => {
    const at = i * 3.2;
    tl.fromTo(
      note,
      { y: startY(), x: finals[i].x, rotation: finals[i].rotation - 6 },
      {
        y: () => noteFinals(section, notes)[i].y,
        x: () => noteFinals(section, notes)[i].x,
        keyframes: [
          { rotation: finals[i].rotation + 1.2, duration: 2.2 },
          { rotation: finals[i].rotation, duration: 0.8 },
        ],
        duration: 3,
      },
      at,
    );
    // ظل هذه الملاحظة ينمو لحظة هبوطها
    tl.to(note.querySelector('.note-ground'), { opacity: 1, scaleX: 1, duration: 0.7 }, at + 2.3);
  });
}

const PLANE_POINTS = {
  desktop: [
    { x: 1046, y: 118 },
    { x: 522, y: 242 },
    { x: 338, y: 372 },
    { x: 150, y: 518 },
  ],
  mobile: [
    { x: 330, y: 84 },
    { x: 214, y: 250 },
    { x: 224, y: 430 },
    { x: 84, y: 678 },
  ],
};

const FLIGHT_SPAN = 8.5; // الطيران 0–85% من التايملاين ثم احتفاظ حتى النهاية

function buildPlaneTimeline(ctx, svg, pointsKey) {
  const { gsap } = ctx;
  const drawPath = svg.querySelector('.plane-draw');
  const plane = svg.querySelector('.paper-plane');
  if (!drawPath || !plane) return null;

  const steps = document.querySelectorAll('[data-step]');
  prepDraw(drawPath);

  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  tl.to(drawPath, { strokeDashoffset: 0, duration: FLIGHT_SPAN }, 0);
  tl.to(plane, {
    motionPath: {
      path: drawPath,
      align: drawPath,
      alignOrigin: [0.5, 0.5],
      autoRotate: true,
      start: 0,
      end: 1,
    },
    duration: FLIGHT_SPAN,
  }, 0);

  const points = PLANE_POINTS[pointsKey];
  const arrivals = [];
  steps.forEach((step, i) => {
    const f = progressAtPoint(drawPath, points[i].x, points[i].y);
    const at = Math.max(0, f * FLIGHT_SPAN - 0.25);
    arrivals.push(at);
    tl.fromTo(step, { opacity: 0, y: 18, scale: 1.08, rotation: 1.5 }, { opacity: 1, y: 0, scale: 1, rotation: 0, duration: 0.55 }, at);
  });
  // الخطوات السابقة تبهت تدريجيًا مع مرور الكاميرا (لا تختفي فجأة، ولا تزاحم العنوان)
  steps.forEach((step, i) => {
    if (i < steps.length - 1) {
      tl.to(step, { opacity: 0.18, duration: 1.1 }, arrivals[i + 1]);
    }
  });

  // كاميرا التتبع: العالم ينزاح صعودًا مع تقدّم الطائرة فتبقى في الإطار وتنزل المشاهد ببطء.
  // القيم دالة في القياس الحي (invalidateOnRefresh عبر ScrollTrigger) وقابلة للعكس بدقة.
  const world = svg.closest('.plane-world');
  const vbH = pointsKey === 'desktop' ? 620 : 720;
  const camYAt = (i) => {
    if (i < 0 || !world) return 0;
    const fieldH = world.clientHeight || 600;
    const planeY = (points[i].y / vbH) * fieldH;
    const shift = Math.max(0, Math.min(planeY - fieldH * 0.45, fieldH * 0.38));
    return -shift;
  };
  if (world) {
    let prevAt = 0;
    arrivals.forEach((at, i) => {
      const dur = Math.max(0.01, at - prevAt);
      tl.fromTo(world,
        { y: () => camYAt(i - 1) },
        { y: () => camYAt(i), duration: dur },
        prevAt);
      prevAt = at;
    });
  }
  return tl;
}

export function initPlane(ctx) {
  const { gsap, ScrollTrigger, reduced, mm } = ctx;
  const section = document.querySelector('#process');
  if (!section) return;

  if (reduced) {
    // الحالة النهائية: المسار مرسوم والطائرة في النهاية وكل الخطوات ظاهرة
    const svg = section.querySelector('.plane-svg--desktop');
    const drawPath = svg?.querySelector('.plane-draw');
    const plane = svg?.querySelector('.paper-plane');
    if (drawPath && plane) {
      drawPath.style.strokeDasharray = 'none';
      drawPath.style.strokeDashoffset = '0';
      gsap.set(plane, {
        motionPath: { path: drawPath, align: drawPath, alignOrigin: [0.5, 0.5], autoRotate: true, start: 1, end: 1 },
      });
    }
    gsap.set(section.querySelectorAll('[data-step]'), { opacity: 1, y: 0, scale: 1 });
    return;
  }

  mm.add(
    {
      desktop: '(min-width: 768px)',
      mobile: '(max-width: 767px)',
    },
    (self) => {
      const key = self.conditions.desktop ? 'desktop' : 'mobile';
      const svg = section.querySelector(key === 'desktop' ? '.plane-svg--desktop' : '.plane-svg--mobile');
      const tl = buildPlaneTimeline(ctx, svg, key);
      if (!tl) return;
      tl.scrollTrigger = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: key === 'mobile' ? '+=160%' : '+=200%',
        scrub: 0.8,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        refreshPriority: 50,
        animation: tl,
        onToggle: (s) => section.classList.toggle('is-animating', s.isActive),
      });
      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    },
  );
}
