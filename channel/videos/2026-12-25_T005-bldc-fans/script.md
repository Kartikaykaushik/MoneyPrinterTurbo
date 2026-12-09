# Script: Why BLDC fans cost double and use half the power

- Topic T005 · Format **Made** · Target length ~6.5 min (≈1,150 words at the voice's ~178 wpm)
- Status: approved under kk's overnight pre-approval (2026-12-09 23:38 IST); kk can still pull or edit it before
  scheduling. Written 2026-12-09 from `research.md`.
- Voice: Edge TTS `en-US-AndrewMultilingualNeural`. VO is written as **spoken**; ₹, W and % on screen only.
- `[C#]` = claim ID in research.md. Derived numbers say "our calculation" in the VO and on screen.
- Cue key: **ON-SCREEN** text · **ANIM** Remotion scene in `channel/motion/src/T005` (Sunny theme, Tik) · **SFX** soft CC0.
- Different from videos 1–4: a side-by-side duel hook; the middle opens two motors like a teardown; the ending is a
  calculator the viewer can run in their head. Visuals: spinning fans, magnetic field arrows, a heat glow, a meter.

---

## 0. Cold open (0:00–0:15)

**VO:**
Two ceiling fans. Same size, same breeze. One draws about 75 watts. The other draws about 30, and costs roughly twice as much in the shop. Which one is cheaper? That depends on one number you know better than any shopkeeper. [C2, C7]

- **ANIM:** two fans side by side spinning; watt meters under each (75 / 30); price tags drop (₹ ≈1,600 vs ≈3,500);
  a big "?" between them; a clock face pops up.
- **ON-SCREEN:** "75 W vs 30 W"; "≈2× the price (our calculation)".

## 1. Intro: what's ahead (0:15–0:35)

**VO:**
In this video we open up both fans. We'll see why the old motor wastes power as heat, how the new one uses magnets and a tiny circuit board instead, what the stars on the box actually measure, and the simple sum that tells you when the extra price pays for itself. [C4, C5, C6]

- **ANIM:** a screwdriver unscrews the fan's motor cover; a menu of four stops: heat · magnets · stars · the sum.
- **ON-SCREEN:** "WHAT'S AHEAD".

## 2. Two price tags (0:35–1:20)

**VO:**
First, the numbers on the tags. A basic ordinary fan in India costs around 1,200 to 2,000 rupees. A good BLDC fan, around 2,500 to 4,500. Take the middle of each range and the BLDC fan costs a bit more than double. That's our calculation. A consumer magazine that tested BLDC fans in 2023 found printed prices between about 3,800 and 5,200 rupees, though shops sold them for less. [C1, C2, C7]

Now the numbers on the meter. An ordinary fan draws roughly 70 to 90 watts at full speed. A five-star BLDC fan draws about 25 to 35. Compare a typical 75 with a typical 30, and the new fan uses 60 percent less power, by our calculation. Same blades, same air. So where do those extra 45 watts go in the old fan? [C2, C3, C7]

- **ANIM:** two price bars grow (ranges with midpoints marked); then two watt bars; the 45 W gap glows red.
- **ON-SCREEN:** "₹1,200–2,000 vs ₹2,500–4,500 (Digit, Apr 2026)"; "75 W vs 30 W → 60% less (our calculation)".

## 3. Inside the old fan (1:20–2:30)

**VO:**
Open the ordinary fan and you find an induction motor. Fixed coils, called the stator, carry alternating current and make a magnetic field that spins around. The rotor inside has no magnets of its own. Instead, the spinning field induces electric currents in the rotor's metal bars, and those currents make it chase the field. [C5]

Here's the catch. The rotor never quite catches up. That lag is called slip, and it's the whole reason the motor works, because the lag is what keeps inducing current. But currents flowing through the rotor's copper turn into heat. Engineers call these rotor copper losses, and they lower the motor's efficiency. [C5]

There's more waste outside the motor. Ordinary fans are slowed down with regulators based on capacitors or resistors, and those lose some energy too. So part of what you pay for every month is warming up the motor, not moving air. [C1]

- **ANIM:** cut-away of a fan motor: outer ring of coils (stator) with a rotating arrow field; inner rotor with
  bars; little current loops appear in the bars, the rotor turns slightly behind the field (a "slip" gap label);
  bars glow orange (heat). A regulator knob with a small heat wisp.
- **ON-SCREEN:** "stator field → induced rotor currents"; "slip"; "rotor copper losses = heat".

## 4. Tik's break (2:30–2:55)

**VO:**
Quick pause while the fan spins down. I'm Tik, and this channel opens up everyday things: how they're made, how they move, and what they really cost. We've worked out why a pencil costs less than five rupees, and how an Indian mango gets all the way to America. If you'd like the next one, tap subscribe. Right, let's open the new fan.

- **ANIM:** Tik sits on a fan blade as it slows; channel card "Made · Moved · Priced"; two video cards (pencil,
  mango + plane); subscribe button press (soft pop).
- **YouTube cards** here linking videos 4 and 3 (set in Studio).

## 5. Inside the new fan (2:55–4:00)

**VO:**
The BLDC fan's motor is turned inside out. The coils stay still, and the part that spins carries permanent magnets. Nothing has to be induced, because the magnets are already magnets. [C1, C6]

So who makes it turn? A small circuit board. It switches direct current into one coil after another, so the magnetic field steps around and the magnets follow. To know when to switch, it either reads tiny sensors that feel where the magnets are, or it listens to the voltage the moving magnets create in the coils. [C6]

And because no current has to flow in the spinning part, there's no copper there to heat up. A permanent magnet rotor has no rotor copper losses at all. That's where most of the missing 45 watts went. [C5]

There's a bonus. Because a circuit board controls the motor, speed can be set electronically, without the lossy regulator on the wall. Reviewers also note BLDC fans cope better with voltage dips, which matters in a lot of Indian homes. [C1, C2]

- **ANIM:** new cut-away: still coils around a spinning ring of N/S magnets; a circuit board lights coils in
  sequence; a sensor dot blinks as a magnet passes; no glow on the rotor; "0 rotor losses" chip.
- **ON-SCREEN:** "magnets on the rotor"; "a circuit switches the coils"; "no rotor copper losses".

## 6. So why does it cost more? (4:00–4:30)

**VO:**
If it's better, why isn't every fan built this way? Because the old design is cheap. Engineers point out that induction motors stay popular for exactly that reason: they're cost-effective. The new fan needs magnets and electronics, and you pay for them up front. It's a trade you'll see again and again in everyday things: pay more once, or pay a little more every single month for years. [C5]

- **ANIM:** two parts lists: induction (copper, iron, capacitor) vs BLDC (copper, iron, magnets, circuit board);
  the extra items stack up as coins.
- **ON-SCREEN:** "induction: cheap, proven"; "BLDC: + magnets + electronics".

## 7. The stars on the box (4:30–5:15)

**VO:**
Since the first of January 2023, every ceiling fan sold in India has to carry a star label. The stars measure how much air the fan pushes for every watt it uses. A one-star fan has to save at least 30 percent energy, and a five-star fan more than 50. Most five-star fans on the market use BLDC motors. [C3, C4]

Yet back in 2020, only 3 percent of households with fans had a star-rated one. And around 40 million new ceiling fans are sold in India every single year. [C3]

The label changed prices too. When it became compulsory, makers expected fans to get 8 to 20 percent costlier across a market worth about 10,000 crore rupees. One study found the average five-star fan listed at about 7,600 rupees, against about 1,500 for a basic unrated 75 watt fan. Shop around, because list prices and shop prices are very different things. [C3, C4]

- **ANIM:** a fan box with a blank label; five stars fill in; formula "air delivered ÷ watts"; two chips 1★ ≥30%,
  5★ >50%. A row of houses where 3 in 100 light up; a counter to 40 million.
- **ON-SCREEN:** "Star label mandatory from 1 Jan 2023"; "≥30% (1★) · >50% (5★)"; "3% of fan homes (2020)";
  "≈40 million fans sold a year".

## 8. The sum (5:15–6:20)

**VO:**
So, does the extra price pay back? Here's the sum. Take the watts you'd save, multiply by the hours the fan runs, and by your price per unit of electricity. [C8]

One published example runs a fan 12 hours a day at 7 rupees a unit. The ordinary fan costs about 2,300 rupees a year to run, the BLDC about 920. The extra 1,500 rupees comes back in about 13 months. [C2]

Now run it only 6 hours a day. By our calculation, you'd save about 690 rupees a year, so the same 1,500 rupees takes a little over two years to come back. Same fan, same price, but the answer depends on how you use it. [C8]

- **ANIM:** a calculator: (75 − 30) W × hours × ₹/unit; slider for hours moves 12 → 6; payback bar 13 months →
  ~2.2 years; a clock face spins.
- **ON-SCREEN:** "12 h/day · ₹7/unit → ≈13 months (Digit)"; "6 h/day → ≈2.2 years (our calculation)".

## 9. The bigger picture (6:20–6:45)

**VO:**
Multiply that across a country that buys tens of millions of fans a year, and the numbers get big. One research group estimates that five-star fans could save 40 terawatt hours of electricity a year. [C3]

- **ANIM:** fans multiply across a map silhouette; a power-plant icon dims; "40 TWh/yr" counter.
- **ON-SCREEN:** "Potential: 40 TWh a year (CEEW)".

## 10. Spin-down (6:45–7:10)

**VO:**
So that's the difference. An old motor that wastes power making its rotor chase a field. A new one with magnets and a little brain. A star label that tells you which is which. And a sum that only you can finish, because only you know how long your fan runs. Whichever fan you pick, at least now you know what's spinning above your head. Next time, we follow the electricity itself, from a power plant all the way to the plug behind that fan.

- **ANIM:** both cut-aways side by side, then fold back into two fans; Tik turns a regulator knob; teaser card:
  a transmission tower.
- **ON-SCREEN:** recap: heat · magnets · stars · the sum.

---

## Production notes

- **Visuals:** all original Remotion animation (`channel/motion/src/T005`). Breeze-swirl drift instead of popcorn,
  steam, leaves or shavings. No brand names or logos; the star label is a generic drawing.
- **SFX:** soft whoosh, a click for the regulator, a pop; ducked under the voice. No music.
- **No buying advice:** the narrator shows the sum and published examples; the choice is the viewer's.
- **AI disclosure:** synthetic narration voice that imitates no one, non-realistic animation → `containsSyntheticMedia: false`.
- **Shorts cuts (3):** (a) "Where your fan's wasted watts go" (section 3); (b) "How a BLDC fan works in 40 seconds"
  (section 5); (c) "Does a BLDC fan pay for itself?" (section 8).
- **Tik's break:** ~33% in, between the two teardowns.
