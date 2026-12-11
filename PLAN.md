# PLAN — خطة البناء

المصادر الملزمة: `SKILLS_AUDIT.md` (Step 0) · `DESIGN.md` (Art Director) · `docs/scroll-choreography.md` (Scroll Choreographer، جداول دقيقة لكل مشهد) · `docs/svg-scenes.md` (Illustration، عقد SVG/ألوان/لقطات المشاريع). عند أي تعارض يعلو موجز المستخدم ثم هذه القرارات المحسومة هنا.

## قرارات محسومة (تعارضات بين الوكلاء)

1. **اللودر ≤1.5s** (حد الموجز) — يُرفض اقتراح 1.6–2.0s في svg-scenes §1.9.
2. **فتح الدفتر**: محاكاة مسطّحة `scaleX` حول العمود الأيمن (svg-scenes §1.4)، لا `rotationY` ثلاثي الأبعاد (scroll-choreography) — الأسلوب flat top-down، والمحاكاة المسطّحة أصدق بصريًا وأأمن أداءً. العمود على اليمين (inline-start) في الحالتين، صفحات عربية تبدأ من اليمين.
3. **كوب الاتصال (Sec8)**: فارغ + شريحة ليمون حسب الموجز حرفيًا (لا مملوء كما في svg-scenes §2.4).
4. **ألوان النصوص AA**: Tea الخام `#C8691C` على Paper = 3.36:1 (نص كبير فقط)؛ النصوص الصغيرة تستخدم الدرجات المشتقة في DESIGN.md (`--tea-800`/`--graphite-700`). Graphite الخام زخرفي فقط على الفاتح.
5. **الخدمات (Sec5)**: مسرح `position: sticky` داخل قسم طويل + scrub على مرور القسم — يحقق إيقاع الهبوط/التكديس دون pin (يوافق DESIGN §5.5 «غير مثبت» مع الحفاظ على beats الـChoreographer).
6. **أسماء/روابط**: مصدر واحد `src/content.js` (`CONFIG`: الاسم، واتساب، خمسات، مستقل) + placeholders ظاهرة `[الاسم]` الخ. في HTML حتى الاستبدال؛ README يوثّق الاستبدال بسطر واحد. اسم اللودر المؤقت في مسار SVG واحد `#loaderNamePath` (قابل للاستبدال بقيمة `d` واحدة).

## هيكل الملفات

```
index.html                  — الهيكل الكامل (9 أقسام + header/progress/cursor/grain/loader)
src/
  content.js                — CONFIG (placeholder واحد لكل ما سيُستبدل)
  main.js                   — Lenis+GSAP setup، loader، cursor، header، progress، marquee، magnetic، ripple، form، back-to-top
  scenes/
    hero.js                 — Sec2 صبّ الشاي/بخار/زووم/فتح الدفتر
    sketch.js               — Sec3 سكتش→موقع (قلم+DrawSVG+wipe+لابتوب)
    work.js                 — Sec4 المشاريع الأربعة (بناء من بيانات مصفوفة)
    services-plane.js       — Sec5 ملاحظات لاصقة + Sec6 طائرة الورق
    contact.js              — Sec8 قلب الهاتف + اهتزاز scrubbed
  styles/
    tokens.css              — primitive→semantic→component (من DESIGN.md)
    base.css                — reset منطقي RTL، خطوط، grain، focus، reduced-motion
    scenes.css              — Sec1–3 + Sec6 (مسار الطائرة)
    work.css                — Sec4 أجهزة/أرقام عملاقة
    ui.css                  — Sec5/7/8/9 + header/cursor/buttons/form/footer
public/images/work-{1..4}-{desktop,mobile}.webp
work-screens/work-{1..4}.html   — مواقع مصغّرة مستقلة (مصممة، عربي)
scripts/capture-work.mjs        — لقطات headless → webp (dev only)
.github/workflows/deploy.yml    — بناء + نشر GitHub Pages (لا يُفعَّل/يُدفَع دون إذن)
vite.config.js                  — base './'
package.json                    — vite/gsap/lenis بإصدارات دقيقة
```

## إحالات الوكلاء

| الوكيل | المخرج | المسؤولية |
|---|---|---|
| Art Director | `DESIGN.md` | tokens/type/grid/motion language/صوت/وصول — مرجع كل CSS |
| Illustration & Image | `docs/svg-scenes.md` | كل SVG بكلاساته وviewBox؛ مواقع المشاريع المصغّرة ونصوصها ولوحاتها؛ نسيج feTurbulence؛ أيقونات |
| Scroll Choreographer | `docs/scroll-choreography.md` | جداول التايملاين الدقيقة لكل قسم (from→to + نسب) — مرجع كل `scenes/*.js` |
| Frontend Agent (orchestrator تنفيذًا) | `index.html` + `src/styles/*` | هيكل RTL + logical properties + responsive + إعادة تركيب الجوال |
| QA Reviewer (مستقل) | `REVIEW.md` | فحوص forward/freeze/reverse + viewports + Lighthouse + reduced-motion؛ الإصلاح ثم إعادة الفحص |

## خطة التايملاين لكل قسم (ملخص — التفاصيل في docs/scroll-choreography.md)

| # | القسم | النوع/المسافة | الأحداث الجوهرية (نسب التايملاين) |
|---|---|---|---|
| 1 | Loader | زمني ≤1.5s (استثناء 1) | رسم الاسم DrawSVG + سنّ القلم MotionPath، رفع القلم، انزلاق الصفحة. تخطّي بـ sessionStorage |
| 2 | Hero المكتب | pinned ≈200%vh، scrub 0.6 | 0–40% ميل إبريق (حول شفة الفوهة svgOrigin) + تيار + رفع سائل لـ80% وتعميق لون؛ 40–55% استقامة + توقف تيار + بخار؛ 55–100% خروج العنوان + زووم كاميرا + فتح دفتر |
| 3 | خط→موقع | pinned ≈200%vh | 0–30% قلم يرسم (DrawSVG متزامن)؛ 30–55% Graphite→Ink؛ 55–80% ألوان+تيبوغرافي حقيقية تملأ الكتل؛ 80–100% wipe clip-path للابتوب صاعد + كلمات مراحل فكرة→تخطيط→تصميم→موقع حقيقي |
| 4 | الأعمال ×4 | pinned ≈180%vh لكلٍّ | دخول متناوب الاتجاه (فيزيائي)، تمرير لقطة الشاشة داخل اللابتوب والهاتف متزامنًا، رقم عملاق outlined parallax أبطأ، كشف نصي مقنّع سطرًا سطرًا، تسليم مقبض بلا وميض بين اللوحات |
| 5 | الخدمات | pinned ≈160%vh | 3 ملاحظات تصعد وتتراكم بتدويرات ثابتة (−4°/+3°/−2°)، ظل ينمو عند الهبوط؛ العودة تقشر عكسيًا |
| 6 | الطائرة | pinned ≈200%vh | مسار منقّط يُرسم، طائرة MotionPath autoRotate، كشف خطوات عند الوصول فقط (وعكسه) |
| 7 | الأدوات | marquee velocity-reactive (استثناء 3) | صفّان متقاكسان؛ السرعة/الاتجاه من سرعة التمرير (Lenis velocity، يُعايَر بالقياس) |
| 8 | الاتصال | scrubbed + استثناء زمني (2) | كوب فارغ بليمون، قلب هاتف واهتزاز ضمن التايملاين، فقاعة «عندي مشروع…»، أزرار منصات، نموذج → يطوي لطائرة ويطير (زمني) ثم واتساب بmessage منسّقة |
| 9 | Footer | ثابت | خلفية حبر، «ارجع للأعلى» بـ Lenis scrollTo يعيد تشغيل القصة عكسيًا |

عام: شريط تقدّم Tea يمين-المرساة، هيدر يختفي نزولًا/يظهر صعودًا، cursor مخصص ديسكتوب (نقطة→دائرة→«افتح» فوق الأجهزة)، magnetic للأزرار الرئيسية، لمس: press scale 0.97 + ripple Tea + vibrate(10) حيث يدعم وبلا reduced-motion. `gsap.matchMedia`: <768 إعادة تركيب كاملة (نفس القصة)، reduced-motion: حالات نهائية ثابتة بمقاطع مكتوبة يدويًا لكل قسم (لا `progress(1)` أعمى لمخارج hero/work).

## مخاطر وضوابط

1. **إشارات RTL/الدوران** (ميل الإبريق، انعكاس القلم، اتجاه سهم الرابط، spine الدفتر): تُحسم بلقطة بصرية واحدة لكلٍّ في أول معاينة، لا تُستنتج على الورق.
2. **ميض التسليم بين لوحات الأعمال**: `pinSpacing:true` + `anticipatePin:1` + خلفية مشتركة ثابتة؛ فحص freeze في منتصف التسليم.
3. **قدم MotionPath/DrawSVG بعد تحميل الخطوط/تغيّر الحجم**: `invalidateOnRefresh:true` + `ScrollTrigger.refresh()` بعد `document.fonts.ready` وعند تغيير الاتجاه.
4. **`overflow-x:hidden` يكسر الـpins الثابتة**: يُستخدم `clip` على الجذر ويُعاد اختبار التثبيت بعده.
5. **وحدات Lenis velocity** تختلف بالإصدار: معايرة صريحة بالقياس على 1.3.30 المثبّت (clamp + معامل).
6. **أداء الجوال**: 7 مشاهد مثبتة — transform/opacity فقط، `will-change` أثناء التثبيت فقط، اختبار 360px مع CPU throttling؛ إن <50fps تُبسَّط التفاصيل الرسومية لا تُعطَّل الأقسام (سلم تدهور Choreographer §12).
7. **أسماء المحتوى**: لا نشر بقيم placeholder مثل `[رقم واتساب]` — قاعدة grep ما قبل الإطلاق في README.

## خطوات التنفيذ

1. **هيكل وخطوط**: scaffold Vite + `package.json` مثبّت + `index.html` + tokens/base (Frontend).
2. **مشاهد SVG**: تنفيذ عقد svg-scenes (مشهد صبّ مدمج، دفتر، هاتف، طائرة، لابتوب، لودر) داخل index.html.
3. **مواقع المشاريع المصغّرة**: `work-screens/*.html` الأربع + سكربت الالتقاط → `public/images/work-*.webp` (≤200KB، 1120×1900 / 390×1400).
4. **التايملاينز**: `src/scenes/*.js` حسب جداول Choreographer + marquee/cursor/header/progress/form في main.js.
5. **QA + إصلاحات**: وكيل QA مستقل → `REVIEW.md`؛ إصلاح كل fail وإعادة الفحص حتى النجاح.
6. **التوثيق**: `README.md` (تشغيل محلي + نشر GitHub Pages خطوة بخطوة + استبدال المحتوى/اللقطات) — ثم **التوقف وسؤال المستخدم قبل أي push/deploy**.

## ملحق قرارات ما بعد QA (REVIEW.md — انحرافات مقبولة موثقة)

7. **الخدمات = 3 ملاحظات** (موجز المستخدم) تعلو DESIGN §5.5 (خمس خدمات)؛ والكومة **صاعدة** (الجديدة فوق بصريًا) حتى تبقى ميتا الأسعار ظاهرة — انحراف عن choreo §5 (pinned) لصالح sticky + قابلية قراءة.
8. **كشف عنوان الهيرو**: مقنّع موجود في الهيكل لكن العنوان ظاهر من أول إطار (choreo §2 يضع الخروج عند 55% لا دخولًا متأخرًا)؛ يُرسم فقط التسطير بـ scrub عند اكتمال الصبّ. زرّ هيرو واحد (قرار DESIGN §5.2) — حُذف زر «شوف شغلي».
9. **التحبير في السكتش**: طبقتا رصاص/حبر متقاطعتان بدل tween لوني/عرض على خطوط واحدة (الأ revolution البصرية متطابقة؛ الآلية موثقة هنا).
10. **فتح الدفتر/قلب الهاتف**: محاكاة scaleX مسطّحة (قرار #2 أعلاه) بدل rotationY — أسلوب flat top-down.
11. **طيران نموذج التواصل**: MotionPath بنقاط محسوبة وقت الإرسال (لا مسار SVG ثابت) — الاستثناء الزمني #2.
12. **أداء Lighthouse**: قِيس فعليًا (CLI، محاكاة جوال): Performance 68 / A11y 100 / BP 100 / SEO 100، CLS ‏0 — حدّ ≥90 غير محقق تحت محاكاة Moto G على هذا المضيف مع مكدّس GSAP+Lenis المفروض بالموجز؛ التحسينات المطبقة (خطوط ذاتية، كسل تحميل مشاهد الطية، لودر أقصر) موثقة في REVIEW. لم تُقَس على جهاز حقيقي. تُبقي جهات قياس أخرى (Critical CSS المضمن) خيارًا مستقبليًا موثقًا لا منفذًا.
13. **الخطوط**: Alexandria متغير (ملف واحد لكل الأوزان) وIBM Plex Sans Arabic بأوزان 400–700 — استضافة ذاتية عبر `scripts/fetch-fonts.py` (OFL).
