#!/usr/bin/env python
"""جلب خطوط العطور (woff2 ذاتي): Amiri + Playfair Display Italic + Oswald،
ودمج كتل IBM Plex Arabic منسوخة من مشروع صُبحيّة (نفس ملفات woff2 المنقولة)."""
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "src" / "fonts"
FONTS.mkdir(parents=True, exist_ok=True)
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"}

FAMILIES = [
    ("Amiri", "ital,wght@0,400;0,700"),
    ("Playfair Display", "ital,wght@1,400;1,600"),
    ("Oswald", "wght@500;600;700"),
]

blocks = []
for family, query in FAMILIES:
    url = (f"https://fonts.googleapis.com/css2?family={family.replace(' ', '+')}:{query}&display=swap")
    css = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read().decode()
    for subset, body in re.findall(r"/\*\s*(\S+)\s*\*/\s*@font-face\s*{([^}]+)}", css):
        if subset not in ("arabic", "latin"):
            continue
        style = re.search(r"font-style:\s*(\w+)", body).group(1)
        weight = re.search(r"font-weight:\s*(\d+)", body).group(1)
        src = re.search(r"url\((https://[^)]+\.woff2)\)", body).group(1)
        urng = re.search(r"unicode-range:\s*([^;]+);", body).group(1).strip()
        tag = "italic" if style == "italic" else "normal"
        fname = f"{family.split()[0].lower()}-{tag}{weight}-{subset}.woff2"
        data = urllib.request.urlopen(urllib.request.Request(src, headers=UA), timeout=30).read()
        (FONTS / fname).write_bytes(data)
        blocks.append(
            f"/* {family} {tag} {weight} — {subset} */\n@font-face {{\n"
            f"  font-family: '{family}';\n  font-style: {style};\n  font-weight: {weight};\n"
            f"  font-display: swap;\n  src: url('../fonts/{fname}') format('woff2');\n"
            f"  unicode-range: {urng};\n}}\n")
        print(fname, len(data))

src_css = (ROOT.parent / "subhiyyah" / "src" / "styles" / "fonts.css").read_text(encoding="utf-8")
plex = [m.strip() + "\n" for m in re.findall(r"(/\*\s*IBM Plex Sans Arabic[^*]*\*/\s*@font-face\s*{[^}]+})", src_css)]
print("plex blocks:", len(plex))

out = "/* خطوط مستضافة ذاتيًا (OFL) — scripts/fetch-fonts.py */\n\n" + "\n".join(blocks) + "\n".join(plex)
(ROOT / "src" / "styles" / "fonts.css").write_text(out, encoding="utf-8")
print("fonts.css written")
