import pathlib, re
p = pathlib.Path('src/styles/base.css')
s = p.read_text(encoding='utf-8')
start = s.index('/* ============================================================\n   نسخة الجوال الاستاتيكية')
end = s.index('/* حركة مخفّضة:', start)
s = s[:start] + s[end:]
p.write_text(s, encoding='utf-8')
print('is-static block removed:', '.is-static' not in s)
