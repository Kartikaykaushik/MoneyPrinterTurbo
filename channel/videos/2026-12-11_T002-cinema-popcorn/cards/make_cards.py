"""Original text cards for T002. Same visual style as charts/make_charts.py. Numbers trace to research.md."""
import sys, textwrap, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import FancyBboxPatch, Rectangle

OUT = sys.argv[1]
for f in fm.findSystemFonts():
    if "Inter" in f: fm.fontManager.addfont(f)
plt.rcParams["font.family"] = "Inter"
BG = "#14161c"; FG = "#f2efe8"; MUTED = "#9aa0ab"; TICKET = "#5b8def"; SNACK = "#f2b134"; DIST = "#3b4252"; COST = "#c0533b"; PANEL = "#20242d"

def canvas(source=""):
    fig = plt.figure(figsize=(19.2, 10.8), dpi=100, facecolor=BG)
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 1920); ax.set_ylim(1080, 0); ax.axis("off")
    if source:
        ax.text(120, 1035, "\n".join(textwrap.wrap(source, 140)), color=MUTED, fontsize=18, va="bottom", linespacing=1.4)
    return fig, ax

def save(fig, name):
    fig.savefig(f"{OUT}/{name}.png", dpi=100, facecolor=BG); plt.close(fig)

def panel(ax, x, y, w, h, color=PANEL):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0,rounding_size=24", color=color, lw=0))

def big(name, kicker, headline, sub="", source="", accent=SNACK):
    fig, ax = canvas(source)
    n = headline.count("\n") + 1
    ns = sub.count("\n") + 1 if sub else 0
    block = (60 if kicker else 0) + (n - 1) * 150 + 110 + (70 + ns * 60 if sub else 0)
    y = (1000 - block) / 2
    if kicker:
        ax.text(160, y, kicker.upper(), color=accent, fontsize=30, fontweight="bold", va="top"); y += 60
    ax.text(160, y, headline, color=FG, fontsize=78, fontweight="bold", va="top", linespacing=1.15); y += (n - 1) * 150 + 110 + 70
    if sub: ax.text(160, y, sub, color=MUTED, fontsize=36, va="top", linespacing=1.35)
    save(fig, name)

def tiles(name, title, items, source="", note="", reveal=None):
    """items: list of (value, label, color). reveal=k draws only the first k tiles (build-up step)."""
    fig, ax = canvas(source)
    ax.text(120, 120, title, color=FG, fontsize=46, fontweight="bold", va="top")
    n = len(items); gap = 40; w = (1680 - gap * (n - 1)) / n
    for i, (val, label, color) in enumerate(items):
        x = 120 + i * (w + gap)
        panel(ax, x, 300, w, 440)
        if reveal is not None and i >= reveal:
            continue
        ax.add_patch(Rectangle((x, 300), w, 14, color=color, lw=0))
        ax.text(x + w/2, 445, val, color=color, fontsize=88 if len(val) < 8 else 64, fontweight="bold", ha="center", va="center")
        ax.text(x + w/2, 625, "\n".join(textwrap.wrap(label, 26)), color=FG, fontsize=28, ha="center", va="center", linespacing=1.3)
    if note and (reveal is None or reveal >= n): ax.text(120, 810, note, color=MUTED, fontsize=30, va="top")
    save(fig, name)


def tiles_build(name, title, items, source="", note=""):
    """Writes name_r1 … name_r{n-1} (build-up steps) and the full card."""
    for k in range(1, len(items)):
        tiles(f"{name}_r{k}", title, items, source, note, reveal=k)
    tiles(name, title, items, source, note)

# k01
big("k01_business_model", "", "Not an accident.\nIt's the business model.", accent=SNACK)

# k02 receipt (our own design, no logos/names)
fig, ax = canvas("Bill shared publicly in July 2023 (PVR Noida), reported by Curly Tales, 4 Jul 2023. Receipt redrawn by us.")
panel(ax, 610, 120, 700, 820, color="#f2efe8")
ax.text(960, 200, "CINEMA SNACK BAR", color=BG, fontsize=30, fontweight="bold", ha="center")
ax.text(960, 250, "Noida · July 2023", color="#555", fontsize=24, ha="center")
ax.plot([660, 1260], [300, 300], color="#999", lw=2, ls=(0, (6, 6)))
for i, (item, price) in enumerate([("Cheese popcorn, 55 g", "₹460"), ("Pepsi, 600 ml", "₹360")]):
    y = 380 + i * 90
    ax.text(670, y, item, color=BG, fontsize=28); ax.text(1250, y, price, color=BG, fontsize=30, ha="right", fontweight="bold")
ax.plot([660, 1260], [580, 580], color="#999", lw=2, ls=(0, (6, 6)))
ax.text(670, 660, "TOTAL", color=BG, fontsize=40, fontweight="bold"); ax.text(1250, 660, "₹820", color=COST, fontsize=56, fontweight="bold", ha="right")
ax.text(960, 820, "for two snacks", color="#555", fontsize=28, ha="center")
save(fig, "k02_receipt")

# k03
tiles("k03_offers_2023", "Within two weeks, the chain responded", [("₹99", "weekday snack combos", SNACK), ("∞", "bottomless popcorn & Pepsi on weekends", SNACK)], "PVR offers announced 13 Jul 2023 (Business Standard). The weekend offer's price was not stated.")

# k04 two counters
fig, ax = canvas()
ax.text(960, 200, "Follow the money through two counters", color=FG, fontsize=46, fontweight="bold", ha="center")
for x, label, color in [(240, "TICKETS", TICKET), (1040, "SNACKS", SNACK)]:
    panel(ax, x, 330, 640, 460); ax.add_patch(Rectangle((x, 330), 640, 16, color=color, lw=0))
    ax.text(x + 320, 560, label, color=color, fontsize=96, fontweight="bold", ha="center", va="center")
save(fig, "k04_two_counters")

# k05
tiles_build("k05_gst_tickets", "First, the government's share: GST on cinema tickets", [("18%", "tickets above ₹100", TICKET), ("5%", "tickets up to ₹100", TICKET)], "Rates since 22 Sep 2025 (GST Council; Film Information, Business Today, Sep 2025)", note="Up to ₹100 was 12% before September 2025.")

# k06
big("k06_us_70", "In the United States", "Distributors take\naround 70% of\nticket revenue", "on average", "The Hustle, Oct 2024, from US cinema chains' annual reports", accent=TICKET)

# k07
tiles("k07_gst_food", "GST on food sold inside cinemas", [("18%", "until July 2023", MUTED), ("5%", "since the GST Council cut, 11 July 2023", SNACK)], "ThePrint, 13 Jul 2023; Business Standard, Dec 2024 (loose popcorn in theatres stays at 5%)")

# k08
big("k08_no_cut", "The snack counter", "No distributor cut.\nThe cinema keeps\nall of it.", "", accent=SNACK)

# k09
tiles_build("k09_60_85", "Who buys, and what", [("60%", "of food sales are popcorn and Pepsi", SNACK), ("~85%", "of visitors buy something to eat or drink", SNACK)], "PVR INOX management, Q2 FY27 earnings call, 28 Oct 2026")

# k10 (build-up in three steps)
def k10(name, reveal):
    fig, ax = canvas("Spend per head and guests: PVR INOX earnings call, Jul–Sep 2026. ₹700 crore is our calculation (46.3 million × ₹153).")
    ax.text(120, 120, "Snack spending is growing", color=FG, fontsize=46, fontweight="bold", va="top")
    for i, (val, label) in enumerate([("₹153", "per guest, +14% in a year"), ("× 46.3 M", "guests, Jul–Sep 2026"), ("≈ ₹700 cr", "of snacks in three months")]):
        x = 120 + i * 580; panel(ax, x, 320, 520, 400)
        if i >= reveal: continue
        ax.text(x + 260, 470, val, color=SNACK, fontsize=70, fontweight="bold", ha="center", va="center")
        ax.text(x + 260, 620, label, color=FG, fontsize=28, ha="center", va="center")
    save(fig, name)
k10("k10_700cr_r1", 1); k10("k10_700cr_r2", 2); k10("k10_700cr", 3)

# k11
tiles("k11_837_558", "Two counters, April–June 2026", [("₹837 cr", "from tickets (≈51% of income)", TICKET), ("₹558 cr", "from food and drinks (≈34%)", SNACK)], "PVR INOX Q1 FY27 investor presentation, slide 14 (ex-Ind AS 116). Shares: our calculation.")

# k12
tiles_build("k12_us_concessions", "Same story in America", [("~30%", "of revenue from concessions", SNACK), ("45–50%", "of gross profit from concessions", SNACK), ("~84%", "margin on Cinemark's 2018 concessions ($1.1B sales, ~$181M cost)", SNACK)], "AMC and Cinemark annual reports 2015–2018, via The Hustle (Oct 2024)")

# k13
tiles("k13_offers_2026", "Keeping the entry price low", [("₹99", "weekday morning shows", TICKET), ("₹149", "Friday first shows", TICKET), ("₹79", "front-row seats, from", TICKET)], "PVR INOX management, Q2 FY27 earnings call, 28 Oct 2026")

# k14
big("k14_metering", "Economists call it", "Metering", "A low price to get in.\nThe people who value the outing most pay more through extras.", "Ricard Gil & Wesley Hartmann, study of a Spanish cinema chain (Stanford GSB Insights, 2009)", accent=TICKET)

# k15 two bills (step 1: student only)
def k15(name, both):
    fig, ax = canvas()
    ax.text(960, 150, "One price list, two very different bills", color=FG, fontsize=46, fontweight="bold", ha="center")
    for j, (x, who, lines, total) in enumerate([(260, "Student", [("Ticket", "✓"), ("Snacks", "—")], "Ticket only"), (1020, "Family, Saturday night", [("Tickets", "✓"), ("Combo", "✓")], "Tickets + combo")]):
        if j == 1 and not both:
            panel(ax, x, 260, 640, 600); continue
        panel(ax, x, 260, 640, 600, color="#f2efe8")
        ax.text(x + 320, 340, who, color=BG, fontsize=34, fontweight="bold", ha="center")
        for i, (a, b) in enumerate(lines):
            ax.text(x + 70, 470 + i * 90, a, color=BG, fontsize=34); ax.text(x + 570, 470 + i * 90, b, color=BG, fontsize=34, ha="right", fontweight="bold")
        ax.text(x + 320, 780, total, color=COST if "combo" in total else TICKET, fontsize=40, fontweight="bold", ha="center")
    save(fig, name)
k15("k15_two_bills_r1", False); k15("k15_two_bills", True)

# k16
big("k16_atp_up", "And tickets?", "Average ticket price\nalso rose 14%", "Jul–Sep 2026, to ₹298", "PVR INOX earnings call, 28 Oct 2026", accent=TICKET)

# k17
tiles_build("k17_india_vs_west", "Food spend as a share of the ticket price", [("≈60%", "India (PVR INOX)", SNACK), ("≈100%", "mature Western markets", SNACK)], "PVR INOX management, Q2 FY27 earnings call, 28 Oct 2026")

# k18 (build-up: one row at a time)
def k18(name, reveal):
    fig, ax = canvas("Supreme Court of India, K.C. Cinema v. State of J&K, 3 Jan 2023 (LiveLaw; Business Today)")
    ax.text(120, 120, "Supreme Court of India, January 2023", color=FG, fontsize=46, fontweight="bold", va="top")
    rows = [("×", "Cinemas may ban outside food", COST), ("✓", "Hygienic drinking water, free of charge", "#6cc07a"), ("✓", "A reasonable amount of food for infants", "#6cc07a")]
    for i, (mark, text, color) in enumerate(rows):
        y = 330 + i * 170; panel(ax, 120, y, 1680, 130)
        if i >= reveal: continue
        ax.text(200, y + 65, mark, color=color, fontsize=60, fontweight="bold", va="center", ha="center")
        ax.text(300, y + 65, text, color=FG, fontsize=40, va="center")
    save(fig, name)
k18("k18_supreme_court_r1", 1); k18("k18_supreme_court_r2", 2); k18("k18_supreme_court", 3)

# k19
fig, ax = canvas()
ax.text(120, 160, "What you're really paying for", color=FG, fontsize=50, fontweight="bold", va="top")
for i, (text, color) in enumerate([("Tickets: shared with the film's distributors", TICKET), ("Snacks: ~₹79 of every ₹100 stays with the cinema", SNACK), ("7 in 10 seats empty, rent ≈ 21% of income", MUTED)]):
    y = 350 + i * 170; panel(ax, 120, y, 1680, 130); ax.add_patch(Rectangle((120, y), 16, 130, color=color, lw=0))
    ax.text(180, y + 65, text, color=FG, fontsize=40, va="center")
save(fig, "k19_recap")

# k20
big("k20_next", "Next video", "What's happening inside\na pressure cooker\nwhen it whistles?", "The hidden engineering and economics of everyday things.", accent=SNACK)
print("ok")

# k21, k22 (added to break long holds)
tiles("k21_film_hire", "PVR INOX, April–June 2026", [("43.9%", "film hire cost", TICKET), ("~₹44", "of every ₹100 of ticket revenue goes to distributors", TICKET)], "PVR INOX Q1 FY27 investor presentation, slide 15 (46.1% a year earlier)")
tiles_build("k22_cogs", "What popcorn costs the cinema", [("21.2%", "cost of goods, Apr–Jun 2026", COST), ("~77–78%", "food & beverage gross margin (analysts on the earnings call)", SNACK)], "PVR INOX Q1 FY27 investor presentation, slide 15; Q2 FY27 earnings call, 28 Oct 2026")
print("ok2")

# k23, k24 (break the longest holds)
big("k23_third_half", "Food at PVR INOX, Apr–Jun 2026", "A third of the revenue.\nNearly half of\nwhat's left over.", "After paying for films and ingredients (our calculation)", "Our calculation from PVR INOX Q1 FY27 investor presentation", accent=SNACK)
big("k24_rent", "Fixed costs", "Rent alone ≈ 21%\nof income", "It doesn't shrink when a show is half empty.", "PVR INOX Q1 FY27 investor presentation, slide 15: rent ₹3,406 M of ₹16,423 M total income (our calculation)", accent=MUTED)
print("ok3")
