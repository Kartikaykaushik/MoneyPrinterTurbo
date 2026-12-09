# Research: How electricity gets from a power plant to your plug

- Topic: T022 · Format: **Moved** · Target publish: Tue 2026-12-29, 19:30 IST (runner's next free slot)
- Researched: 2026-12-10 · Status: ready for script
- Rule: every number in `script.md` maps to a claim ID below. **Derived** claims are our arithmetic, labelled
  "our calculation" on screen and in the VO.

## The angle

Electricity is the one product that is made, shipped and used in the same instant, and nothing in the wires stores
it. We follow one unit from a generator to a ceiling fan: made at a few thousand volts, pushed up to hundreds of
thousands of volts so the wires waste less of it as heat, carried on one nationwide grid that spins in step at 50
cycles a second, and stepped back down in two stages to the 230 volts at a socket. The 2012 blackout, when a single
overloaded line set off a chain that left over 600 million people in the dark, shows what happens when that balance
slips. We end with the leaks: the share of power that is lost or never paid for.

No safety advice and no politics: we describe how the system works and what official reports and the 2012 enquiry
found. No company or brand names on screen.

## Claims

| ID | Claim | Source | Date / period | Notes |
|---|---|---|---|---|
| C1 | Blackouts on 30 and 31 July 2012; on 31 July over 600 million people in 22 of 28 states lost power; the trigger on 29–30 July was the Bina–Gwalior line, designed for about 700 MW but carrying about 1,450 MW, tripping; the Northern grid began to lose frequency and its under-frequency load shedding did not work as designed; "It took 15 hours to restore 80% of service"; the enquiry committee (report 16 Aug 2012) found weak monitoring tools, reliance on mobile phones, and generators not using droop control as required, and rejected cyberattack rumours. | [Wikipedia: 2012 India blackouts](https://en.wikipedia.org/wiki/2012_India_blackouts) | 2012 | Article gives 400M and 620M for 30 July; we only use the 31 July "over 600 million". |
| C2 | Generators produce power at between 6.6 kV and 33 kV depending on size; a step-up transformer in the plant's switchyard raises it to 132, 220, 400 or 765 kV depending on distance; heat lost in conductor resistance falls as voltage rises; a step-down transformer at a substation brings it to 11 kV for distribution feeders; distribution transformers near homes convert it to 440 or 230 V. | [CSTEP, "Decoding the Journey of Electricity", 17 Jul 2020](https://cstep.in/drupal/sites/default/files/2020-08/Decoding%20the%20Journey%20of%20Electricity%20_%20by%20Center%20for%20Study%20of%20Science,%20Technology%20and%20Policy%20_%20Jul,%202020%20_%20Medium.pdf) | 2020 | |
| C3 | CERC resolved to declare the national frequency 50 Hz; its 2022 draft grid code proposed tightening the allowed band to 49.95–50.05 Hz; generating units must give an automatic "primary response" to frequency changes. | [CERC, explanatory memorandum to draft IEGC, Oct 2022](https://cercind.gov.in/2022/draft_reg/EM-GRid-code_091022.pdf) | 2022 | We say "a hair either side of 50", not a final band. |
| C4 | Resistive losses are proportional to the square of the current; raising voltage 10× cuts current 10× for the same power; step-up transformers raise voltage for transmission, substation transformers lower it; a 160 km span at 765 kV carrying 1,000 MW can lose 0.5–1.1%. | [Wikipedia: Electric power transmission](https://en.wikipedia.org/wiki/Electric_power_transmission) | Reference | |
| C5 | Transmission runs at 220 kV, 400 kV and sometimes 765 kV AC, with HVDC on some long corridors; distribution uses 33 kV and 11 kV feeders stepped down to 415/230 V; distribution uses pole- or pad-mounted transformers. | [Tata Power blog: transmission vs distribution](https://www.tatapower.com/blogs/the-difference-between-power-transmission-and-distribution) | 2026 | Used for voltage ladder only (its loss figures are inconsistent, not used). |
| C6 | On 14 Jan 2026 India's transmission network at 220 kV and above crossed 5 lakh (500,000) circuit km; transformation capacity 1,407 GVA; inter-regional transfer capacity 1,20,340 MW; about 71.6% growth since April 2014. | [Angel One, citing Ministry of Power via PIB, Jan 2026](https://www.angelone.in/news/economy/india-hits-5-lakh-circuit-km-milestone-in-power-transmission-lines) | 2026 | |
| C7 | Earth's equatorial radius is 6,378.137 km (circumference ≈ 40,075 km). | [NASA Earth fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html) | Reference | |
| C8 | All five regional grids became one nationwide synchronous grid with the commissioning of the 765 kV Raichur–Sholapur line on 31 December 2013. | [Ministry of Power: Creation of national grid](https://powermin.gov.in/en/content/creation-national-grid) | 2013 | |
| C9 | Excess load withdraws rotational energy from generator shafts and lowers the frequency; excess generation raises it; grids use frequency as the signal to coordinate generators; spinning generators give inertia, inverter-connected solar does not unless programmed to respond. | [Wikipedia: Utility frequency](https://en.wikipedia.org/wiki/Utility_frequency) | Reference | |
| C10 | India met an all-time peak demand of over 256 GW in late April 2026; the previous record was 250 GW in May 2024. | [News On Air (Ministry of Power), 28 Apr 2026](https://newsonair.gov.in/india-meets-record-peak-power-demand-of-over-256-gigawatts/) | 2026 | |
| C11 | National AT&C (aggregate technical and commercial) losses of distribution utilities: 15.11% in 2022-23, 16.12% in 2023-24 (PFC performance report). | [Powerline, 8 Jul 2025](https://powerline.net.in/2025/07/08/widening-losses-key-highlights-of-pfcs-report-on-discom-performance/) | 2023-24 | |
| C12 | AT&C losses were 22.32% in 2020-21 and 16.44% in 2021-22. | [PIB, 11 Aug 2023](https://pib.gov.in/PressReleasePage.aspx?PRID=1947709) | 2021-22 | |
| C13 | **Derived:** 500,000 circuit km ÷ 40,075 km ≈ 12.5 → "about 12 times around the Earth" (C6, C7). | our calculation | — | Circuit km counts each circuit, so we say "laid end to end". |
| C14 | **Derived:** 10× the voltage → one-tenth the current → one-hundredth the heat loss (C4: losses ∝ current²). | our calculation | — | |
| C15 | **Derived:** 765,000 V ÷ 230 V ≈ 3,326 → "more than 3,000 times" (C2, C5). | our calculation | — | |
| C16 | **Derived:** 16.12% ≈ 1 in 6 units (C11). | our calculation | — | "about one in every six". |

## Not used
- T&D loss figures from the Tata Power blog (two numbers that disagree).
- Final 2023 grid-code band (only the 2022 draft was read).
- Installed capacity totals (not needed for the story).

## Assets
All visuals drawn in Remotion (generator, transformer, towers, substation, pole transformer, map dots, a frequency
dial, scales for supply vs demand). No map of India: the five regional grids are drawn as five circles. Tik is ours. Soft CC0 SFX,
no music.
