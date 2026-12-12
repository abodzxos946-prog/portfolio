// ============================================================
// bench.js — طاولة العطور التفاعلية (مفهوم Forge HQ Hero)
// لوحة صورة (bench) عليها عطور مقصوصة في مواضع knolling دقيقة؛
// اختيار «مزاج» (تاب) يرفع عطوره ويُخفت البقية، والنقر على عطر يبدّله في العدة،
// والدوك أسفلها يعرض العدة مع عدّاد متدحرج وزر إضافة للحقيبة.
// ============================================================
import { FRAGRANCES, TABS } from '../data/fragrances.js';

const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  moon: '<path d="M20 13.5A8.5 8.5 0 1 1 10.5 4 6.5 6.5 0 0 0 20 13.5Z"/>',
  leaf: '<path d="M5 19C5 10 11 4 20 4c0 9-6 15-15 15Z"/><path d="M5 19c3-6 7-9 11-11"/>',
  flower: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M19.1 4.9l-2.8 2.8M7.7 16.3l-2.8 2.8"/>',
};

export function initBench({ gsap, reduced, finePointer }) {
  const bench = document.querySelector('#bench');
  const picker = document.querySelector('#picker');
  const dockList = document.querySelector('#kitList');
  const countNum = document.querySelector('#kitCountNum');
  const countWord = document.querySelector('#kitCountWord');
  const moodEl = document.querySelector('#kitMood');
  const announcer = document.querySelector('#kitAnnouncer');
  const addBtn = document.querySelector('#kitAddBtn');
  if (!bench || !picker || !dockList) return;

  const byId = new Map(FRAGRANCES.map((f) => [f.id, f]));
  let activeTab = TABS[0];
  let kit = new Set(activeTab.kit);

  /* ---------- عناصر الطاولة ---------- */
  const itemEls = new Map();
  for (const f of FRAGRANCES) {
    const [x, y, w, h] = f.bench;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bench-item';
    btn.dataset.id = f.id;
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', `${f.name} — ${f.family}`);
    Object.assign(btn.style, { left: `${x}%`, top: `${y}%`, inlineSize: `${w}%`, blockSize: `${h}%` });
    btn.innerHTML = `
      <img src="${f.image}" alt="" width="400" height="400" loading="lazy" decoding="async" draggable="false" style="object-position:${f.imgPos}">
      <span class="item-tag"><span class="tag-badge" aria-hidden="true">+</span>${f.name}<span class="tag-badge" hidden></span></span>`;
    bench.appendChild(btn);
    itemEls.set(f.id, btn);

    btn.addEventListener('pointerenter', () => btn.classList.add('is-active'));
    btn.addEventListener('pointerleave', () => btn.classList.remove('is-active'));
    btn.addEventListener('focus', () => btn.classList.add('is-active'));
    btn.addEventListener('blur', () => btn.classList.remove('is-active'));
    btn.addEventListener('click', () => toggleKit(f.id));
  }

  /* ---------- منتقي المزاجات ---------- */
  const tabBtns = TABS.map((tab) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'picker-tab';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(tab.id === activeTab.id));
    btn.tabIndex = tab.id === activeTab.id ? 0 : -1;
    btn.dataset.tab = tab.id;
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">${ICONS[tab.icon] ?? ''}</svg><span>${tab.label}</span>`;
    btn.addEventListener('click', () => pickTab(tab));
    picker.appendChild(btn);
    return btn;
  });

  function paintPickerPill() {
    picker.querySelectorAll('.picker-pill').forEach((p) => p.remove());
    const activeBtn = tabBtns.find((b) => b.dataset.tab === activeTab.id);
    if (!activeBtn) return;
    const pill = document.createElement('span');
    pill.className = 'picker-pill';
    pill.setAttribute('aria-hidden', 'true');
    activeBtn.prepend(pill);
    if (!reduced) {
      gsap.fromTo(pill, { opacity: 0.4 }, { opacity: 1, duration: 0.25, ease: 'power2.out' });
    }
  }

  picker.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = TABS.findIndex((t) => t.id === activeTab.id);
    const next = TABS[(i + step + TABS.length) % TABS.length];
    pickTab(next);
    tabBtns[TABS.indexOf(next)]?.focus();
  });

  function pickTab(tab) {
    activeTab = tab;
    kit = new Set(tab.kit);
    tabBtns.forEach((b) => {
      const on = b.dataset.tab === tab.id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    paintPickerPill();
    // العنوان يتبدل بثلاثة أسطر (الأخير بلون التمييز) بحركة انزلاق مقنّعة
    const lines = tab.title;
    [lines[0], lines[1], lines[2]].forEach((text, i) => {
      const el = document.querySelector(`#titleLine${i + 1}`);
      if (!el || el.textContent === text) return;
      if (reduced) { el.textContent = text; return; }
      gsap.to(el, {
        yPercent: -108, duration: 0.28, ease: 'power3.in', delay: i * 0.06,
        onComplete: () => {
          el.textContent = text;
          gsap.fromTo(el, { yPercent: 108 }, { yPercent: 0, duration: 0.55, ease: 'power3.out', delay: i * 0.06 });
        },
      });
    });
    render();
  }

  /* ---------- العدة (Kit) ---------- */
  function toggleKit(id) {
    kit.has(id) ? kit.delete(id) : kit.add(id);
    render();
  }

  function render() {
    const isCustom = kit.size !== activeTab.kit.length ||
      activeTab.kit.some((id) => !kit.has(id));
    bench.classList.toggle('is-dimmed', activeTab.id !== 'all' && kit.size >= 0);
    itemEls.forEach((el, id) => {
      const inKit = kit.has(id);
      el.classList.toggle('is-lifted', inKit);
      el.classList.toggle('is-dimmed-item', !inKit && activeTab.id !== 'all');
      el.setAttribute('aria-pressed', String(inKit));
      const badge = el.querySelector('.tag-badge');
      if (badge) badge.textContent = inKit ? '✓' : '+';
    });
    countNum.textContent = String(kit.size);
    countWord.textContent = kit.size === 1 ? 'perfume' : 'perfumes';
    moodEl.textContent = activeTab.id === 'all'
      ? (isCustom ? 'Your picks' : 'All perfumes')
      : (isCustom ? 'Customised' : activeTab.label);
    announcer.textContent = `${kit.size} perfumes in your kit`;

    dockList.innerHTML = '';
    if (!kit.size) {
      const li = document.createElement('li');
      li.className = 'kit-empty';
      li.textContent = 'Tap bottles on the bench to build a kit.';
      dockList.appendChild(li);
    } else {
      for (const id of kit) {
        const f = byId.get(id);
        const li = document.createElement('li');
        li.innerHTML = `<button type="button" class="kit-chip" aria-label="Remove ${f.name}" title="${f.name}">
          <img src="${f.image}" alt="" width="52" height="52" loading="lazy" decoding="async" style="object-position:${f.imgPos}">
          <span class="chip-x" aria-hidden="true">×</span></button>`;
        li.querySelector('button').addEventListener('click', () => toggleKit(id));
        dockList.appendChild(li);
        if (!reduced) gsap.from(li, { scale: 0.5, opacity: 0, duration: 0.3, ease: 'back.out(2)' });
      }
    }
    addBtn.disabled = kit.size === 0;
  }

  addBtn.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('syilva:add-kit', { detail: [...kit] }));
    const original = addBtn.innerHTML;
    addBtn.innerHTML = 'Added ✓';
    setTimeout(() => { addBtn.innerHTML = original; }, 1800);
  });

  /* ---------- مصباح الطاولة يتبع المؤشر (CSS vars فقط) ---------- */
  if (finePointer && !reduced) {
    let raf = 0;
    bench.addEventListener('pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = bench.getBoundingClientRect();
        bench.style.setProperty('--lx', String(((e.clientX - r.left) / r.width) * 100));
        bench.style.setProperty('--ly', String(((e.clientY - r.top) / r.height) * 100));
      });
    });
    bench.addEventListener('pointerleave', () => {
      bench.style.setProperty('--lx', '22');
      bench.style.setProperty('--ly', '12');
    });
  }

  paintPickerPill();
  render();
}
