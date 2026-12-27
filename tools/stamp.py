"""在檔案網址後面加上內容版本號，避免手機把新頁面和舊程式混在一起。上傳前執行。"""
import hashlib
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def digest(*names):
    h = hashlib.sha256()
    for n in names:
        h.update((ROOT / n).read_bytes())
    return h.hexdigest()[:10]


def stamp(target, names):
    p = ROOT / target
    text = p.read_text(encoding="utf-8")
    for n in names:
        text, count = re.subn(re.escape(n) + r"(\?v=\w+)?(?=[\"')])", f"{n}?v={digest(n)}", text)
        assert count, f"{target} 裡找不到 {n}"
    p.write_text(text, encoding="utf-8")


def main():
    fonts = [f"fonts/round-{w}.woff2" for w in (500, 800, 900)]
    stamp("style.css", fonts)
    stamp("index.html", ["fonts/round-800.woff2", "style.css", "data.js", "app.js"])
    images = sorted(str(p.relative_to(ROOT)) for d in ("img", "deco") for p in (ROOT / d).glob("*.webp"))
    stamp("sw.js", [*fonts, "style.css", "data.js", "app.js"])
    p = ROOT / "sw.js"
    text = p.read_text(encoding="utf-8")
    version = digest("index.html", *images)
    text, count = re.subn(r'const VERSION = "\w*"', f'const VERSION = "{version}"', text)
    assert count == 1
    p.write_text(text, encoding="utf-8")
    print("版本", version)


if __name__ == "__main__":
    main()
