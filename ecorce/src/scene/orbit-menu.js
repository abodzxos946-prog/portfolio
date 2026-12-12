// ============================================================
// orbit-menu.js — منيو العطور الدائري (v21)
// حلقة دوّارة لا نهائية من 10 عطور: تقف عند التأشير (يظهر الاسم فقط)،
// والضغط يفتح وضع التفاصيل: الجيران ينزاحون للخارج، خلفية بثيم العطر،
// زخارف جانبية خاصة به، وجسيمات (بتلات/رمل/ثلج...) — والسعر لا يظهر إلا هنا.
// ============================================================
import { FRAGRANCES } from '../data/fragrances.js';

const ROT_SPEED = 9; // درجات بالثانية — دورة كاملة ≈ 40 ثانية

/* ---------- زخارف جانبية SVG لكل ثيم ---------- */
const DECOR = {
  flowers: `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMax slice" fill="none">
    <path d="M40 300 C50 220 30 180 45 120" stroke="#7fa36a" stroke-width="5"/>
    <circle cx="48" cy="105" r="26" fill="#f7f3e4"/><circle cx="48" cy="105" r="11" fill="#e9c46a"/>
    <path d="M120 300 C110 200 140 160 128 90" stroke="#7fa36a" stroke-width="5"/>
    <circle cx="126" cy="76" r="30" fill="#f2e9d8"/><circle cx="126" cy="76" r="13" fill="#e39a2e"/>
    <path d="M78 300 C86 240 68 210 80 160" stroke="#5d8f57" stroke-width="4"/>
    <circle cx="82" cy="148" r="19" fill="#ffffff"/><circle cx="82" cy="148" r="8" fill="#9e1b30"/>
    <path d="M30 250 q40 -18 70 0 q-35 22 -70 0Z" fill="#9dbb8a"/><path d="M110 260 q45 -14 75 4 q-40 20 -75 -4Z" fill="#7fa36a"/></svg>`,
  dunes: `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMax slice" fill="none">
    <circle cx="150" cy="52" r="30" fill="#f7d774"/>
    <path d="M0 210 Q60 160 120 200 T200 190 V300 H0Z" fill="#c47a2b" opacity="0.75"/>
    <path d="M0 250 Q70 205 130 245 T200 240 V300 H0Z" fill="#8a4d16" opacity="0.85"/>
    <path d="M30 285 Q90 250 150 280 T200 275 V300 H0Z" fill="#5e3208"/></svg>`,
  pines: `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMax slice" fill="none">
    <path d="M45 300 L75 170 L105 300Z" fill="#1d3a2e"/><path d="M52 210 L75 120 L98 210Z" fill="#2c5741"/>
    <path d="M60 185 L75 120 L90 185Z" fill="#eef4f6"/>
    <path d="M115 300 L150 140 L185 300Z" fill="#16281f"/><path d="M124 200 L150 105 L176 200Z" fill="#244434"/>
    <path d="M136 165 L150 105 L164 165Z" fill="#eef4f6"/>
    <rect x="0" y="288" width="200" height="12" fill="#eef4f6"/></svg>`,
  waves: `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMax slice" fill="none">
    <circle cx="150" cy="46" r="24" fill="#f7d774"/>
    <path d="M0 200 Q50 165 100 200 T200 200 V300 H0Z" fill="#17707c" opacity="0.8"/>
    <path d="M0 240 Q50 208 100 240 T200 240 V300 H0Z" fill="#0b3d44"/>
    <circle cx="55" cy="150" r="17" fill="#f2e9c9"/><path d="M55 133v34M38 150h34M43 138l24 24M67 138l-24 24" stroke="#e0a44e" stroke-width="3"/></svg>`,
  moon: `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMax slice" fill="none">
    <path d="M140 40a42 42 0 1 0 22 62 34 34 0 1 1 -22 -62Z" fill="#e9d8b8"/>
    <path d="M60 60l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill="#c69a3f"/>
    <path d="M150 130l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#c69a3f"/>
    <path d="M0 260 Q60 220 120 255 T200 250 V300 H0Z" fill="#120a06"/>
    <path d="M30 290 Q90 255 160 285 T200 280 V300 H0Z" fill="#000"/></svg>`,
  vanilla: `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMax slice" fill="none">
    <path d="M70 300 C60 230 85 190 75 130" stroke="#7a3e14" stroke-width="13" stroke-linecap="round"/>
    <path d="M110 300 C120 240 95 200 108 145" stroke="#5e2c0c" stroke-width="11" stroke-linecap="round"/>
    <path d="M150 300 C145 250 165 215 155 170" stroke="#8a4d16" stroke-width="9" stroke-linecap="round"/>
    <circle cx="60" cy="80" r="5" fill="#e9c46a"/><circle cx="140" cy="60" r="4" fill="#e9c46a"/><circle cx="105" cy="105" r="3" fill="#f2d492"/></svg>`,
  leather: `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMax slice" fill="none">
    <path d="M20 290 L100 30 L180 290" stroke="#c69a3f" stroke-width="3" stroke-dasharray="10 8"/>
    <path d="M100 30 L100 290" stroke="#c69a3f" stroke-width="2" opacity="0.6"/>
    <path d="M55 200 L100 120 L145 200" stroke="#e9d8b8" stroke-width="3"/>
    <circle cx="100" cy="235" r="10" fill="#c69a3f"/></svg>`,
  leaves: `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMax slice" fill="none">
    <path d="M45 300 C60 200 35 150 60 70 C95 120 85 210 70 300Z" fill="#3e7a3d"/>
    <path d="M125 300 C115 190 150 140 140 60 C180 120 165 220 150 300Z" fill="#5d8f57"/>
    <path d="M60 70 C65 150 62 220 48 295" stroke="#2c5741" stroke-width="4"/>
    <circle cx="80" cy="120" r="5" fill="#dff0d8"/><circle cx="135" cy="170" r="4" fill="#dff0d8"/></svg>`,
  feathers: `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMax slice" fill="none">
    <ellipse cx="65" cy="110" rx="16" ry="52" fill="#dfe6ec" transform="rotate(-18 65 110)"/>
    <ellipse cx="115" cy="150" rx="13" ry="44" fill="#cfe0ea" transform="rotate(14 115 150)"/>
    <ellipse cx="85" cy="215" rx="17" ry="55" fill="#e9eff4" transform="rotate(-8 85 215)"/>
    <path d="M65 60v90M115 105v85M85 160v105" stroke="#9db8c4" stroke-width="3"/></svg>`,
};

/* ---------- جسيمات الثيم ---------- */
const PARTICLE_CFG = {
  petals: { n: 42, colors: ['#f7f3e4', '#e9a7b8', '#ffffff'], size: [4, 9], vy: [14, 34], shape: 'petal' },
  sand: { n: 90, colors: ['#f2d492', '#c47a2b', '#e9c46a'], size: [1, 2.6], vy: [4, 10], shape: 'dot', drift: -26 },
  snow: { n: 80, colors: ['#ffffff'], size: [1.6, 4], vy: [16, 40], shape: 'dot', sway: true },
  sparkles: { n: 46, colors: ['#e9c46a', '#f2d492', '#ffffff'], size: [2, 5], vy: [-6, 6], shape: 'star' },
  bubbles: { n: 44, colors: ['#bfeef2', '#ffffff'], size: [2, 6], vy: [-22, -8], shape: 'bubble' },
  leaves: { n: 36, colors: ['#8fb573', '#5d8f57', '#c9e2b8'], size: [4, 8], vy: [12, 28], shape: 'petal' },
  feathers: { n: 26, colors: ['#ffffff', '#dfe6ec'], size: [5, 9], vy: [6, 14], shape: 'petal', sway: true },
};

export function initOrbitMenu({ reduced }) {
  const stage = document.querySelector('#orbitStage');
  const ring = document.querySelector('#orbitRing');
  if (!stage || !ring) return;

  const centerImg = document.querySelector('#orbitCenterImg');
  const centerName = document.querySelector('#orbitCenterName');
  const centerLatin = document.querySelector('#orbitCenterLatin');
  const centerBox = document.querySelector('#orbitCenter');
  const specs = document.querySelector('#orbitSpecs');
  const backBtn = document.querySelector('#orbitBack');
  const pCanvas = document.querySelector('#themeParticles');
  const pCtx = pCanvas.getContext('2d');

  const DEFAULT_INDEX = 6; // فانيليا دفء الليل (صورتها ملف nuit-ambre الحالي)
  let angle = 0;
  let hoverIndex = -1;
  let selectedIndex = -1;
  let detailT = 0;
  let inView = false;
  let lastChip = null;

  const chips = FRAGRANCES.map((f, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'orbit-chip';
    btn.setAttribute('aria-label', f.nameAr);
    btn.innerHTML = `<img src="${f.image}" alt="" width="208" height="208" loading="lazy" decoding="async" style="object-position:${f.imgPos}">
      <span class="chip-name">${f.nameAr}</span>`;
    btn.addEventListener('pointerenter', () => setHover(i));
    btn.addEventListener('pointerleave', () => setHover(-1));
    btn.addEventListener('focus', () => setHover(i));
    btn.addEventListener('blur', () => setHover(-1));
    btn.addEventListener('click', () => openDetail(i));
    ring.appendChild(btn);
    return btn;
  });

  function setCenter(i) {
    const f = FRAGRANCES[i];
    if (centerImg.getAttribute('src') !== f.image) centerImg.src = f.image;
    centerImg.style.objectPosition = f.imgPos;
    centerName.textContent = f.nameAr;
    centerLatin.textContent = f.nameLatin;
  }
  setCenter(DEFAULT_INDEX);

  function companion(p) {
    window.dispatchEvent(new CustomEvent('liha:perfume-companion', { detail: p }));
  }

  function setHover(i) {
    if (selectedIndex >= 0) return; // الدوران متوقف أصلًا في وضع التفاصيل
    hoverIndex = i;
    chips.forEach((c, ci) => c.classList.toggle('is-hover', ci === i));
    centerBox.classList.toggle('is-hover', i >= 0);
    if (i >= 0) {
      setCenter(i);
      companion(FRAGRANCES[i]);
    } else {
      setCenter(DEFAULT_INDEX);
    }
  }

  function layout() {
    const rect = stage.getBoundingClientRect();
    const radius = Math.min(rect.width, rect.height) * 0.37;
    const step = (Math.PI * 2) / chips.length;
    chips.forEach((chip, i) => {
      const a = angle * (Math.PI / 180) + i * step;
      const push = i === selectedIndex ? 0 : detailT * 0.42;
      const r = radius * (1 + push);
      const zoom = (i === hoverIndex && detailT < 0.5) ? 1.22 : 1;
      chip.style.transform =
        `translate(-50%, -50%) translate(${(Math.cos(a) * r).toFixed(1)}px, ${(Math.sin(a) * r).toFixed(1)}px) scale(${zoom})`;
      chip.style.opacity = i === selectedIndex ? String(1 - detailT) : String(1 - detailT * 0.55);
      chip.style.visibility = i === selectedIndex && detailT > 0.85 ? 'hidden' : 'visible';
    });
  }

  /* ---------- جسيمات الثيم ---------- */
  let particles = [];
  let particleKind = null;
  function seedParticles(kind) {
    const cfg = PARTICLE_CFG[kind];
    if (!cfg) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    pCanvas.width = stage.clientWidth * dpr;
    pCanvas.height = stage.clientHeight * dpr;
    particles = Array.from({ length: cfg.n }, () => ({
      x: Math.random() * stage.clientWidth,
      y: Math.random() * stage.clientHeight,
      s: cfg.size[0] + Math.random() * (cfg.size[1] - cfg.size[0]),
      vy: cfg.vy[0] + Math.random() * (cfg.vy[1] - cfg.vy[0]),
      drift: cfg.drift ?? 0,
      sway: cfg.sway ? Math.random() * Math.PI * 2 : 0,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 2,
      color: cfg.colors[Math.floor(Math.random() * cfg.colors.length)],
      phase: Math.random() * Math.PI * 2,
    }));
    particleKind = kind;
  }
  function drawParticles(dt, t) {
    if (!particleKind) return;
    const cfg = PARTICLE_CFG[particleKind];
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pCtx.clearRect(0, 0, stage.clientWidth, stage.clientHeight);
    for (const p of particles) {
      p.y += p.vy * dt;
      p.x += ((p.drift || 0) + (p.sway ? Math.sin(t * 1.4 + p.phase) * 16 : 0)) * dt;
      p.rot += p.vr * dt;
      if (p.y > stage.clientHeight + 14) { p.y = -14; p.x = Math.random() * stage.clientWidth; }
      if (p.y < -14) { p.y = stage.clientHeight + 14; p.x = Math.random() * stage.clientWidth; }
      if (p.x < -14) p.x = stage.clientWidth + 14;
      if (p.x > stage.clientWidth + 14) p.x = -14;
      pCtx.save();
      pCtx.translate(p.x, p.y);
      pCtx.rotate(p.rot);
      pCtx.fillStyle = p.color;
      if (cfg.shape === 'petal') {
        pCtx.beginPath(); pCtx.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, Math.PI * 2); pCtx.fill();
      } else if (cfg.shape === 'bubble') {
        pCtx.strokeStyle = p.color; pCtx.lineWidth = 1.4;
        pCtx.beginPath(); pCtx.arc(0, 0, p.s, 0, Math.PI * 2); pCtx.stroke();
      } else if (cfg.shape === 'star') {
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 2 + p.phase));
        pCtx.globalAlpha = tw;
        pCtx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          const rad = k % 2 ? p.s * 0.35 : p.s * 1.5;
          const px = Math.cos(a) * rad; const py = Math.sin(a) * rad;
          k ? pCtx.lineTo(px, py) : pCtx.moveTo(px, py);
        }
        pCtx.closePath(); pCtx.fill();
        pCtx.globalAlpha = 1;
      } else {
        pCtx.beginPath(); pCtx.arc(0, 0, p.s, 0, Math.PI * 2); pCtx.fill();
      }
      pCtx.restore();
    }
  }

  /* ---------- فتح/إغلاق التفاصيل ---------- */
  function openDetail(i) {
    selectedIndex = i;
    lastChip = chips[i];
    const f = FRAGRANCES[i];
    const th = f.theme;
    stage.closest('.collection').classList.add('is-detail');
    stage.style.setProperty('--theme-a', th.from);
    stage.style.setProperty('--theme-b', th.to);
    stage.style.setProperty('--theme-text', th.light ? '#1c1410' : '#faf4e9');
    document.querySelector('#decorLeft').innerHTML = DECOR[th.decor] ?? '';
    document.querySelector('#decorRight').innerHTML = DECOR[th.decor] ?? '';
    setCenter(i);
    companion(f);
    document.querySelector('#specsName').textContent = `${f.nameAr} — ${f.nameLatin}`;
    document.querySelector('#specsNotes').textContent = f.notes;
    document.querySelector('#specsFit').textContent = f.fit;
    document.querySelector('#specsPrice').textContent = `${f.price} ر.س`;
    specs.hidden = false;
    backBtn.hidden = false;
    seedParticles(th.particles);
    if (reduced) drawParticles(0, 0);
    backBtn.focus();
  }

  function closeDetail() {
    if (selectedIndex < 0) return;
    selectedIndex = -1;
    stage.closest('.collection').classList.remove('is-detail');
    stage.style.removeProperty('--theme-a');
    stage.style.removeProperty('--theme-b');
    specs.hidden = true;
    backBtn.hidden = true;
    particleKind = null;
    pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
    setCenter(DEFAULT_INDEX);
    lastChip?.focus?.();
  }

  backBtn.addEventListener('click', closeDetail);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDetail();
  });

  const addBtn = document.querySelector('#specsAddBtn');
  let addTimer = 0;
  addBtn.addEventListener('click', () => {
    const original = 'أضف إلى السلة';
    addBtn.textContent = 'أُضيف إلى السلة ✓';
    addBtn.disabled = true;
    clearTimeout(addTimer);
    addTimer = setTimeout(() => { addBtn.textContent = original; addBtn.disabled = false; }, 1800);
  });

  /* ---------- الحلقة الرئيسية ---------- */
  new IntersectionObserver((entries) => { inView = entries[0].isIntersecting; }, { threshold: 0.05 })
    .observe(stage);

  layout();
  window.addEventListener('resize', () => {
    layout();
    if (particleKind) seedParticles(particleKind);
  });

  let lastT = performance.now();
  (function frame(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const targetDetail = selectedIndex >= 0 ? 1 : 0;
    const prevDetail = detailT;
    detailT += (targetDetail - detailT) * (reduced ? 1 : 1 - Math.exp(-7 * dt));
    if (!reduced && inView && hoverIndex < 0 && selectedIndex < 0) {
      angle = (angle + dt * ROT_SPEED) % 360;
    }
    if (inView || Math.abs(detailT - prevDetail) > 0.001) layout();
    if (inView && selectedIndex >= 0 && !reduced) drawParticles(dt, now / 1000);
    requestAnimationFrame(frame);
  })(lastT);
}
