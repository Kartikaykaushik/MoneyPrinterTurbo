"""Two original thumbnail variants for T002 (1280x720). Usage: make_thumbs.py <video_dir>
Figures: ₹400 premium tub and ₹298 avg ticket (C2, C4); ~₹79 of every ₹100 of snack sales left
after ingredients (C10). Drawn shapes only, no photos, logos or faces."""
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

V = Path(sys.argv[1])
W, H, S = 1280, 720, 2
BG, FG, MUTED = (20, 22, 28), (242, 239, 232), (154, 160, 171)
TK, SN, COST, CREAM = (91, 141, 239), (242, 177, 52), (192, 83, 59), (250, 236, 196)
FONT_DIR = Path("/usr/share/fonts/opentype/inter")
if not FONT_DIR.exists():  # macOS / other: fall back to the repo's bundled font
    FONT_DIR = None


def font(size, weight="ExtraBold"):
    if FONT_DIR:
        return ImageFont.truetype(str(FONT_DIR / f"Inter-{weight}.otf"), size * S)
    root = V.resolve().parents[2] / "resource" / "fonts"
    return ImageFont.truetype(str(root / "BeVietnamPro-Bold.ttf"), size * S)


def canvas():
    im = Image.new("RGB", (W * S, H * S), BG)
    glow = Image.new("RGB", im.size, BG)
    d = ImageDraw.Draw(glow)
    d.ellipse([(-200) * S, 60 * S, 720 * S, 980 * S], fill=(58, 46, 24))
    return Image.blend(im, glow.filter(ImageFilter.GaussianBlur(160 * S)), 1.0)


def tub(d, cx, base, z):
    """Striped paper tub heaped with popcorn; cx = centre x, base = bottom y."""
    top_w, bot_w, h = 300 * z, 220 * z, 330 * z
    top = base - h
    for i in range(6):  # stripes
        a = cx - top_w / 2 + i * top_w / 6
        b = cx - bot_w / 2 + i * bot_w / 6
        d.polygon([(a * S, top * S), ((a + top_w / 6) * S, top * S),
                   ((b + bot_w / 6) * S, base * S), (b * S, base * S)], fill=COST if i % 2 == 0 else FG)
    kernels = [(-120, -10), (-60, -40), (0, -55), (60, -40), (120, -10), (-90, -95), (-25, -110),
               (40, -105), (100, -80), (-50, -150), (20, -160), (75, -135), (-10, -200)]
    for dx, dy in kernels:
        x, y, r = cx + dx * z, top + dy * z, 44 * z
        for ox, oy, q in ((-.5, .1, .62), (.5, .1, .62), (0, -.45, .64), (0, .3, .6)):
            rr = r * q
            d.ellipse([(x + ox * r - rr) * S, (y + oy * r - rr) * S, (x + ox * r + rr) * S, (y + oy * r + rr) * S],
                      fill=CREAM)
        d.ellipse([(x - r * .26) * S, (y + r * .1 - r * .26) * S, (x + r * .26) * S, (y + r * .1 + r * .26) * S],
                  fill=SN)
    d.rounded_rectangle([(cx - top_w / 2 - 10) * S, (top - 14) * S, (cx + top_w / 2 + 10) * S, (top + 14) * S],
                        10 * S, fill=SN)


def ticket(d, cx, cy, z, bg=BG):
    w, h = 300 * z, 150 * z
    d.rounded_rectangle([(cx - w / 2) * S, (cy - h / 2) * S, (cx + w / 2) * S, (cy + h / 2) * S], 16 * z * S, fill=TK)
    for q in (-1, 1):
        r = 24 * z
        d.ellipse([(cx + q * w / 2 - r) * S, (cy - r) * S, (cx + q * w / 2 + r) * S, (cy + r) * S], fill=bg)
    for i in range(6):
        y = cy - h / 2 + 14 * z + i * 22 * z
        d.rounded_rectangle([(cx + 70 * z) * S, y * S, (cx + 76 * z) * S, (y + 12 * z) * S], 3 * S, fill=BG)


def text(d, xy, s, size, fill, anchor="lm", weight="ExtraBold"):
    d.text((xy[0] * S, xy[1] * S), s, font=font(size, weight), fill=fill, anchor=anchor)


def finish(im, name):
    im.resize((W, H), Image.LANCZOS).save(V / name, optimize=True)


# A: the price gap
im = canvas(); d = ImageDraw.Draw(im)
tub(d, 300, 705, 1.15)
text(d, (640, 250), "₹400", 210, SN)
text(d, (650, 395), "POPCORN", 74, FG)
d.rounded_rectangle([640 * S, 470 * S, 1215 * S, 620 * S], 22 * S, fill=(30, 34, 44))
ticket(d, 735, 545, .45, bg=(30, 34, 44))
text(d, (835, 545), "₹298 ticket", 64, TK)
finish(im, "thumb_a.png")

# B: where the money goes
im = canvas(); d = ImageDraw.Draw(im)
tub(d, 1020, 705, 1.15)
text(d, (70, 150), "WHY ₹400?", 92, FG)
text(d, (60, 360), "₹79", 250, SN)
text(d, (75, 530), "of every ₹100 of snacks", 58, FG, weight="Bold")
text(d, (75, 600), "left after ingredients", 58, MUTED, weight="Bold")
finish(im, "thumb_b.png")
print("wrote thumb_a.png, thumb_b.png")
