"""Make extra build-up steps by masking parts of the finished cards and charts, so each
line appears when it is spoken. Adds no text or figures. Usage: make_steps.py <video_dir>"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

V = Path(sys.argv[1])
# output: (source, (x, y) to sample the fill colour from, [boxes to cover])
K02 = [(640, 330, 1280, 402), (640, 420, 1280, 492), (640, 590, 1280, 690), (640, 775, 1280, 840)]
K13 = [(150, 360, 630, 690), (720, 360, 1200, 690), (1295, 360, 1775, 690)]
STEPS = {
    "cards/k02_receipt_r1": ("cards/k02_receipt", (700, 870), K02),
    "cards/k02_receipt_r2": ("cards/k02_receipt", (700, 870), K02[1:]),
    "cards/k02_receipt_r3": ("cards/k02_receipt", (700, 870), K02[2:]),
    "cards/k11_837_558_r1": ("cards/k11_837_558", (200, 700), [(150, 370, 910, 700), (1010, 370, 1770, 700)]),
    "cards/k11_837_558_r2": ("cards/k11_837_558", (200, 700), [(553, 560, 780, 626), (400, 626, 780, 700), (1200, 626, 1600, 700)]),
    "charts/c3a_weekly_share_r1": ("charts/c3a_weekly_share", (60, 600), [(110, 474, 1800, 670)]),
    "charts/c3a_weekly_share_r2": ("charts/c3a_weekly_share", (60, 600), [(110, 566, 1800, 670)]),
    "charts/c6_empty_seats_r1": ("charts/c6_empty_seats", (60, 600), [(300, 680, 1700, 880)]),
    "charts/c6_empty_seats_r2": ("charts/c6_empty_seats", (60, 600), [(300, 795, 1700, 880)]),
    "charts/c5_revenue_vs_left_r1": ("charts/c5_revenue_vs_left", (60, 600), [(755, 235, 1800, 895)]),
    "cards/k12_us_concessions_r3": ("cards/k12_us_concessions", (1300, 345), [(1285, 370, 1780, 520)]),
    "cards/k13_offers_2026_r1": ("cards/k13_offers_2026", (200, 700), K13),
    "cards/k13_offers_2026_r2": ("cards/k13_offers_2026", (200, 700), K13[1:]),
    "cards/k13_offers_2026_r3": ("cards/k13_offers_2026", (200, 700), K13[2:]),
    "cards/k21_film_hire_r1": ("cards/k21_film_hire", (200, 700), [(150, 350, 910, 715), (1010, 350, 1770, 715)]),
    "cards/k21_film_hire_r2": ("cards/k21_film_hire", (200, 700), [(1010, 350, 1770, 715)]),
    "cards/k10_700cr_r0": ("cards/k10_700cr_r1", (200, 700), [(140, 360, 635, 705)]),
}
for out, (src, at, boxes) in STEPS.items():
    im = Image.open(V / f"{src}.png").convert("RGB"); d = ImageDraw.Draw(im); fill = im.getpixel(at)
    for b in boxes: d.rectangle(b, fill=fill)
    im.save(V / f"{out}.png")
