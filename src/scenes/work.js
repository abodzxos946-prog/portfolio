// Sec4 — الأعمال المختارة ×4 (كل لوحة pinned مستقلة ≈170%vh، scrubbed)
// دخول متناوب الاتجاهات · تمرير اللقطات داخل الأجهزة متزامنًا · رقم عملاق parallax ·
// كشف نصي مقنّع سطرًا سطرًا · خروج بنفس اتجاه الدخول. العودة عكسيًا تمامًا.

function wrapMaskLines(root) {
  const targets = root.querySelectorAll('.work-info > *');
  targets.forEach((el) => {
    const mask = document.createElement('span');
    mask.className = 'mask-line';
    const inner = document.createElement('span');
    inner.className = 'mask-line-inner';
    el.parentNode.insertBefore(mask, el);
    inner.appendChild(el);
    mask.appendChild(inner);
  });
  return root.querySelectorAll('.mask-line-inner');
}

export async function initWork(ctx) {
  const { gsap, ScrollTrigger, reduced } = ctx;
  const panels = document.querySelectorAll('[data-project-panel]');
  if (!panels.length) return;

  // v30: لوحة واحدة لكل إطار — إنشاء خمسة تايملاينات دفعة واحدة يحجب مؤقّت
  // سقف اللودر على الأجهزة البطيئة (قياس قبول 1/5)؛ الفاصل يبقي الكشف في ميعاده.
  for (const panel of panels) {
    const odd = panel.dataset.side === 'odd';
    const laptop = panel.querySelector('.device-laptop');
    const phone = panel.querySelector('.device-phone');
    const num = panel.querySelector('.work-num');
    const info = panel.querySelector('.work-info');
    const shots = panel.querySelectorAll('.shot-img');
    const viewports = panel.querySelectorAll('.shot-viewport');

    if (reduced) {
      // الحالة النهائية الثابتة: الأجهزة ظاهرة والمعلومات مقروءة واللقطات من الأعلى
      gsap.set([laptop, phone, info, num], { clearProps: 'transform,opacity' });
      wrapMaskLines(panel);
      gsap.set(panel.querySelectorAll('.mask-line-inner'), { yPercent: 0 });
      continue;
    }

    const lines = wrapMaskLines(panel);

    // من أي جهة يدخل كل جهاز (فيزيائيًا): الفردي لابتوب من اليمين وهاتف من اليسار، والعكس للزوجي
    // على الجوال مسافات دخول أقصر (إعادة تركيب لا تصغير)
    const laptopFromX = () => {
      const d = window.innerWidth < 768 ? window.innerWidth * 0.14 : window.innerWidth * 0.42;
      return odd ? d : -d;
    };
    const phoneFromX = () => {
      const d = window.innerWidth < 768 ? window.innerWidth * 0.12 : window.innerWidth * 0.3;
      return odd ? -d : d;
    };

    const scrollDist = (img, vp) => () => {
      const imgH = img.getBoundingClientRect().height || img.offsetHeight;
      const vpH = vp.clientHeight;
      return Math.max(0, imgH - vpH);
    };

    // الروابط غير مرئية خارج نافذة اللوحة — تُعطَّل عن التبويب حتى لا تُركَّز خفية
    info.inert = true;

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: panel,
        start: 'top top',
        end: () => (window.innerWidth < 768 ? '+=120%' : '+=150%'),
        scrub: 0.6,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        refreshPriority: 70,
        onToggle: (self) => {
          panel.classList.toggle('is-animating', self.isActive);
          info.inert = !self.isActive;
        },
      },
    });

    // الرقم العملاق يتحرك أبطأ من المحتوى (parallax) عبر المشهد كله
    tl.fromTo(num, { yPercent: -10 }, { yPercent: 10, duration: 10 }, 0);

    // الدخول (0–22%)
    tl.fromTo(laptop, { x: laptopFromX(), opacity: 0 }, { x: 0, opacity: 1, duration: 2.2 }, 0);
    tl.fromTo(phone, { x: phoneFromX(), opacity: 0 }, { x: 0, opacity: 1, duration: 2.2 }, 0.35);
    const lineOffsets = [0, 0.18, 0.45, 0.7];
    lines.forEach((line, i) => {
      tl.fromTo(line, { yPercent: 115 }, { yPercent: 0, duration: 0.9 }, 0.7 + (lineOffsets[i] ?? i * 0.35));
    });

    // تمرير لقطات الشاشة داخل الجهازين متزامنًا، الهاتف متأخرًا قليلًا عن اللابتوب
    shots.forEach((img, i) => {
      const vp = viewports[i];
      const isPhone = i === 1;
      tl.fromTo(img, { y: 0 }, { y: () => -scrollDist(img, vp)(), duration: isPhone ? 4.7 : 5.2 }, isPhone ? 3.0 : 2.4);
    });

    // الخروج بنفس اتجاه الدخول (84–100%)
    tl.to(laptop, { x: laptopFromX(), opacity: 0, duration: 1.6 }, 8.4);
    tl.to(phone, { x: phoneFromX(), opacity: 0, duration: 1.6 }, 8.55);
    tl.to(info, { opacity: 0, duration: 0.8 }, 8.6);

    // إعادة حساب مسافات التمرير بعد تحميل كل لقطة
    shots.forEach((img) => {
      if (!img.complete) img.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    });

    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
}
