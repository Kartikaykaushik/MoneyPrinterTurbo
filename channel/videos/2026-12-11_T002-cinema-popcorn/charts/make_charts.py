"""Original charts for T002 (cinema popcorn). All numbers trace to research.md claim IDs."""
import sys, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import FancyBboxPatch, Rectangle, Polygon, Circle

OUT = sys.argv[1]
for f in fm.findSystemFonts():
    if "Inter" in f: fm.fontManager.addfont(f)
plt.rcParams["font.family"] = "Inter"

BG = "#14161c"; FG = "#f2efe8"; MUTED = "#9aa0ab"
TICKET = "#5b8def"; SNACK = "#f2b134"; DIST = "#3b4252"; COST = "#c0533b"; OTHER = "#555b66"
W, H, DPI = 19.2, 10.8, 100

def canvas(title, source):
    fig = plt.figure(figsize=(W, H), dpi=DPI, facecolor=BG)
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 1920); ax.set_ylim(1080, 0); ax.axis("off")
    ax.text(120, 120, title, color=FG, fontsize=46, fontweight="bold", va="top")
    import textwrap
    ax.text(120, 1035, "\n".join(textwrap.wrap(source, 140)), color=MUTED, fontsize=18, va="bottom", linespacing=1.4)
    return fig, ax

def save(fig, name):
    fig.savefig(f"{OUT}/{name}.png", dpi=DPI, facecolor=BG); plt.close(fig)

def hbar(ax, y, h, parts, x0=120, total_w=1680):
    x = x0
    for val, color, label, sub in parts:
        w = total_w * val / 100
        ax.add_patch(Rectangle((x, y), w, h, color=color, lw=0))
        ax.text(x + w/2, y + h/2 - 18, label, color=BG if color in (SNACK,) else FG, fontsize=48, fontweight="bold", ha="center", va="center")
        narrow = w < 520
        ax.text(x + w/2, y + h/2 + (52 if narrow else 40), sub.replace(" & ", "\n& ") if narrow else sub, color=BG if color in (SNACK,) else FG, fontsize=22 if narrow else 24, ha="center", va="center", linespacing=1.2)
        x += w

# 1. Hook: popcorn vs average ticket (C2, C4)
fig, ax = canvas("The snack costs more than the movie", "Premium popcorn: PVR INOX MD, Business Today, 24 Dec 2025 · Avg. ticket price: PVR INOX earnings call, Jul–Sep 2026")
for x, val, label, color in [(360, 400, "Premium popcorn tub\n(with refills)", SNACK), (1160, 298, "Average ticket price\nPVR INOX, Jul–Sep 2026", TICKET)]:
    h = val * 1.0
    ax.add_patch(FancyBboxPatch((x, 800 - h), 400, h, boxstyle="round,pad=0,rounding_size=18", color=color, lw=0))
    ax.text(x + 200, 800 - h - 30, f"₹{val}", color=FG, fontsize=72, fontweight="bold", ha="center", va="bottom")
    ax.text(x + 200, 825, label, color=FG, fontsize=26, ha="center", va="top")
save(fig, "c1_hook_popcorn_vs_ticket")

# 2. Price ladder (C2, C3), with build-up steps from the top price down
def c2(name, show):
    fig, ax = canvas("How much is cinema popcorn?", "Single screens/smaller multiplexes, Bengaluru: The News Minute, Jul 2023 · PVR INOX prices: company MD, Business Today, Dec 2025")
    rungs = [("₹70–250", "Smaller multiplexes & single screens, Bengaluru (2023)", 0.35), ("from ₹159", "PVR INOX starting price (2025)", 0.55), ("₹400", "Premium cinemas, unlimited refills (2025)", 1.0)]
    for i, (p, d, frac) in enumerate(rungs):
        if i < 3 - show: continue
        y = 300 + i * 210
        ax.add_patch(FancyBboxPatch((120, y), 1680 * frac, 150, boxstyle="round,pad=0,rounding_size=16", color=SNACK if i == 2 else "#8a6a2a", lw=0))
        ax.text(150, y + 75, p, color=FG if i < 2 else BG, fontsize=54, fontweight="bold", va="center")
        ax.text(150 + 1680 * frac + 30 if frac < 1 else 1770, y + 75, d, color=FG if frac < 1 else BG, fontsize=26, va="center", ha="left" if frac < 1 else "right")
    save(fig, name)
c2("c2_price_ladder_r1", 1); c2("c2_price_ladder_r2", 2); c2("c2_price_ladder", 3)

# 3. Ticket split + weekly distributor share (C9, C12); c3a = weekly bars only
def c3(name, with_split):
    fig, ax = canvas("Where ₹100 of ticket revenue goes" if with_split else "The distributor's share, week by week", "Film hire cost 43.9%: PVR INOX Q1 FY27 investor presentation (Apr–Jun 2026) · Weekly shares: Sacnilk / M9 News, Oct 2026 (typical big Hindi releases)")
    top = 560 if with_split else 330
    if with_split:
        hbar(ax, 230, 240, [(44, DIST, "~₹44", "to the film's distributors"), (56, TICKET, "~₹56", "stays with the cinema")])
    ax.text(120, top, "Distributor's typical share for a big Hindi release", color=FG, fontsize=30, fontweight="bold")
    for i, (wk, pct) in enumerate([("Week 1", 52.5), ("Week 2", 45), ("Week 3", 37.5)]):
        y = top + 60 + i * 95
        ax.text(120, y + 35, wk, color=MUTED, fontsize=28, va="center")
        ax.add_patch(Rectangle((330, y), 1300 * pct / 60, 66, color=DIST if with_split else TICKET, lw=0))
        ax.text(330 + 1300 * pct / 60 + 20, y + 33, f"{pct:g}%", color=FG, fontsize=34, fontweight="bold", va="center")
    save(fig, name)
c3("c3a_weekly_share", False); c3("c3_ticket_split", True)

# 4. Snack split (C10)
fig, ax = canvas("Where ₹100 of snack sales goes", "Cost of goods 21.2%: PVR INOX Q1 FY27 investor presentation (Apr–Jun 2026); analysts on the Q2 FY27 call: F&B gross margin ~77–78%")
hbar(ax, 250, 260, [(21, COST, "~₹21", "ingredients & packaging"), (79, SNACK, "~₹79", "left for the cinema")])
ax.text(120, 640, "No distributor slice.", color=FG, fontsize=52, fontweight="bold")
ax.text(120, 730, "The film's producers get nothing from your popcorn.", color=MUTED, fontsize=34)
ax.text(120, 830, "GST on food inside cinemas: 5% (cut from 18% in July 2023)", color=MUTED, fontsize=28)
save(fig, "c4_snack_split")

# 5. Side by side: revenue vs what's left (C7, C8, C11)
fig, ax = canvas("A third of the revenue, nearly half of what's left", "Our calculation from PVR INOX Q1 FY27 investor presentation (Apr–Jun 2026): tickets ₹837 cr, F&B ₹558 cr, total income ₹1,642 cr; film hire 43.9%, cost of goods 21.2%")
def vbar(x, parts, label):
    y = 820
    for val, color, txt in parts:
        h = 560 * val / 100
        ax.add_patch(Rectangle((x, y - h), 420, h, color=color, lw=0))
        if txt: ax.text(x + 210, y - h/2, txt, color=BG if color == SNACK else FG, fontsize=32, fontweight="bold", ha="center", va="center")
        y -= h
    ax.text(x + 210, 840, label, color=FG, fontsize=28, ha="center", va="top")
vbar(330, [(51, TICKET, "Tickets 51%"), (34, SNACK, "Food 34%"), (15, OTHER, "Ads & other 15%")], "Share of total income")
vbar(1170, [(52, TICKET, "Tickets ~₹470 cr"), (48, SNACK, "Food ~₹440 cr\n≈ 48%")], "Left after film hire & food costs")
ax.annotate("", xy=(1160, 500), xytext=(760, 500), arrowprops=dict(arrowstyle="->", color=MUTED, lw=4))
save(fig, "c5_revenue_vs_left")

# 6. Empty seats (C15)
fig, ax = canvas("7 in 10 seats were empty", "Occupancy 30.4%: PVR INOX earnings call, Jul–Sep 2026 (46.3 million guests)")
for i in range(10):
    x = 170 + i * 162; filled = i in (2, 5, 7)
    ax.add_patch(FancyBboxPatch((x, 420), 120, 150, boxstyle="round,pad=0,rounding_size=20", color=SNACK if filled else "#2b2f38", lw=0))
    ax.add_patch(FancyBboxPatch((x - 8, 560), 136, 60, boxstyle="round,pad=0,rounding_size=14", color=SNACK if filled else "#2b2f38", lw=0))
ax.text(960, 760, "Occupancy: 30.4%", color=FG, fontsize=64, fontweight="bold", ha="center")
ax.text(960, 850, "Rent alone ≈ 21% of income (Apr–Jun 2026, our calculation)", color=MUTED, fontsize=30, ha="center")
save(fig, "c6_empty_seats")
print("ok")
