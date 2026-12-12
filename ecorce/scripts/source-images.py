#!/usr/bin/env python
"""مصادر صور «لِحَاء»: Pexels بمعرّفات موثّقة الفحص + بحث بورتريهات للمعرض.
ينزّل jpg خام ثم يحوّل الكل إلى WebP محسّنة في public/images/."""
import re
import subprocess
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "public" / "images"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"


def curl(url: str) -> bytes:
    r = subprocess.run(
        ["curl", "-sL", "--max-time", "40", "-A", UA,
         "-H", "Accept: text/html,image/*,*/*;q=0.8", "-H", "Accept-Language: en-US,en;q=0.9", url],
        capture_output=True, timeout=60)
    if r.returncode != 0 or not r.stdout:
        raise RuntimeError(f"curl failed {url}")
    return r.stdout


def pexels_photo(pid: int, path: Path, w=1200):
    url = f"https://images.pexels.com/photos/{pid}/pexels-photo-{pid}.jpeg?auto=compress&cs=tinysrgb&w={w}"
    data = curl(url)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return len(data)


def pexels_search_ids(query: str, n=8):
    html = curl(f"https://www.pexels.com/search/{query.replace(' ', '%20')}/").decode("utf-8", "ignore")
    ids = []
    for m in re.finditer(r"images\.pexels\.com/photos/(\d+)/", html):
        if m.group(1) not in ids:
            ids.append(m.group(1))
        if len(ids) >= n:
            break
    return ids


def to_webp(jpg: Path, max_w: int):
    im = Image.open(jpg).convert("RGB")
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    dest = jpg.with_suffix(".webp")
    im.save(dest, "WEBP", quality=80, method=6)
    jpg.unlink()
    return dest


# تعيينات موثّقة من تدقيق Phase 0 (Pexels page-1 candidates)
FIXED = {
    "bottle-fallback": (15574229, 900),
    "detail/bottle-wood": (15096784, 1100),
    "collection/oud-fume": (32630380, 1000),
    "collection/nuit-ambre": (4735929, 1000),
    "collection/fleur-oranger": (16266295, 1000),
    "collection/santal-noir": (29611647, 1000),
    "collection/vanille-fumee": (264819, 1000),
    "collection/mandarine-givre": (10924522, 1000),
    "atelier/wood": (1666405, 1200),
}

def main():
    for rel, (pid, w) in FIXED.items():
        dest = IMG / f"{rel}.jpg"
        size = pexels_photo(pid, dest, w)
        out = to_webp(dest, w)
        print(f"OK {rel} (pexels {pid}) -> {out.relative_to(ROOT)}")

    # بولارويدز النوتات + معرض الحملة: بورتريهات تحريرية بمعرّفات مقروءة من صفحة بحث Pexels
    # (البحث الآلي داخل السكربت محجوب 403 أحيانًا — المعرّفات هنا موثّقة من جلب صفحة البحث)
    portraits = {
        "notes/polaroid-a": 20828151,   # امرأة بمروحة، أبيض وأسود
        "notes/polaroid-b": 32055831,   # شعر طويل في إعداد داخلي
        "gallery/worn-1": 27902336,     # نظارة ووشاح، أبيض وأسود
        "gallery/worn-2": 34921744,     # فستان أسود على خلفية داكنة
        "gallery/worn-3": 39325101,     # إطلالة بيضاء محايدة
        "gallery/worn-4": 11548432,     # جاكيت جلد، نظرة متفكرة
        "gallery/worn-5": 14048053,     # استوديو أبيض وأسود أنيق
    }
    for rel, pid in portraits.items():
        dest = IMG / f"{rel}.jpg"
        pexels_photo(pid, dest, 900)
        to_webp(dest, 900)
        print(f"OK {rel} (pexels {pid})")


if __name__ == "__main__":
    main()
