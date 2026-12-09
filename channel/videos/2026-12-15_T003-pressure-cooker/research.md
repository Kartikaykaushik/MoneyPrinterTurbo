# Research: Inside a pressure cooker, the physics of the whistle

- Topic: T003 · Format: **Made** · Target publish: Tue 2026-12-15, 19:30 IST (tentative, runner's next free slot)
- Researched: 2026-12-09 · Status: ready for script
- Rule: every number in `script.md` maps to a claim ID below (C1, C2…). Claims marked **derived** are our own
  arithmetic from sourced figures and must be labelled on screen as "our calculation".

## The angle

An open pot has a ceiling: at sea level, water can't get hotter than about 100 °C however high the flame, because
extra heat only makes more steam. A pressure cooker traps that steam, roughly doubles the pressure inside, and pushes
the boiling point to about 120 °C. Every part of the cooker exists to hold that one extra atmosphere safely: the
gasket seals it, a weight on a tiny hole caps it (that is the whistle), and two backups (a melting plug and a gasket
that pushes out) take over if the weight's hole is blocked. Twenty degrees more is enough to roughly halve cooking
time, because chemical reactions speed up sharply with temperature.

Twist for editorial value: the whistle is a pressure relief, not a timer. Hawkins' own FAQ says counting whistles
"may give you the wrong time" and asks you to time from full pressure (C8).

Safety framing: describe the safety design factually; no accident footage, no graphic injury talk, no words from
the policy gate's ad-sensitive list. Don't present any of it as personal safety advice from the narrator; attribute
instructions to the manufacturer or the standard.

## Claims

### The 100-degree ceiling
| ID | Claim | Source | Date / period | Notes |
|---|---|---|---|---|
| C1 | Boiling point is the temperature at which the liquid's vapour pressure equals the pressure of the surroundings; at that point added heat turns liquid into vapour "without raising the temperature". Boiling point varies with applied pressure and is lower at higher altitudes. | [Britannica: boiling point](https://britannica.com/science/boiling-point) | Reference | Core explanation for the ceiling. |
| C2 | Saturated steam table: water boils at 99.6 °C at 1.0 bar absolute, 111.4 °C at 1.5 bar, 120.2 °C at 2.0 bar, 86.0 °C at 0.6 bar, 90.0 °C at 0.7 bar. | [Engineering ToolBox: saturated steam, bar](https://engineeringtoolbox.com/saturated-steam-properties-d_457.html) | Reference table | Say "about 100" and "about 120". |
| C3 | Water boils at about 88 °C at 3,505 m altitude (93.1 °C at 1,981 m, 83.2 °C at 5,029 m). | [Engineering ToolBox: boiling points vs altitude](https://www.engineeringtoolbox.com/boiling-points-water-altitude-d_1344.html) | Reference table | Pair with C4. |
| C4 | Leh lies at 3,520 m (11,550 ft). | [Britannica: Leh](https://www.britannica.com/place/Leh) | Reference | "In Leh, water boils at about 88 degrees": C3 + C4. |

### The cooker's numbers
| ID | Claim | Source | Date / period | Notes |
|---|---|---|---|---|
| C5 | Hawkins: its cooker "cooks food at 121 °C (250 °F) at a pressure of 15 lb per square inch", equivalent to about 1 kg per square cm; an open pot at sea level makes steam at 100 °C. Pressure cooking can "reduce normal cooking times by as much as half". | [Hawkins: benefits of pressure cooking](https://hawkinscookers.com/1.2.pc_benefits.html); [Hawkins FAQ 1, 33](https://www.buyhawkins.in/FAQ.aspx) | Read 2026-12-09 | Manufacturer claim; attribute it. |
| C6 | TTK Prestige manual: inside pressure is designed to build up to 1 kgf/cm²; the weight valve "operates when the nominal pressure reaches around 1 Kgf / cm² and whistles". | [TTK Prestige outer-lid cooker instruction manual (PDF)](https://m.media-amazon.com/images/I/A1IL5qKpGML.pdf) | Read 2026-12-09 | Second brand agrees on ~1 kgf/cm². |
| C7 | **Derived:** 1 kgf/cm² ≈ 0.98 bar, close to one extra atmosphere (sea level ≈ 1.01 bar), so the inside is ≈ 2 bar absolute and water boils at ≈ 120 °C (C2), consistent with Hawkins' 121 °C (C5). | Our calculation from C2, C5, C6 | | Label "our calculation". "Roughly double the pressure". |
| C8 | Hawkins FAQ: "Counting whistles may give you the wrong time for cooking any particular food or recipe"; start timing when the cooker reaches full operating pressure (FAQ 5). Reduce the heat if it whistles more than 4 times per minute (FAQ 15). The regulator "lifts with a whistling sound" at full operating pressure (FAQ 7). In company tests, pressure cooking took on average 53% less time than open-pot cooking (FAQ 32). | [Hawkins FAQ](https://www.buyhawkins.in/FAQ.aspx) | Read 2026-12-09 | Attribute: "the maker of one of India's best-known cookers". Don't name brands on screen as endorsements. |
| C9 | **Derived:** at ~1 kgf/cm², every square centimetre of the inside presses outward with about 1 kg-force. A lid 20 cm across (area ≈ 314 cm²) is pushed by ≈ 314 kgf, roughly the weight of four 75 kg adults. A vent hole 3 mm across (area ≈ 0.07 cm²) needs only ≈ 70 g of weight to hold the same pressure. | Our calculation from C6 (illustrative sizes, not a specific model) | | Say "a lid about 20 centimetres across" and "a hole 3 millimetres across" as examples; label "our calculation". |

### Why hotter is faster
| ID | Claim | Source | Date / period | Notes |
|---|---|---|---|---|
| C10 | Rough rule of thumb: a 10 °C rise doubles the rate of a reaction; it doesn't apply to all reactions, and the step may be 9 °C or 11 °C. | [Chemguide: temperature and rates](https://chemguide.co.uk/14to16/rates/temperature.html) | Reference | Always say "very roughly" / "rule of thumb". |
| C11 | **Derived:** going from ~100 °C to ~120 °C is two 10-degree steps, so under the rule of thumb reactions could run up to ~4× faster; real cookers save less because heating up, building pressure and cooling down take time (Hawkins: 53% average, "as much as half"). | Our calculation from C2, C8, C10 | | Present 4× as an upper-end rule of thumb, and the measured ~half as what kitchens actually see. |
| C12 | Arrhenius-based models predict how legumes' softening time changes with temperature (soybeans, red kidney beans). | [Koriyama et al., Food Science and Technology Research 24(5), 2018](https://www.jstage.jst.go.jp/article/fstr/24/5/24_767/_article/-char/en) | 2018 | Background support that bean softening follows temperature-driven kinetics; no numbers quoted. |

### Safety design
| ID | Claim | Source | Date / period | Notes |
|---|---|---|---|---|
| C13 | IS 2347 (Indian Standard for domestic pressure cookers, 5th revision 2006): greatest nominal cooking pressure 1.0 kgf/cm²; the fusible safety plug must melt before 3 kgf/cm² gauge; a 12 kgf pull must not open the lid unless inside pressure has fallen below 0.18 kgf/cm²; hydraulic proof test at no less than 2×, bursting test at no less than 6× the cooking pressure. | [IS 2347:2006 (Public.Resource.Org copy)](https://law.resource.org/pub/in/bis/S10/is.2347.2006.pdf) | Feb 2006 (Amd 1, 2010) | The QCO now cites IS 2347:2017; we quote the 2006 text we could read. Say "India's standard". |
| C14 | TTK Prestige manual: if pressure goes above the normal level, part of the gasket is pushed out through a hole in the lid (Gasket Release System); the fusible metallic safety plug melts to let out steam "when the temperature / pressure rises beyond the safe level". TTK Prestige also notes that a damaged gasket affects sealing and "a blocked valve can prevent pressure release". | [TTK Prestige instruction manual (PDF)](https://m.media-amazon.com/images/I/A1IL5qKpGML.pdf); [TTK Prestige: safety tips](https://shop.ttkprestige.com/blog/post/tips-and-tricks/8-essential-tips-for-safely-using-a-stainless-steel-pressure-cooker) | Read 2026-12-09 | Describe as "some cookers". |
| C15 | In 1679 Denis Papin invented his steam digester, "a closed vessel with a tightly fitting lid that confines the steam until a high pressure is generated"; "a safety valve of his own invention prevented explosions". | [Britannica: Denis Papin](https://www.britannica.com/print/article/442131) | 1679 | History beat. Wikipedia adds he presented it to the Royal Society in 1679. |
| C16 | The Domestic Pressure Cooker (Quality Control) Order, 2020 (issued 21 Jan 2020, in force 1 Aug 2020) requires cookers to conform to IS 2347:2017 and carry the BIS standard mark. | [PIB, 2021 CCPA release](https://www.pib.gov.in/PressReleasePage.aspx?PRID=1773998) | 2020–2021 | "The ISI mark". |
| C17 | On 4 Aug 2022, CCPA ordered Amazon to notify buyers of 2,265 pressure cookers sold that didn't meet the mandatory standards, recall them, reimburse buyers, and pay a ₹1,00,000 penalty. | [PIB, 4 Aug 2022](https://pib.gov.in/PressReleasePage.aspx?PRID=1848370) | Aug 2022 | Amazon later challenged the order in the Delhi High Court ([Business Standard](https://www.business-standard.com/article/current-affairs/amazon-moves-delhi-hc-against-rs-1-lakh-ccpa-fine-in-pressure-cooker-case-122091301068_1.html)); say "ordered", not "recalled". |

## Not used (couldn't verify)
- Energy or LPG saved per meal by pressure cooking (only manufacturer statements without figures, or blog numbers).
- Weight and vent size of any specific cooker's regulator (no published spec found; C9 uses illustrative sizes).
- Typical whistle counts for dal or rice (recipe folklore; no reliable source).
- Number of pressure cookers in Indian homes or brand market shares.
- The "Papin cooked a dinner of softened bones for the Royal Society" story (not in sources read).

## Visual plan
- All original animation in `channel/motion` (Sunny theme, Tik): cut-away cooker, thermometer, molecules, pressure
  arrows, weight-on-hole, altitude ladder, speed race, safety layers, history card. No brand logos, no product photos,
  no accident images. Sources in the corner of each card.
