#!/usr/bin/env python
"""v23: إعادة تسمية LIHA -> SYILVA + تركيب بورتريهات الرجال مكان النساء."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent

# 1) تركيب صور الرجال (من staging/men المفحوصة بصريًا)
MEN = {
    "public/images/gallery/worn-1.webp": 31589335,
    "public/images/gallery/worn-2.webp": 37679581,
    "public/images/gallery/worn-3.webp": 39915457,
    "public/images/gallery/worn-4.webp": 17960004,
    "public/images/gallery/worn-5.webp": 29204802,
    "public/images/notes/polaroid-a.webp": 8929305,
    "public/images/notes/polaroid-b.webp": 4925760,
}
for rel, pid in MEN.items():
    src = ROOT / "staging" / "men" / f"men-{pid}.jpg"
    im = Image.open(src).convert("RGB")
    if im.width > 1000:
        im = im.resize((1000, round(im.height * 1000 / im.width)), Image.LANCZOS)
    dest = ROOT / rel
    dest.parent.mkdir(parents=True, exist_ok=True)
    im.save(dest, "WEBP", quality=80, method=6)
    print("installed", rel, "from", pid)

# 2) إعادة التسمية في ملفات الموقع والوثائق الأساسية (التاريخ في PROGRESS يبقى كما هو)
FILES = [
    "index.html", "src/main.js", "src/scene/bench.js", "src/scene/coverflow.js",
    "src/data/fragrances.js", "README.md", "QA_REPORT.md", "PLAN.md",
]
for rel in FILES:
    p = ROOT / rel
    s = p.read_text(encoding="utf-8")
    s2 = s.replace("LIHA", "SYILVA").replace("liha", "syilva")
    if s2 != s:
        p.write_text(s2, encoding="utf-8")
        print("rebranded", rel)

# 3) الإيميل في الـCTA والفوتر
idx = ROOT / "index.html"
s = idx.read_text(encoding="utf-8")
s = s.replace("bonjour@liha-parfums.example", "abodzxos946@gmail.com")
s = s.replace("bonjour@syilva-parfums.example", "abodzxos946@gmail.com")
if "abodzxos946@gmail.com" not in s.split("footer-brand")[1].split("</div>")[0]:
    s = s.replace(
        "<p>Maison de Parfum<br>Composed in Taif</p>",
        '<p>Maison de Parfum<br>Composed in Taif</p>\n            <p dir="ltr"><a href="mailto:abodzxos946@gmail.com">abodzxos946@gmail.com</a></p>',
    )
idx.write_text(s, encoding="utf-8")
print("email installed:", "abodzxos946@gmail.com" in s)
