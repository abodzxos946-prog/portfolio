// ============================================================
// coverflow.js — كاروسيل العطور المنحني (Coverflow)
// منطق مُكيَّف من مواصفة المرجع (حلقة مغلقة بلا كلونات، انحراف کسري، سحب برمي):
// δόση الانحناء والعمق يتصاعدان بـ ramp (distance^0.56) فيبقى البعيد مقروءًا،
// والخفيف يتلاشى قرب نصف اللفة حتى لا تُرى قفزة الانتقال.
// إضافة الموقع: تقدّم تلقائي بطيء يتوقف عند التأشير/السحب/التركيز،
// والسعر لا يظهر إلا بعد ضغط الكرت المتمركز (طلب المالك).
// ============================================================
import { FRAGRANCES } from '../data/fragrances.js';

const ROTATE = 44;
const DEPTH = 0.6;
const FALLOFF = 0.56;
const FADE = 0.1;
const GAP = 0.05;
const AUTO_MS = 4200;

export function initCoverflow({ reduced }) {
  const frame = document.querySelector('#cfFrame');
  const track = document.querySelector('#cfTrack');
  if (!frame || !track) return;
  const count = FRAGRANCES.length;

  const titleEl = document.querySelector('#cfTitle');
  const subEl = document.querySelector('#cfSub');
  const metaEl = document.querySelector('#cfMeta');
  const addBtn = document.querySelector('#cfAddBtn');
  const dotsBox = document.querySelector('#cfDots');

  const cards = FRAGRANCES.map((f) => {
    const fig = document.createElement('figure');
    fig.className = 'cf-card';
    fig.setAttribute('role', 'group');
    fig.setAttribute('aria-roledescription', 'slide');
    fig.setAttribute('aria-label', f.name);
    fig.innerHTML = `<img src="${f.image}" alt="${f.name}" width="640" height="640" loading="lazy" decoding="async" draggable="false" style="object-position:${f.imgPos}">`;
    track.appendChild(fig);
    return fig;
  });

  let revealedPrice = false;

  function paintCaption(idx) {
    const f = FRAGRANCES[idx];
    titleEl.textContent = f.name;
    subEl.textContent = f.family;
    metaEl.innerHTML = `
      <div><dt>Notes</dt><dd>${f.notes}</dd></div>
      <div><dt>Perfect for</dt><dd>${f.fit}</dd></div>
      ${revealedPrice ? `<div><dt>Price</dt><dd>${f.price} SAR</dd></div>` : ''}`;
    addBtn.hidden = !revealedPrice;
    addBtn.textContent = revealedPrice ? `Add to bag — ${f.price} SAR` : '';
    document.querySelectorAll('.cf-dot').forEach((d, i) => {
      d.classList.toggle('is-active', i === idx);
      d.setAttribute('aria-current', String(i === idx));
    });
  }

  const dots = FRAGRANCES.map((f, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cf-dot';
    b.setAttribute('aria-label', `Go to ${f.name}`);
    b.addEventListener('click', () => { revealedPrice = false; goTo(i); });
    dotsBox.appendChild(b);
    return b;
  });
  void dots;

  let pos = 0;
  let target = 0;
  let width = 0;
  let raf = null;
  let drag = null;
  let movedPx = 0;
  let selected = 0;
  let hoverPause = false;
  let inView = false;
  let autoTimer = 0;

  const indexAt = (p) => ((Math.round(p) % count) + count) % count;

  function measure() {
    width = cards[0]?.offsetWidth || 0;
    paint();
  }

  function paint() {
    if (!width) return;
    const pitch = width * (1 + GAP);
    cards.forEach((card, index) => {
      let offset = index - pos;
      offset = ((offset % count) + count) % count;
      if (offset > count / 2) offset -= count;
      const distance = Math.abs(offset);
      const ramp = Math.pow(distance, FALLOFF);
      const tilt = Math.min(ROTATE * ramp, 82) * Math.sign(offset);
      card.style.transform =
        `translateX(calc(-50% + ${offset * pitch}px)) ` +
        `translateZ(${-DEPTH * width * ramp}px) rotateY(${-tilt}deg)`;
      const edge = Math.min(1, Math.max(0, count / 2 - distance));
      card.style.opacity = String(Math.max(0, 1 - FADE * distance) * edge);
      card.style.zIndex = String(100 - Math.round(distance));
    });
  }

  function settle(next) {
    if (raf !== null) cancelAnimationFrame(raf);
    target = next;
    const idx = indexAt(next);
    if (idx !== selected) {
      selected = idx;
      paintCaption(idx);
    }
    const step = () => {
      const remaining = target - pos;
      if (Math.abs(remaining) < 0.0004) {
        pos = target;
        paint();
        raf = null;
        return;
      }
      pos += remaining * 0.16;
      paint();
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  function goTo(i) {
    const next = i + Math.round((target - i) / count) * count;
    settle(next);
    restartAuto();
  }
  function nudge(by) {
    settle(Math.round(target) + by);
    restartAuto();
  }

  function restartAuto() {
    clearTimeout(autoTimer);
    if (reduced || hoverPause || drag) return;
    autoTimer = setTimeout(() => {
      if (!hoverPause && !drag && inView) {
        settle(Math.round(target) + 1);
        autoTimer = setTimeout(() => restartAuto(), AUTO_MS);
      }
    }, AUTO_MS);
  }

  frame.addEventListener('pointerdown', (e) => {
    if (raf !== null) { cancelAnimationFrame(raf); raf = null; }
    frame.setPointerCapture(e.pointerId);
    target = pos;
    drag = { id: e.pointerId, x: e.clientX, pos, v: 0, t: performance.now() };
    movedPx = 0;
    clearTimeout(autoTimer);
  });
  frame.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const pitch = width * (1 + GAP);
    if (!pitch) return;
    const prev = pos;
    pos = drag.pos - (e.clientX - drag.x) / pitch;
    movedPx = Math.abs(e.clientX - drag.x);
    const now = performance.now();
    drag.v = ((pos - prev) / Math.max(now - drag.t, 1)) * 1000;
    drag.t = now;
    const idx = indexAt(pos);
    if (idx !== selected) { selected = idx; paintCaption(idx); }
    paint();
  });
  const endDrag = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const carried = Math.max(-2, Math.min(2, drag.v * 0.18));
    drag = null;
    settle(Math.round(pos + carried));
    restartAuto();
  };
  frame.addEventListener('pointerup', endDrag);
  frame.addEventListener('pointercancel', endDrag);

  frame.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      revealedPrice = false;
      nudge(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  frame.addEventListener('pointerenter', () => { hoverPause = true; clearTimeout(autoTimer); });
  frame.addEventListener('pointerleave', () => { hoverPause = false; restartAuto(); });
  frame.addEventListener('focusin', () => { hoverPause = true; clearTimeout(autoTimer); });
  frame.addEventListener('focusout', () => { hoverPause = false; restartAuto(); });

  track.addEventListener('click', (e) => {
    const card = e.target.closest('.cf-card');
    if (!card || movedPx > 8) return;
    const i = cards.indexOf(card);
    if (i === selected) {
      revealedPrice = true;
      paintCaption(selected);
    } else {
      revealedPrice = false;
      goTo(i);
    }
  });

  document.querySelector('#cfPrev')?.addEventListener('click', () => { revealedPrice = false; nudge(-1); });
  document.querySelector('#cfNext')?.addEventListener('click', () => { revealedPrice = false; nudge(1); });
  addBtn.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('syilva:add-bag', { detail: FRAGRANCES[selected] }));
  });

  new IntersectionObserver((entries) => {
    inView = entries[0].isIntersecting;
    if (inView) restartAuto();
    else clearTimeout(autoTimer);
  }, { threshold: 0.2 }).observe(frame);

  new ResizeObserver(measure).observe(frame);
  measure();
  paintCaption(0);
  restartAuto();
}
