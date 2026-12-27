"""重做 App 圖示：python3 tools/make_icons.py
換圖時，把新圖存成 tools/icon-source.jpg 再執行一次。"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
BG = (253, 237, 237)

src = Image.open(ROOT / "tools/icon-source.jpg").convert("RGB")
d = ImageDraw.Draw(src)
d.rectangle((0, 0, 14, 62), fill=BG)  # 左上角的殘留筆畫
# 清掉接近背景色的壓縮雜點
px = src.load()
for y in range(src.height):
    for x in range(src.width):
        if max(abs(a - b) for a, b in zip(px[x, y], BG)) <= 5:
            px[x, y] = BG

# 依角色實際範圍置中，不受原圖裁切位置影響
diff = Image.new("L", src.size)
diff.putdata([255 if max(abs(a - b) for a, b in zip(p, BG)) > 24 else 0 for p in src.getdata()])
box = diff.getbbox()
art = src.crop(box)

def icon(size, scale, name):
    big = 1024
    h = round(big * scale)
    w = round(art.width * h / art.height)
    pad = 12  # 先留背景再放大，貼邊的線條才會平滑
    a = Image.new("RGB", (art.width + pad * 2, art.height + pad * 2), BG)
    a.paste(art, (pad, pad))
    k = h / art.height
    a = a.resize((round(a.width * k), round(a.height * k)), Image.BICUBIC)
    a = a.filter(ImageFilter.UnsharpMask(1.6, 60, 2))
    c = Image.new("RGB", (big, big), BG)
    c.paste(a, ((big - a.width) // 2, (big - a.height) // 2))
    c.resize((size, size), Image.LANCZOS).save(ROOT / "icons" / name, optimize=True)

icon(180, .82, "apple-touch-icon.png")
icon(192, .82, "icon-192.png")
icon(512, .82, "icon-512.png")
icon(512, .66, "icon-maskable-512.png")  # Android 會裁成圓形，內縮多一點
icon(32, .94, "favicon-32.png")
print("art box", box)
