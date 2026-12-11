# بورتفوليو — من أول خط… لموقع شغّال

موقعي الشخصي كمصمم ومطوّر مواقع (عربي RTL بالكامل)، مبني كقصة تمرير واحدة متحركة بالكامل:
مكتب من الأعلى → صبّ شاي → سكتش يتحول إلى موقع → أعمال → خدمات → خطوات على مسار طائرة ورقية → أدوات → تواصل وفوتر.
كل حركة مرتبطة بموضع التمرير (scrubbed) وقابلة للعكس بدقة: نزولًا للأمام، وقوفًا = تجمد في الإطار، صعودًا = رجوع عكسي تام.

التقنية: Vite + JavaScript خام (ES modules) + GSAP ‏3.15.1 (ScrollTrigger، DrawSVG، MotionPath) + Lenis ‏1.3.30 — بدون أي framework أو مكتبة CSS. الخطوط Alexandria وIBM Plex Sans Arabic مستضافة ذاتيًا من `src/fonts/`.

> حالة المحتوى: النصوص والأسعار والمشاريع **placeholders** مقصودة الآن. لا تُنشر قبل استبدالها (قائمة فحص أخيرة في الأسفل).

**الموقع الحي: https://abodzxos946-prog.github.io/portfolio/** (GitHub Pages من فرع `main` — أي دفع جديد لـ`main` يعيد النشر تلقائيًا).

---

## التشغيل محليًا

المتطلبات: Node.js ‏22 أو أحدث.

```bash
npm install
npm run dev        # خادم التطوير (عادة http://localhost:5173)
```

> على Windows إن ظهر خطأ تنفيذ `npm.ps1` (سياسة تنفيذ PowerShell)، استخدم `npm.cmd` بدل `npm` في كل الأوامر.

أوامر أخرى:

```bash
npm run build      # بناء الإنتاج في dist/
npm run preview    # معاينة البناء (http://localhost:4173)
npm run capture    # إعادة توليد لقطات المشاريع من work-screens/ (انظر بالأسفل)
```

فحص الجودة الآلي (يتطلب خادم المعاينة شغالًا في طرفية أخرى):

```bash
npm run build && npm run preview     # الطرفية الأولى
node scripts/qa-check.mjs            # الطرفية الثانية: لقطات + قياسات في shots/ وتقرير shots/qa-report.json
# مقاسات مخصصة: $env:QA_WIDTHS='1440,390' ثم node scripts/qa-check.mjs (PowerShell)
```

Lighthouse (أداء/وصول/أفضل ممارسات/SEO):

```bash
npx lighthouse http://localhost:4173/ --output=json --output-path=shots/lighthouse-cli.json
# على Windows أضف --chrome-path="C:\Program Files\Google\Chrome\Application\chrome.exe" إن لزم
```

---

## استبدال المحتوى (أهم قسم قبل أي نشر)

كل ما سيتغير لاحقًا له مصدر واحد: **`src/content.js`**. عدّل القيم هناك فقط:

| الحقل | ماذا تغيّر | ملحوظة |
|---|---|---|
| `name` | اسمك الظاهر (هيرو، هيدر، فوتر، عنوان المتصفح) | |
| `whatsapp` | رقمك بصيغة دولية بلا `+` أو مسافات (مثال: `2010xxxxxxxx`) | القيمة الحالية `966500000000` رمز placeholder: كل روابط واتساب تبقى **معطّلة قصدًا** حتى تستبدلها (لا تفتح محادثة لرقم وهمي) |
| `khamsat` / `mostaql` | روابط حساباتك على المنصتين | كلمة `#` تعني: يبقى الرابط معطّلًا |
| `services` | أسعار ومواعيد الخدمات الثلاث (`price`/`time`) | |
| `projects[].link` | رابط كل مشروع معروض | `#` = معطّل |

### اسم اللودر (الخط المرسوم بالقلم)

في أول 1.5 ثانية يرسم القلم اسمًا بضربة واحدة. الاسم الحالي مسار مؤقت (`#loaderNamePath` في `index.html`) ونقاطه في `#loaderDotsPath`. لاستبداله باسمك:

1. ارسم اسمك بخط أحادي السماكة كمسار SVG واحد في `viewBox="0 0 600 160"` (خط الأساس `y=104`، الكتابة من اليمين لليسار)، وضع النقاط في مسار النقاط الثاني.
2. الصق قيمتي `d` الجديدتين مكان الحاليتين. لا تعديل آخر — القلم والمزامنة يعملان تلقائيًا.

### لقطات المشاريع

الملفات `public/images/work-{1..4}-{desktop,mobile}.webp` (أبعاد 1120×1900 و390×1400، كل ملف ≤ ‏200KB) قابلة للاستبدال مباشرة بلقطات حقيقية بنفس الأسماء والأبعاد. أو أعد توليدها من صفحات مصغّرة جاهزة للتعديل في `work-screens/`:

```bash
npm run capture   # يحتاج Chrome أو Edge مثبّتًا على الجهاز
```

---

## النشر على GitHub Pages (خطوة بخطوة)

المستودع مُهيّأ أصلًا: `.github/workflows/deploy.yml` يبني المشروع (`npm ci` ← `npm run build`) وينشر `dist/` عبر GitHub Actions، و`vite.config.js` يستخدم `base: './'` ليعمل على مسار فرعي.

> ⚠️ لا تعمل الخطوات 3–5 (الدفع/النشر) إلا بعد مراجعة قائمة الفحص أدناه وبإذن صريح من صاحب المشروع.

1. أنشئ مستودعًا فارغًا على GitHub (بلا README/ترخيص افتراضيين) باسم مثل `portfolio`.
2. من مجلد المشروع اربطه وادفع (المستودع المحلي مهيأ بـ Git):

   ```bash
   git remote add origin https://github.com/<username>/portfolio.git
   git branch -M main
   git push -u origin main
   ```

3. في GitHub: **Settings ← Pages ← Build and deployment ← Source: GitHub Actions**.
4. سيعمل الـ workflow تلقائيًا على الدفعة القادمة لـ `main` (أو يدويًا من تبويب **Actions ← Deploy to GitHub Pages ← Run workflow**).
5. بعد نجاحه يظهر رابط الموقع في صفحة المستودع (About) وعلى صفحة الـ workflow.

تحديثات لاحقة: أي `git push` إلى `main` يعيد النشر تلقائيًا.

---

## قائمة فحص ما قبل الإطلاق (إلزامية)

شغّل هذه الأوامر وتأكد أن النتائج فارغة (أو أنك تعرف قصد كل نتيجة):

```powershell
# 1) لا placeholders ظاهرة في النصوص المنشورة
Select-String -Path src\content.js, index.html -Pattern '\[الاسم\]|\[رقم واتساب\]|\[رابط'
# 2) لا الرقم الوهمي، ولا روابط ميتة "#"
Select-String -Path src\content.js -Pattern '966500000000'
Select-String -Path src\content.js -Pattern ":\s*'#'"
# 3) أسعار/مشاريع حقيقية بدل النماذج المؤقتة (راجع content.js وwork-screens بعينيك)
```

ثم: `npm run build` ناجح + مراجعة سريعة للموقع على مقاس جوال فعلي أو محاكاة (360px).

---

## هيكل المشروع

```
index.html                  كل الأقسام والمشاهد SVG
src/
  content.js                CONFIG — الاسم/واتساب/منصات/أسعار/مشاريع (المصدر الوحيد للتغيير)
  main.js                   Lenis + GSAP، اللودر، الكروم العام، النموذج، الماركي، المؤشر
  scenes/                   تايملاين كل مشهد (hero/sketch/work/services-plane/contact)
  styles/                   tokens ← fonts ← base ← scenes/work/ui (CSS منطقي RTL)
  fonts/                    خطوط woff2 ذاتية الاستضافة (OFL)
work-screens/               صفحات المشاريع المصغّرة المولّدة منها اللقطات
public/images/              لقطات المشاريع webp الجاهزة للاستبدال
scripts/                    capture-work.mjs (لقطات) · qa-check.mjs (فحص) · fetch-fonts.py (خطوط)
docs/                       مواصفات التصميم والمشاهد والكوريغرافيا
DESIGN.md / PLAN.md / REVIEW.md / SKILLS_AUDIT.md   وثائق القرار والمراجعة
```

وثائق ذات صلة: `DESIGN.md` (نظام التصميم) · `PLAN.md` (الخطة وقرارات الانحراف الموثقة) · `docs/scroll-choreography.md` (جداول الحملات الدقيقة) · `docs/svg-scenes.md` (عقد الرسوم) · `REVIEW.md` (نتائج مراجعة الجودة المستقلة وإعادة التحقق).
