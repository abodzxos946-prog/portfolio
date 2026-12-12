from pathlib import Path
p = Path('src/styles/ui.css')
s = p.read_text(encoding='utf-8')
a = s.index('.marquee {')
b = s.index('/* ---------- التواصل ---------- */')
new = '''/* v18 (قرار مالك): مدار دائري مغلق — كلمات الأدوات تلف حول المركز بلا نهاية،
   والمساحة الممتلئة هي المشهد نفسه (لا شريطين أفقيين وسط فراغ) */
.tools-orbit {
  position: relative;
  block-size: clamp(380px, 56vw, 580px);
  margin-block-start: var(--space-4);
}

.tools-orbit-ring {
  position: absolute;
  inset-block-start: 50%;
  inset-inline-start: 50%;
  inline-size: min(78%, 560px);
  aspect-ratio: 1;
  translate: 50% -50%;
  border: 2px dashed rgba(246, 207, 200, 0.35);
  border-radius: 50%;
  animation: tools-spin-rev 70s linear infinite;
}

@keyframes tools-spin-rev {
  to { transform: rotate(-360deg); }
}

.tools-orbit-center {
  position: absolute;
  inset-block-start: 50%;
  inset-inline-start: 50%;
  translate: 50% -50%;
  inline-size: 168px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--paper-200);
  color: var(--ink-900);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  text-align: center;
  box-shadow: var(--shadow-device);
}

.tools-orbit-center svg { inline-size: 40px; block-size: 40px; color: var(--ink-900); }
.tools-orbit-count { font-family: var(--font-display); font-weight: 900; font-size: 2.6rem; line-height: 1; color: var(--tea-700); }
.tools-orbit-center p { font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; }

.tools-orbit-word {
  position: absolute;
  top: 50%;
  left: 50%;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: clamp(1.7rem, 4.2vw, 2.9rem);
  line-height: 1.15;
  white-space: nowrap;
  color: transparent;
  -webkit-text-stroke: 2px var(--tea-300);
  will-change: transform;
}

.tools-orbit-word.is-filled {
  color: var(--paper-50);
  -webkit-text-stroke: 0;
}

@supports not (-webkit-text-stroke: 1px black) {
  .tools-orbit-word { color: #c98a84; }
  .tools-orbit-word.is-filled { color: var(--paper-50); }
}

.tools-orbit-dot {
  position: absolute;
  top: 50%;
  left: 50%;
  inline-size: 11px;
  block-size: 11px;
  margin: -5px 0 0 -5px;
  border-radius: 50%;
  background: var(--tea-400);
}

@media (prefers-reduced-motion: reduce) {
  .tools-orbit-ring { animation: none; }
}

'''
s = s[:a] + new + s[b:]
# تقليص حشو السيكشن: المدار نفسه هو البطل الآن
s = s.replace('/* ---------- الأدوات: ماركي مزدوج على أرضية داكنة ---------- */',
              '/* ---------- الأدوات: مدار دائري دوّار على أرضية داكنة (v18) ---------- */')
p.write_text(s, encoding='utf-8')
print('orbit css installed, marquee rules left:', '.marquee-track' in s)
