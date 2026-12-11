// ============================================================
// work-preview.js — معاينة فهرس الأعمال عند التمرير فوق الصفوف (v12)
// وحدة مستقلة تمامًا: لا GSAP، لا ScrollTrigger، لا تلمس أي مشهد آخر.
// الفكرة: صف في فهرس «أعمالي» ← صورة معاينة عائمة تتبع المؤشر بنعومة (lerp).
// تُهيّأ من main.js للديسكتوب فقط (مؤشر دقيق + عرض ≥1024px + بلا reduced-motion).
// الإزالة الكاملة = حذف هذا الملف + سطري التحميل في main.js + كتلة .work-index
// في index.html + كتلة v12 في آخر work.css — لا أثر متبقٍّ في باقي الكود.
// ============================================================

const PREVIEW_WIDTH = 300;
const PREVIEW_HEIGHT = 188;
const VIEWPORT_MARGIN = 12;
const FOLLOW_EASING = 0.18;
const MAX_TILT_DEG = 6;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * يهيئ المعاينة العائمة لفهرس الأعمال.
 * العقد: الصفحة فيها عناصر [data-index-row] ولكلٍّ منها data-preview (رابط صورة).
 */
export function initWorkPreview() {
  const rows = document.querySelectorAll('[data-index-row]');
  if (!rows.length) return;

  // --- العنصر العائم (يُنشأ مرة واحدة، aria-hidden لأنه زخرفي بحت) ---
  const preview = document.createElement('div');
  preview.className = 'work-preview';
  preview.setAttribute('aria-hidden', 'true');
  const image = document.createElement('img');
  image.className = 'work-preview-img';
  image.alt = '';
  image.decoding = 'async';
  preview.appendChild(image);
  document.body.appendChild(preview);

  // تحميل مسبق هادئ لصور المعاينة (نفس ملفات لوحات الأعمال — تُخزَّن في الكاش)
  rows.forEach((row) => {
    const src = row.dataset.preview;
    if (src) new Image().src = src;
  });

  // --- الحالة: الموضع المستهدف الحالي والمنعّم (إحداثيات الشاشة، fixed) ---
  let visible = false;
  let frameId = 0;
  const target = { x: 0, y: 0 };
  const current = { x: 0, y: 0 };

  function clampTarget() {
    target.x = clamp(target.x, VIEWPORT_MARGIN, window.innerWidth - PREVIEW_WIDTH - VIEWPORT_MARGIN);
    target.y = clamp(target.y, VIEWPORT_MARGIN, window.innerHeight - PREVIEW_HEIGHT - VIEWPORT_MARGIN);
  }

  function render() {
    const dx = (target.x - current.x) * FOLLOW_EASING;
    const dy = (target.y - current.y) * FOLLOW_EASING;
    current.x += dx;
    current.y += dy;
    const tilt = clamp(dx * 0.35, -MAX_TILT_DEG, MAX_TILT_DEG);
    preview.style.transform =
      `translate3d(${current.x}px, ${current.y}px, 0) rotate(${tilt.toFixed(2)}deg)`;
    const settled = Math.abs(target.x - current.x) < 0.5 && Math.abs(target.y - current.y) < 0.5;
    if (visible || !settled) frameId = requestAnimationFrame(render);
    else frameId = 0;
  }

  function ensureLoop() {
    if (!frameId) frameId = requestAnimationFrame(render);
  }

  function show(row, clientX, clientY) {
    const src = row.dataset.preview;
    if (!src) return;
    if (image.getAttribute('src') !== src) image.src = src;
    target.x = clientX + 24;
    target.y = clientY - PREVIEW_HEIGHT / 2;
    clampTarget();
    if (!visible) {
      // عند أول ظهور: ابدأ من موضع المؤشر نفسه حتى لا تنزلق من بعيد
      current.x = target.x;
      current.y = target.y;
      visible = true;
      preview.classList.add('is-visible');
    }
    ensureLoop();
  }

  function hide() {
    if (!visible) return;
    visible = false;
    preview.classList.remove('is-visible');
    ensureLoop(); // أكمل آخر خطوات الـlerp ثم توقف (render يقرر التوقف عند الاستقرار)
  }

  // --- الربط: مؤشر فأرة + تركيز لوحة المفاتيح (نفس السلوك، بلا فخاخ تركيز) ---
  rows.forEach((row) => {
    row.addEventListener('pointerenter', (e) => show(row, e.clientX, e.clientY));
    row.addEventListener('pointerleave', hide);
    row.addEventListener('focus', () => {
      const r = row.getBoundingClientRect();
      show(row, r.left + r.width / 2, r.top + r.height / 2);
    });
    row.addEventListener('blur', hide);
  });

  // تتبّع المؤشر أينما تحرك (نافذة — يلتقط الانتقال بين الصفوف دون وميض)
  window.addEventListener('pointermove', (e) => {
    if (!visible || e.pointerType !== 'mouse') return;
    target.x = e.clientX + 24;
    target.y = e.clientY - PREVIEW_HEIGHT / 2;
    clampTarget();
    ensureLoop();
  }, { passive: true });

  // عند التمرير يبقى العنصر مثبتًا على المؤشر (fixed) — أعد حساب الهدف من آخر موضع معروف:
  // أبسط سلوك نظيف: أخفِ المعاينة أثناء التمرير لتفادي أي تداخل بصري مع اللوحات المثبّتة.
  window.addEventListener('scroll', hide, { passive: true });
  window.addEventListener('resize', () => {
    clampTarget();
    hide();
  }, { passive: true });
}
