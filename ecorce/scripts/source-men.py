#!/usr/bin/env python
"""تحميل مرشحي بورتريهات رجال من Pexels للفحص البصري (staging/men/)."""
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "staging" / "men"
OUT.mkdir(parents=True, exist_ok=True)
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"
IDS = [31589335, 8929305, 38009715, 29204802, 39915457, 36712860, 17960004, 37679581, 35374302, 4925760, 34884824, 17387800]

for pid in IDS:
    dest = OUT / f"men-{pid}.jpg"
    if dest.exists():
        continue
    url = f"https://images.pexels.com/photos/{pid}/pexels-photo-{pid}.jpeg?auto=compress&cs=tinysrgb&w=700"
    r = subprocess.run(["curl", "-sL", "--max-time", "40", "-A", UA, url], capture_output=True, timeout=60)
    if r.returncode == 0 and len(r.stdout) > 10000:
        dest.write_bytes(r.stdout)
        print("OK", pid, len(r.stdout))
    else:
        print("FAIL", pid)

files = sorted(OUT.glob("*.jpg"))
cols = 4
tw, th = 340, 320
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * th), "white")
d = ImageDraw.Draw(sheet)
font = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 20)
for i, f in enumerate(files):
    try:
        im = Image.open(f).convert("RGB")
    except Exception:
        continue
    im.thumbnail((tw - 8, th - 34))
    x = (i % cols) * tw; y = (i // cols) * th
    sheet.paste(im, (x + 4, y + 30))
    d.text((x + 6, y + 5), f.stem, fill="black", font=font)
sheet.save(ROOT / "shots" / "men-candidates.jpg", quality=82)
print("montage saved", len(files))
