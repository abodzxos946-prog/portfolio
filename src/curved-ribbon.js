// ============================================================
// curved-ribbon.js — شريط الأعمال المنحني (v20)
// مستوحى من تقنية «kitefold» المرجعية (شريط أعمال على منحنى S يلف مع السكرول)
// لكن بتنفيذ CSS 3D خفيف بلا WebGL: الكروت لقطات حقيقية من CONFIG.projects،
// والانحناء/العمق حساب رياضي بسيط لكل كرت، والحركة scrubbed قابلة للعكس.
// ============================================================
import { CONFIG } from './content.js';

export function initCurvedRibbon({ gsap, ScrollTrigger, reduced, lenis }) {
  const stage = document.querySelector('#ribbonStage');
  const track = document.querySelector('#ribbonTrack');
  if (!stage || !track) return;

  function goToProject(slug) {
    const panel = document.getElementById(`project-${slug}`);
    if (!panel) return;
    if (lenis && !reduced) lenis.scrollTo(panel, { offset: 0, duration: 1.2 });
    else panel.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    history.pushState(null, '', `#project-${slug}`);
  }

  // 10 كروت: لكل مشروع لقطة ديسكتوب + لقطة جوال بالتناوب (v28: ملف اللقطات من
  // حقل img في CONFIG) — v29: كل كرت رابط حقيقي للوحة مشروعه (قابل للمس والتركيز)
  const cards = CONFIG.projects.flatMap((p, i) => [
    { src: `images/work-${p.img ?? i + 1}-desktop.webp`, alt: `لقطة موقع ${p.name} على سطح المكتب`, label: p.name, slug: p.slug },
    { src: `images/work-${p.img ?? i + 1}-mobile.webp`, alt: `لقطة موقع ${p.name} على الهاتف`, label: p.name, slug: p.slug },
  ]).map((c) => {
    const fig = document.createElement('a');
    fig.className = 'ribbon-card';
    fig.href = `#project-${c.slug}`;
    fig.setAttribute('aria-label', `انتقل إلى مشروع ${c.label}`);
    fig.innerHTML = `<img src="${c.src}" alt="${c.alt}" width="560" height="950" loading="lazy" decoding="async">
      <span class="ribbon-card-label" dir="rtl">${c.label}</span>`;
    fig.addEventListener('click', (e) => { e.preventDefault(); goToProject(c.slug); });
    track.appendChild(fig);
    return fig;
  });

  // v29: زرا السابق/التالي يتنقلان بين لوحات المشاريع بالترتيب (يعملان باللمس
  // ولوحة المفاتيح، ويحترمان reduced-motion عبر goToProject)
  let navIndex = 0;
  const stepNav = (dir) => {
    navIndex = (navIndex + dir + CONFIG.projects.length) % CONFIG.projects.length;
    goToProject(CONFIG.projects[navIndex].slug);
  };
  document.querySelector('#ribbonPrev')?.addEventListener('click', () => stepNav(-1));
  document.querySelector('#ribbonNext')?.addEventListener('click', () => stepNav(1));

  const state = { shift: 0 }; // إزاحة أفقية بالبكسل يقودها السكرول

  function layout() {
    const w = stage.clientWidth;
    const step = w < 768 ? w * 0.34 : Math.min(260, w * 0.24);
    const center = (cards.length - 1) / 2;
    cards.forEach((card, i) => {
      const d = i - center;
      const x = d * step + state.shift;
      const y = Math.sin(d * 0.42) * stage.clientHeight * 0.10;
      const tilt = d * -5;
      const scale = 1 - Math.min(Math.abs(d) * 0.055, 0.3);
      const fade = 1 - Math.max(0, Math.abs(d) - 3) * 0.22;
      card.style.transform =
        `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${tilt.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      card.style.opacity = Math.max(0.25, fade).toFixed(2);
      card.style.zIndex = String(20 - Math.round(Math.abs(d)));
    });
  }

  layout();
  window.addEventListener('resize', layout);

  if (reduced) return; // وضع ثابت مقروء: القوس الظاهر بلا حركة

  gsap.to(state, {
    shift: () => Math.min(300, stage.clientWidth * 0.22),
    ease: 'none',
    scrollTrigger: {
      trigger: stage.closest('.scene-ribbon'),
      start: 'top 85%',
      end: 'bottom 35%',
      scrub: 0.6,
      invalidateOnRefresh: true,
      refreshPriority: 80,
      onUpdate: layout,
    },
  });
}
