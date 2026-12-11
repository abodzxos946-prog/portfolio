"""جلب خطوط Alexandria + IBM Plex Sans Arabic (مجموعتا arabic/latin) إلى src/fonts/
وتوليد src/styles/fonts.css بنفس @font-face/unicode-range من Google Fonts.
أداة تطوير لمرة واحدة — الخطوط OFL ويمكن إعادة الاستضافة (انظر رخصها على Google Fonts).
التشغيل: python scripts/fetch-fonts.py
"""
import re
import urllib.request
from pathlib import Path

UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36"
)
CSS_URL = (
    "https://fonts.googleapis.com/css2?"
    "family=Alexandria:wght@700;800;900&"
    "family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap"
)

root = Path(__file__).resolve().parent.parent
fonts_dir = root / "src" / "fonts"
fonts_dir.mkdir(parents=True, exist_ok=True)

req = urllib.request.Request(CSS_URL, headers={"User-Agent": UA})
css = urllib.request.urlopen(req, timeout=60).read().decode("utf-8")

# تقسيم حسب تعليقات المجموعات الفرعية /* arabic */ إلخ
blocks = re.split(r"/\*\s*([a-z0-9-]+)\s*\*/", css)
# blocks: [pre, subset, body, subset, body, ...]
out_faces = []
total = 0
for i in range(1, len(blocks), 2):
    subset = blocks[i].strip()
    body = blocks[i + 1]
    if subset not in ("arabic", "latin"):
        continue
    for face in re.finditer(r"@font-face\s*\{(.*?)\}", body, re.S):
        block = face.group(1)
        fam = re.search(r"font-family:\s*'([^']+)'", block).group(1)
        weight = re.search(r"font-weight:\s*(\d+)", block).group(1)
        url = re.search(r"url\((https://[^)]+\.woff2)\)", block).group(1)
        slug = ("alexandria" if fam == "Alexandria" else "plex-arabic")
        name = f"{slug}-{weight}-{subset}.woff2"
        dest = fonts_dir / name
        if not dest.exists():
            data = urllib.request.urlopen(
                urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60
            ).read()
            dest.write_bytes(data)
        total += dest.stat().st_size
        block_new = re.sub(r"url\(https://[^)]+\.woff2\)[^;]*;", f"url('../fonts/{name}') format('woff2');", block)
        # أبقِ unicode-range كما هو؛ font-display من Google (swap) يبقى
        out_faces.append(f"/* {fam} {weight} — {subset} */\n@font-face {{{block_new}}}\n")

css_out = (
    "/* خطوط مستضافة ذاتيًا — مولّدة عبر scripts/fetch-fonts.py من Google Fonts (OFL). */\n"
    + "\n".join(out_faces)
)
(root / "src" / "styles" / "fonts.css").write_text(css_out, encoding="utf-8")
print(f"faces={len(out_faces)} total_bytes={total} ({total/1024:.0f} KB)")
