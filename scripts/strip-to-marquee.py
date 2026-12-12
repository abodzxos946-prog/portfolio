from pathlib import Path

# 1) CSS: استبدال كتلة المدار بستايلات الشرائط
p = Path('src/styles/ui.css')
s = p.read_text(encoding='utf-8')
a = s.index('/* v18 (قرار مالك): مدار دائري')
b = s.index('/* ---------- التواصل ---------- */')
new_css = '''/* v19 (قرار مالك): شرائط متحركة لا نهائية مثل شريط صُبحيّة المرجعي —
   ثلاثة شرائط مالية السيكشن، كلٌّ باتجاهه، بحلقة CSS سلسة (-50% بين نسختين متطابقتين) */
.tools-strips {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin-block-start: var(--space-6);
}

.tools-strip {
  overflow: hidden;
  padding-block: var(--space-3);
  border-block: 1px solid rgba(250, 247, 245, 0.14);
  -webkit-mask-image: linear-gradient(to left, transparent, #000 6%, #000 94%, transparent);
  mask-image: linear-gradient(to left, transparent, #000 6%, #000 94%, transparent);
}

.tools-strip-track {
  display: flex;
  inline-size: max-content;
  animation: tools-auto 30s linear infinite;
  will-change: transform;
}

.tools-strip--rev .tools-strip-track { animation-direction: reverse; }

@keyframes tools-auto {
  to { transform: translateX(-50%); }
}

.tools-strip-group {
  display: flex;
  align-items: center;
  gap: 2.75rem;
  padding-inline-end: 2.75rem;
}

.tools-strip-group span {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: clamp(2rem, 4.6vw, 3.3rem);
  line-height: 1.2;
  white-space: nowrap;
  color: transparent;
  -webkit-text-stroke: 2px var(--tea-300);
}

.tools-strip-group i {
  inline-size: 11px;
  block-size: 11px;
  border-radius: 50%;
  background: var(--tea-400);
  flex: none;
}

/* الشريط الأحمر الصريح مثل مرجع صُبحيّة */
.tools-strip--red {
  background: var(--tea-400);
  border-block-color: transparent;
}

.tools-strip--red .tools-strip-group span {
  color: #fff;
  -webkit-text-stroke: 0;
}

.tools-strip--red .tools-strip-group i { background: #fff; }

/* الشريط الفاتح */
.tools-strip--light { background: var(--paper-200); }

.tools-strip--light .tools-strip-group span {
  color: var(--ink-900);
  -webkit-text-stroke: 0;
}

@supports not (-webkit-text-stroke: 1px black) {
  .tools-strip-group span { color: #c98a84; }
  .tools-strip--red .tools-strip-group span,
  .tools-strip--light .tools-strip-group span { color: inherit; }
  .tools-strip--red .tools-strip-group span { color: #fff; }
  .tools-strip--light .tools-strip-group span { color: var(--ink-900); }
}

@media (prefers-reduced-motion: reduce) {
  .tools-strip-track { animation: none; }
}

'''
s = s[:a] + new_css + s[b:]
s = s.replace('/* ---------- الأدوات: مدار دائري دوّار على أرضية داكنة (v18) ---------- */',
              '/* ---------- الأدوات: شرائط متحركة لا نهائية على أرضية داكنة (v19) ---------- */')
p.write_text(s, encoding='utf-8')
print('css ok, orbit left:', 'tools-orbit' in s)

# 2) JS: حذف محرك المدار
p = Path('src/main.js')
s = p.read_text(encoding='utf-8')
a = s.index('// ---------- مدار الأدوات (v18)')
b = s.index('// ---------- نموذج التواصل')
s = s[:a] + '// الأدوات: شرائط CSS متحركة لا نهائية (v19) — لا JS مطلوب.\n\n' + s[b:]
p.write_text(s, encoding='utf-8')
print('js ok, orbit left:', 'initToolsOrbit' in s)
