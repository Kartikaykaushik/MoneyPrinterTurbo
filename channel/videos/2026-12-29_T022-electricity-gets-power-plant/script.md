# Script: How electricity gets from a power plant to your plug

- Topic T022 · Format **Moved** · Target length ~7 min (≈1,200 words at the voice's ~178 wpm)
- Status: approved under kk's overnight pre-approval (2026-12-09 23:38 IST); kk can still pull or edit it before
  scheduling. Written 2026-12-10 from `research.md`.
- Voice: Edge TTS `en-US-AndrewMultilingualNeural`. VO is written as **spoken**; ₹, kV, Hz and % on screen only.
- `[C#]` = claim ID in research.md. Derived numbers say "our calculation" in the VO and on screen.
- Cue key: **ON-SCREEN** text · **ANIM** Remotion scene in `channel/motion/src/T022` (Sunny theme, Tik) · **SFX** soft CC0.
- Different from videos 1–5: a story hook (one night in 2012), then a journey told as a relay of five stops, with a
  voltage "ladder" that climbs and falls; the climax is a balancing scale, not a price.

---

## 0. Cold open (0:00–0:15)

**VO:**
On the thirty-first of July 2012, more than 600 million people in India lost power at almost the same moment. Trains and lifts stopped. Fans went quiet. It started with one overloaded line. To see how, follow the electricity itself. [C1]

- **ANIM:** night skyline of simple houses with lit windows; a fan spinning; windows go dark in a wave from left to
  right; the fan slows; a single tower line glows red in the middle.
- **ON-SCREEN:** "31 July 2012 · 600 million+ without power".

## 1. Intro: what's ahead (0:20–0:40)

**VO:**
In this video we follow one unit of electricity from a power plant to the plug behind your fan. We'll see why it's pushed up to hundreds of thousands of volts, how one grid ties the whole country together, why everything on it has to spin in step, and how much of it never reaches a paying customer. [C2, C8, C11]

- **ANIM:** a route of five stops draws across the screen: plant · step up · highway · step down · plug.
- **ON-SCREEN:** "WHAT'S AHEAD".

## 2. Stop one: the generator (0:40–1:25)

**VO:**
Start at a power plant. Whatever the fuel, coal or water or wind, the job at the end is the same: spin a magnet inside coils of copper wire. The spinning magnet pushes electricity back and forth through the coils. In India it swings back and forth 50 times every second. That's the 50 hertz written on your appliances. The speed of the spin sets that beat, so a generator that slows down makes a slower beat. Keep that in mind; it matters later. [C2, C3, C9]

A big generator makes its electricity at somewhere between six thousand six hundred and thirty-three thousand volts. That sounds like a lot. For the journey ahead, it's far too low. [C2]

- **ANIM:** a generator cut-away: magnet spins inside a ring of copper coils; a sine wave draws beside it with a
  "50 per second" counter; fuel icons (coal lump, water drop, wind blade) feed the same shaft.
- **ON-SCREEN:** "50 Hz"; "made at 6.6–33 kV (CSTEP)".

## 3. Stop two: the step up (1:25–2:30)

**VO:**
Here's the problem with sending power down a long wire. Every wire resists the current a little, and that resistance turns some of the electricity into heat. The loss grows with the square of the current. Double the current and you get four times the heat. [C4]

So engineers cheat. The same amount of power can travel as a big current at low voltage, or a small current at high voltage. Raise the voltage ten times and the current drops ten times. Because the loss goes with the square, the heat drops a hundred times. That's our calculation. [C4, C14]

That's what the giant transformer next to every power plant does. It steps the voltage up to 220,000 volts, 400,000 volts, or on the biggest lines, 765,000 volts. Now the power is ready to travel. [C2, C5]

- **ANIM:** a wire with fat orange current dots that glows hot; then thin fast dots on a tall wire that stays cool;
  "10× voltage → ⅒ current → 1/100 heat (our calculation)"; a transformer box with a voltage ladder climbing beside it.
- **ON-SCREEN:** "loss ∝ current²"; "220 · 400 · 765 kV".

## 4. Tik's break (2:30–2:55)

**VO:**
Quick stop at the substation. I'm Tik, and this channel opens up everyday things: how they're made, how they move, and what they really cost. We've opened up a ceiling fan to see why the new ones use so much less power, and worked out why a pencil costs less than five rupees. If you'd like the next one, tap subscribe. Right, back on the wire.

- **ANIM:** Tik sits on a transformer, legs swinging; channel card "Made · Moved · Priced"; two video cards (fan,
  pencil); subscribe button press (soft pop).
- **YouTube cards** here linking videos 5 and 4 (set in Studio).

## 5. Stop three: the highway (2:55–4:00)

**VO:**
The high-voltage lines are the highways of electricity. In January 2026, India's network at 220,000 volts and above passed five lakh circuit kilometres. Laid end to end, that would wrap around the Earth about twelve times. That's our calculation. [C6, C7, C13]

For a long time India didn't have one grid. It had five regional grids. The last link that tied the south to the rest came on the thirty-first of December 2013, a 765,000 volt line between Raichur and Sholapur. Since then every generator in the country spins in step, all at the same 50 beats a second. In a way, the fan above you and a turbine in another state are now parts of one giant machine. [C8, C3]

That lets power flow from where it's made to where it's needed. The links between regions can now carry more than one lakh twenty thousand megawatts. And on the best lines the loss is small: a 765,000 volt line carrying a thousand megawatts over 160 kilometres can lose as little as half a percent. [C6, C4]

- **ANIM:** towers march across the screen with a wire between them; a counter "5,00,000 circuit km"; the wire wraps a
  globe ~12 times; five circles (N, W, S, E, NE) connect one by one, the last link labelled "Raichur–Sholapur, 31 Dec
  2013"; all five pulse together.
- **ON-SCREEN:** "5 lakh ckm (Jan 2026)"; "≈12× around Earth (our calculation)"; "1,20,340 MW between regions".

## 6. Stop four: the step down (4:00–4:45)

**VO:**
Near your city, the highway ends at a substation. Transformers there bring the voltage down to 33,000 volts, then to 11,000 volts for the feeder lines that run along your streets. Then comes the grey box on a pole or a plinth near your building, the distribution transformer. It does the final step, down to the 230 volts at your socket. Each step is the same trick as before, played in reverse: fewer volts and more current, now that the trip left is short. [C2, C5]

From the biggest line to your plug, the voltage has dropped more than three thousand times. That's our calculation. [C15]

- **ANIM:** the voltage ladder now climbs down step by step: 765 kV → 33 kV → 11 kV → 230 V; a substation drawn as
  boxes and bars; a pole transformer; a socket with a plug going in.
- **ON-SCREEN:** "33 kV → 11 kV → 415/230 V"; "765 kV ÷ 230 V ≈ 3,300× (our calculation)".

## 7. The balancing act (4:45–5:40)

**VO:**
Now the strange part. The wires don't store electricity. Every unit you use this second has to be made this second, somewhere on the grid. [C9]

The grid knows it's out of balance through that 50 hertz beat. Switch on more fans and air conditioners than the generators are making power for, and the load drags on every spinning generator. They slow down a tiny bit, and the frequency dips. Make too much and it rises. [C9]

Big spinning generators help here. Their sheer weight resists sudden change, like a heavy flywheel. Solar panels have nothing spinning, so they join the grid through electronics, which can be programmed to follow the same 50 hertz signal. [C9]

So control rooms watch the frequency all day, and generators are expected to respond on their own the moment it moves, keeping it within a hair of 50. On a hot afternoon in April 2026, India's demand hit a record of more than 256 gigawatts, and the grid held. [C3, C10]

- **ANIM:** a balance scale: generators on one side, homes and fans on the other; a frequency dial under it with a
  needle at 50; more fans drop onto the load side, the needle dips to 49.9 and the generator icons slow; turbines
  push back and the needle returns.
- **ON-SCREEN:** "supply = demand, every second"; "frequency ≈ 50 Hz"; "Record: 256 GW (Apr 2026)".

## 8. What went wrong in 2012 (5:40–6:25)

**VO:**
Back to 2012. It actually began a day earlier, in the small hours of the thirtieth. One line between Bina and Gwalior was built to carry about 700 megawatts. It was carrying about 1,450. Its breakers tripped. Power rushed onto the few links that were left, the northern grid started losing frequency, and the system meant to switch off some load to save the rest didn't work as designed. The grid collapsed. It took about fifteen hours to bring back eighty percent of supply. The next day the grid failed again, and this time the dark reached 22 of India's 28 states. [C1]

The enquiry that followed found weak monitoring tools, control rooms leaning on mobile phones, and generators that weren't responding to frequency the way the rules required. [C1]

- **ANIM:** the Bina–Gwalior line drawn as a pipe with "700 MW" capacity and "1,450 MW" flow, bulging red; the breaker
  pops; flow jumps to the neighbouring lines; the frequency dial falls; lights go out; a slow refill bar to 80% with
  a "15 h" clock.
- **ON-SCREEN:** "built ≈700 MW · carried ≈1,450 MW"; "80% back in ~15 h".

## 9. The leaks (6:25–7:00)

**VO:**
Even on a normal day, not every unit makes it to a paying customer. Some becomes heat in wires and transformers. Some is stolen or never billed, and some bills are never paid. Together these are called aggregate technical and commercial losses. In 2023-24 they were about 16 percent, roughly one unit in every six, by our calculation. That's down from 22 percent in 2020-21, but up from 15 percent the year before. [C11, C12, C16]

- **ANIM:** a stream of unit tokens flows from a tower to a row of houses; one in six peels off (some as heat, some as
  a hooked wire, some as an unpaid bill); a small line chart 22% → 16% → 15% → 16%.
- **ON-SCREEN:** "AT&C losses: 16.12% (2023-24, PFC)"; "≈1 in 6 (our calculation)".

## 10. Plug in (7:00–7:25)

**VO:**
So that's the journey. A magnet spinning inside copper. A transformer that pushes the voltage up so the wires waste less. A national highway where every generator keeps the same beat. Two steps back down to your socket. And a balance that has to hold every second of every day. Next time, we look at the light bulb on that same circuit, and why LED bulbs got so much cheaper.

- **ANIM:** the whole route replays fast from plant to plug; the fan from the cold open spins back up; Tik flips a
  switch; teaser card: an LED bulb.
- **ON-SCREEN:** recap: spin · step up · highway · step down · balance.

---

## Production notes

- **Visuals:** all original Remotion animation (`channel/motion/src/T022`). Spark/current-dot drift instead of
  popcorn, steam, leaves, shavings or breeze. No map of India (five regional circles), no company logos.
- **SFX:** soft hum under the generator, a click for the breaker, a pop; ducked under the voice. No music.
- **No safety advice and no blame:** the 2012 section reports what the enquiry found.
- **AI disclosure:** synthetic narration voice that imitates no one, non-realistic animation → `containsSyntheticMedia: false`.
- **Shorts cuts (3):** (a) "Why power lines run at 765,000 volts" (section 3); (b) "The night 600 million lost power"
  (sections 0 + 8); (c) "Why the grid must spin at exactly 50 hertz" (section 7).
- **Tik's break:** ~33% in, between the step up and the highway.
