# IMAGE_MANIFEST — صور «لِحَاء» (Demo محلي، Pexels مرخّص تجاريًا موثّقًا)

> كل صورة فُحصت بصريًا في مونتاجين (`shots/img-montage*.jpg`) قبل الدمج.
> **تحديث v21:** العطور العشرة تعيد استخدام هذه الملفات الستة عشر بقصّات مختلفة (`imgPos` في `src/data/fragrances.js` لكل عطر) — نفس الصورة قد تخدم عطرين بقصّتين مختلفتين موثّقتين في بيانات العطور.
> الزجاجة البطل ثلاثية الأبعاد إجرائية (Three.js) وليست صورة — الصور التالية للسيكشنات المحيطة.

| الملف | الاستخدام | مصدر Pexels ID | الحالة |
|---|---|---|---|
| `public/images/bottle-fallback.webp` | صورة احتياطية عند غياب WebGL | 15574229 (زجاجة فارغة الملصق) | Verified (visual) |
| `public/images/detail/bottle-wood.webp` | صورة سيكشن التوقيع | 15096784 | Verified |
| `public/images/collection/oud-fume.webp` | كرت دخان العود | 32630380 | Verified |
| `public/images/collection/nuit-ambre.webp` | كرت ليل العنبر | 4735929 | Verified |
| `public/images/collection/fleur-oranger.webp` | كرت زهر البرتقال | 16266295 | Verified |
| `public/images/collection/santal-noir.webp` | كرت صندل أسود | 29611647 | Verified |
| `public/images/collection/vanille-fumee.webp` | كرت فانيليا مدخنة | 264819 | Verified |
| `public/images/collection/mandarine-givre.webp` | كرت يوسفي متجمد | 10924522 | Verified |
| `public/images/atelier/wood.webp` | لوحة الأتيليه | 1666405 | Verified |
| `public/images/notes/polaroid-a.webp` | بولارويد النوتات أ (رجل — v23) | 8929305 | Verified |
| `public/images/notes/polaroid-b.webp` | بولارويد النوتات ب (رجل — v23) | 4925760 | Verified |
| `public/images/gallery/worn-1..5.webp` | معرض الحملة (5 رجال — v23) | 31589335 / 37679581 / 39915457 / 17960004 / 29204802 | Verified |

تحميل المصدر والأبعاد ونسخ WebP عبر `scripts/source-images.py` (curl + Pillow؛ تعيينات موثّقة في الملف نفسه).
