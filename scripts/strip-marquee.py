from pathlib import Path
p = Path('src/main.js')
s = p.read_text(encoding='utf-8')
a = s.index('// ---------- الماركي المزدوج')
b = s.index('// ---------- نموذج التواصل')
s = s[:a] + '// الماركي يتحرك الآن بـCSS فقط (v15) — أُزيل محرك السرعة القديم من هنا عمدًا حتى لا يتصارع مع الأنيميشن.\n\n' + s[b:]
p.write_text(s, encoding='utf-8')
print('marquee JS removed:', 'initMarquee' not in s)
