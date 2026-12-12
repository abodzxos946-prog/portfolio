# SYILVA — Maison de Parfum (Demo بورتفوليو)

موقع عطور فاخر عربي RTL بزجاجة ثلاثية الأبعاد حقيقية (Three.js) عائمة تتحرك وتدور وتتبدل هويتها عبر أقسام الصفحة بالسكرول،
مع شريط أعمال منحني وحركة GSAP/Lenis. شغل محلي لعرض القدرة — الاسم والأسعار والتواصل توضيحية.

## التشغيل
```bash
npm install
npm run dev              # تطوير (http://localhost:5173)
npm run build            # إنتاج
npm run preview          # معاينة على :4175
node scripts/qa-check.mjs  # QA (يحتاج preview شغالًا)
```

## المعمار
| الجزء | أين |
|---|---|
| ضوء النافذة WebGL2 (خلفية الهيرو) | `src/scene/window-light.js` |
| طاولة العطور والدوك (Forge-style) | `src/scene/bench.js` |
| كاروسيل الكوفر فلو | `src/scene/coverflow.js` |
| بيانات العطور والمعرض | `src/data/fragrances.js` |
| التوكنات والخطوط | `src/styles/tokens.css` + `fonts.css` (مولَّدة بـ`scripts/fetch-fonts.py`) |
| الصور | `public/images/` — المصادر والتحويل في `scripts/source-images.py` و`IMAGE_MANIFEST.md` |
| المنسّق (لودر/Lenis/كشف/حلقات نصية) | `src/main.js` |

## ملاحظات تقنية موثّقة
- Three ‏0.187.0 تُحمّل كسيسة كسولة بعد أول رسم؛ DPR ≤1.5 جوال/≤2 ديسكتوب؛ `transmissionResolutionScale` مخفّضة على الجوال.
- عند غياب WebGL2 تظهر صورة الزجاجة الاحتياطية في الهيرو وتبقى الصفحة كاملة القراءة.
- `prefers-reduced-motion`: لا لفّ خامل، والزجاجة تتبع موضع السكرول مباشرة بلا تلطيف.
- سرعة السكرول مُقاسة: ديسكتوب ‏2016px لنفس إدخال القياس، جوال ‏252px لسحبة 420px (انظر `PROGRESS.md` خطوة 7).
