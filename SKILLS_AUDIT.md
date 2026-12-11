# SKILLS_AUDIT — تدقيق المهارات (Step 0)

القاعدة: لا كود قبل وجود هذا الملف. تاريخ كتابته: قبل أي ملف كود في المشروع.

## كل المهارات المتاحة (17)

| # | Skill | ماذا تفعل | يُستخدم؟ | أين ولماذا بالضبط |
|---|-------|-----------|----------|-------------------|
| 1 | `design` | مهارة موحّدة: brand + tokens + UI + logo/CIP/slides/banners/icons عبر سكربتات Python (Gemini/MuAPI/Atlas) | **جزئيًا** | Routing فقط: حوّلنا لاستخدام `brand` و`design-system` كمصدر مفاهيم. **رفضنا**: سكربتات الشعار/CIP/icon (لا مفاتيح API، ولا شعار مطلوب)، وفرضها Tailwind/shadcn (الموجز يمنع أي framework) |
| 2 | `design-system` |_tokens ثلاثية الطبقات (primitive→semantic→component)، مواصفات مكونات، جداول typography/spacing | **نعم** | `DESIGN.md`: طبقات tokens للمشروع (Paper/Ink/Tea/Graphite + تدرجاتها)؛ CSS variables في `src/styles/*.css`؛ مواصفات حالات الأزرار والملاحظات والأجهزة في DESIGN.md |
| 3 | `brand` | صوت العلامة، رسائل، اتساق بصري، أدوات مزامنة tokens | **نعم (مفاهيم)** | `DESIGN.md` قسم الصوت: عربي فصيح بسيط بلا حشو (قائمة الممنوعات في الموجز)، اتساق اللوحة/الخطين. سكربتات المزامنة: لا (لا يوجد brand-guidelines قديم يُزامَن) |
| 4 | `design-taste-frontend` | بناء صفحات احترافية: قسم لكل شاشة، حواف متساوية، تفاعلات hover دقيقة، نسخ صريحة بلا زخرفة، قوائم فحص أداء/وصول | **جزئيًا — مع تعارض موثّق** | مطبّق: قسم/شاشة، حواف المحتوى المتساوية، hover/press micro-interactions، منع الإحصاءات المزيفة/الكابشن تحت الصور، فحص الأداء والوصول في `REVIEW.md`. **مرفوض بالكامل** (الموجز يعلو عليها): (أ) منع الحركة المرتبطة بالتمرير وparallax والتثبيت — الموجز يفرض عكسه حرفيًا (scrubbed pinned story)؛ (ب) نظام dealing (palettes/heroes من سكربتاته) — اللوحة والخطوط والتخطيط مفروضة في الموجز؛ (ج) بوابة `gate.mjs` — غير متوافقة مع مكدّس Vite+GSAP+RTL pinned، استُبدلت بفحوص Browser+Lighthouse في REVIEW.md |
| 5 | `ui-ux-pro-max` | ذكاء UI/UX قابل للبحث: أنماط، ألوان، typography، إرشادات UX، presets لـ GSAP، قواعد RTL | **نعم** | شغّلنا فعليًا (نتائج موثّقة في الأسفل): `--design-system` (variance 8/motion 9/density 3)، GSAP domain «scroll pinned scrub reveal»، style+RTL. مطبّق: أولويات 1–3 (وصول 4.5:1، لمس ≥44px، أداء CLS<0.1، reduced-motion بحالة نهائية ثابتة)، GSAP Result 1 (scrub 0.5–1.5 + pin + `ScrollTrigger.refresh()` + `matchMedia`)، قائمة pre-delivery في REVIEW.md. **مرفوض**: لوحته المقترحة (accent أزرق #2563EB) وBrutalism بحواف حادة/transitions فورية — لوحة الموجز (ورق/شاي/حبر) تعلو. بحث RTL-style أعاد **0 نتائج** — fallback مُعلَن: إرشادات الموجز نفسه (RTL كامل، logical properties) |
| 6 | `ui-styling` | shadcn/ui + Tailwind: مكونات جاهزة، أنماط وصول (Radix)، responsive mobile-first | **جزئيًا (مبادئ فقط)** | مطبّق المبدأ: mobile-first في CSS، فوكس مرئي، labels ظاهرة، تنقّل بلوحة المفاتيح. **مرفوض المكدّس**: Tailwind/shadcn/React — الموجز: «No React, no CSS framework» |
| 7 | `browser` | متصفح داخل التطبيق: فتح صفحات، snapshot، screenshots، console/network، Lighthouse، قياس أداء | **نعم** | QA: تشغيل `vite preview`، لقطات عند 360/390/430/768/1024/1440/1920، فحص console خالٍ من الأخطاء، Lighthouse (Performance/A11y/Best Practices/SEO)، اختبار forward/freeze/reverse بالتمرير البرمجي. النتائج في `REVIEW.md` |
| 8 | `craft-anything` | تحقيق في البرمجيات المشحونة (binaries/bundles) + أداة `assets_image_generate` (fal.ai Nano Banana) | **لا** | موضوعه التحقيقي لا ينطبق (لا binary). توليد الصور: **قرار موثّق بعدم الاستخدام للأجسام المتحركة** (الموجز نفسه: SVG فقط لكل ما يتحرك). للنسيج: الموجز يحدّد «SVG noise ≤0.05» — أخف وأنظف من صورة مولّدة. لخلفيات المشاريع: HTML مصمّم يُصيَّر لقطةً (نص عربي حاد وقابل للاستبدال، بينما الصور المولّدة تشوّه النص العربي). لذلك: لا استخدام فعلي |
| 9 | `banner-design` | تصميم بنرات إعلانية/سوشيال بأحجام منصات محددة وتصدير PNG | **لا** | لا بنرات في الموجز. مبادئه العامة (خطان كحد أقصى، CTA واحد ≥44px) متوافقة أصلًا مع الموجز لكن بلا حاجة للتفعيل |
| 10 | `caveman` | وضع صوت مختصر جدًا standalone | **لا** | يتعارض مع «Do NOT save tokens/effort» ومتطلبات توثيق كاملة (DESIGN/PLAN/REVIEW/README) |
| 11 | `ffmpeg-skill` | تحرير صوت/فيديو بـ FFmpeg محليًا | **لا** | لا ملفات وسائط في الموجز |
| 12 | `hyperframes` | تحويل HTML إلى فيديو بـ timelines حتمية (seek frame-by-frame) | **لا (كأداة)** | المشروع موقع ويب تفاعلي لا فيديو. ملحوظة مبدأ فقط: فلسفته «كل شيء دالة في زمن التايملاين» توازي قاعدة الموجز الذهبية scrubbed — لكن بلا تثبيت ولا استخدام |
| 13 | `hyperframes-cli` | أوامر CLI لـ HyperFrames (scaffold/check/render) | **لا** | تابع للأداة السابقة؛ لا فيديو. لم تُقرأ SKILL.md كاملة لغياب الحاجة |
| 14 | `hyperframes-registry` | مكتبة Blocks جاهزة لفيديوهات HyperFrames | **لا** | نفس سبب 12–13. لم تُقرأ كاملة لغياب الحاجة |
| 15 | `opencode` | أسئلة عن OpenCode نفسه (إعدادات، SDK، مشاكل) | **لا** | المشروع موقع مستقل لا علاقة له بإعداد OpenCode |
| 16 | `report` | تجميع تشخيصات ونشر issue عن OpenCode على GitHub | **لا** | لا bug في OpenCode للإبلاغ عنه |
| 17 | `slides` | عروض HTML بـ Chart.js وdesign tokens | **لا** | لا عرض تقديمي في الموجز (مكوّنات design-system الخاصة بالسلايدات مستبعدة لنفس السبب) |

## الخرائط المطلوبة في الموجز → المهارات ذات الصلة

| حاجة الموجز | Skill | القرار |
|---|---|---|
| design | `design` + `design-system` + `brand` | tokens ثلاثية الطبقات + صوت + لوحة الموجز تعلو أي اقتراح DB |
| frontend | `ui-styling` (مبادئ) | vanilla CSS بلا framework — مكدس المهارة مرفوض بالموجز |
| animation | `ui-ux-pro-max` (GSAP domain) | Result 1 يدعم scrub+pin+refresh+matchMedia؛ تحذيره «لا تثبّت أكثر من 1–2 قسم» يُرفَض صراحةً لأن الموجز يفرض 6 مشاهد مثبتة — التخفيف: scrub smoothing وrefresh وrecomposition للموبايل |
| SVG | `design` (قسم Icon مرجعيًا) | SVG مرسوم يدويًا بمستويات قابلة للتحريك؛ لا سكربت Gemini (لا مفتاح) |
| image generation | `craft-anything` + أداة `experimental_image_generate` | قُرئتا وقُرّر عدم الاستخدام (انظر #8)؛ المشاريع HTML→WebP |
| performance | `ui-ux-pro-max` أولوية 3 + `design-taste-frontend` checklist | WebP، أبعاد محجوزة (CLS)، transform/opacity فقط، تحقق Lighthouse |
| accessibility | `ui-ux-pro-max` أولوية 1 + `ui-styling` | 4.5:1، فوكس مرئي، بديل نصي، reduced-motion |
| testing | `browser` | لا skill اختبار مخصصة — فحص يدوي+برمجي موثّق في REVIEW.md (لا اختبارات وحدة مضافة بلا فائدة) |
| git / deployment | **لا توجد skill** | فجوة: يُنفَّذ بمعرفة Git/GitHub Actions القياسية (repo + workflow لـ GitHub Pages)، ولا نشر دون سؤال المستخدم |

## أدلة تنفيذ بحث ui-ux-pro-max

- `--design-system -p Portfolio --variance 8 --motion 9 --density 3`: اقترح Brutalism بلوحة أحادية+أزرق — **رُفضت اللوحة** (ألوان الموجز مفروضة)، وقُبلت روح التباين الحاد والاتساع (density 3).
- GSAP domain: *Scroll Reveal / Complex / scrub* بواحدة من صيغته: `gsap.timeline({scrollTrigger:{trigger, start:'top top', end:'+=150%', scrub:1, pin:true}})` + `ScrollTrigger.refresh()` بعد تحميل الخطوط/الصور + `matchMedia('(prefers-reduced-motion: reduce)')` — هذا هو نمط كل مشهد في PLAN.md (مع scrub ≈0.6 كما يطلب الموجز).
- Style + `--rtl=full`: **0 نتائج** (أعيد بحثًا واحدًا أضيقًا فبقي فارغًا) → fallback مُعلَن: مواصفات الموجز (RTL كامل + logical properties).

## تعارضات معلنة (الموجز يعلو على المهارات)

1. `design-taste-frontend` و`ui-ux-pro-max` يحذّران من كثرة التثبيت/الحركة بالتمرير — الموجز يفرضهما كجوهر المنتج. الحل: تنفيذ دقيق (scrub متناسق، refresh، matchMedia للجوال، reduced-motion بحالة نهائية).
2. `ui-styling`/`design` يفترضان Tailwind وشادكن/سكربتات توليد — الموجز: vanilla بلا framework ولا React. الحل: مبادئ فقط.
3. اقتراحات لوحات/خطوط من قواعد البيانات — الموجز يحدد: Paper `#F4F0E8`، Ink `#121212`، Tea `#C8691C`، Graphite `#8A8780`، خطّا Alexandria وIBM Plex Sans Arabic. الحل: لوحات المهارات مرجعية لا ملزمة.
