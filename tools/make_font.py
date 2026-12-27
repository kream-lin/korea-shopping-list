"""重新打包字型：python3 tools/make_font.py
改過商品文字後執行一次，新的字才會用同一套圓體（沒執行也能正常顯示，只是字型不同）。
字型 Chiron GoRound TC，SIL Open Font License。"""
import re, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UA = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36"}
text = "".join((ROOT / f).read_text() for f in ("index.html", "data.js", "app.js"))
chars = "".join(sorted({c for c in text if c.isprintable()} | {chr(i) for i in range(32, 127)}))
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
for w in (500, 800, 900):
    css = get(f"https://fonts.googleapis.com/css2?family=Chiron+GoRound+TC:wght@{w}&text={urllib.parse.quote(chars)}").decode()
    urls = re.findall(r"url\((https://fonts\.gstatic\.com/[^)]+)\) format\('woff2'\)", css)
    assert len(urls) == 1, css[:400]
    data = get(urls[0])
    (ROOT / f"fonts/round-{w}.woff2").write_bytes(data)
    print(w, len(chars), "字", len(data) // 1024, "KB")

import stamp  # 字型換了，版本號也要跟著換

stamp.main()
