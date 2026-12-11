// أدوات رسم SVG مشتركة: تجهيز stroke-dashoffset يدويًا
// (يُستخدم حيث يلزم تحكم دقيق في التزامن مع MotionPath؛
//  ويُستخدم DrawSVGPlugin في اللودر وسكتش الرسم).

export function prepDraw(el) {
  if (!el || typeof el.getTotalLength !== 'function') return 0;
  const len = el.getTotalLength();
  el.style.strokeDasharray = String(len);
  el.style.strokeDashoffset = String(len);
  return len;
}

export function prepDrawAll(els) {
  return Array.from(els).map((el) => prepDraw(el));
}

// كسر النتيجة: إيجاد تقدّم المسار (0..1) الأقرب لنقطة (x,y) داخل viewBox المسار نفسه.
// يُستخدم لكشف خطوات الطائرة عندما تصلها فعليًا (plane choreography).
export function progressAtPoint(path, x, y, samples = 400) {
  const len = path.getTotalLength();
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const p = path.getPointAtLength(t * len);
    const d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = t;
    }
  }
  return best;
}
