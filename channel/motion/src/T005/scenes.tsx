// T005 "Why BLDC fans cost double and use half the power": every scene and reveal is keyed to the phrase that says it.
// Anchors sit inside one clause of script.md (no punctuation inside), so they survive any caption split.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, Footnote, useEase, useSpringAt} from '../kit';
import {Mango, Pencil, Plane} from './art';
import {at} from './timing';
import {At, Big, Bldc, Board, Chip, Clock, Fan, HEAT, Houses, Induction, Knob, Meter, Stars, Tower} from './art';
import type {Fx, Scene, TikMove} from '../episode';

const useA = (p: string, d = 0, cfg: {damping?: number; stiffness?: number} = {}) => useSpringAt(at(p) + d, cfg);
const useE = (p: string, dur = 0.6, d = 0) => useEase(at(p) + d, at(p) + d + dur);
const useT = () => useCurrentFrame() / 30;
const Title: React.FC<{children: React.ReactNode; k?: number; x?: number}> = ({children, k = 1, x = 110}) => (
  <Big size={70} style={{position: 'absolute', left: x, top: 90, opacity: k, transform: `translateY(${(1 - k) * 30}px)`}}>{children}</Big>
);
const count = (k: number, n: number) => Math.round(n * Math.min(1, Math.max(0, k))).toLocaleString('en-US');
const Bar: React.FC<{label: string; v: number; max: number; k: number; color: string; text: string}> = ({label, v, max, k, color, text}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 20, opacity: Math.min(1, k * 2)}}>
    <Big size={36} style={{width: 220}}>{label}</Big>
    <div style={{width: (v / max) * 760 * k, height: 70, background: color, border: `5px solid ${C.ink}`, borderRadius: 14}} />
    <Big size={44}>{text}</Big>
  </div>
);

// ------------------------------------------------------------------ 0. duel

const Duel: React.FC = () => {
  const t = useT();
  const k = useA('Two ceiling fans');
  const w1 = useE('One draws about 75 watts', 1);
  const w2 = useE('The other draws about 30', 1);
  const price = useA('costs roughly twice as much');
  const q = useA('Which one is cheaper');
  const clock = useA('That depends on one number');
  return (
    <>
      {[{x: 160, w: 75 * w1, p: '≈₹1,600', c: C.cost}, {x: 860, w: 30 * w2, p: '≈₹3,500', c: C.green}].map((f, i) => (
        <div key={i} style={{position: 'absolute', left: f.x, top: 140, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: k}}>
          <Fan size={340} spin={t * (300 + i * 40)} />
          <Meter w={f.w} size={260} color={f.c} />
          <div style={{opacity: price}}><Chip bg={C.snack} size={44}>{f.p}</Chip></div>
        </div>
      ))}
      <At x={710} y={420} k={q}><Big size={180} color={C.cost}>?</Big></At>
      <At x={1460} y={330} k={clock}><Clock size={220} p={(t * 0.2) % 1} color={C.ticket} /></At>
      <At x={1460} y={500} k={clock}><Chip>hours a day</Chip></At>
      <Footnote at={at('Two ceiling fans')}>Typical 75 W vs 30 W (Digit, Apr 2026) · price midpoints: our calculation</Footnote>
    </>
  );
};

const Ahead: React.FC = () => {
  const t = useT();
  const k = useA('In this video we open up both fans');
  const items = [
    {k: useA('why the old motor wastes power'), t: 'the heat'},
    {k: useA('how the new one uses magnets'), t: 'the magnets'},
    {k: useA('what the stars on the box'), t: 'the stars'},
    {k: useA('and the simple sum'), t: 'the sum'},
  ];
  return (
    <>
      <At x={480} y={500} k={k}><Fan size={460} spin={t * 60} /></At>
      <Big size={56} color={C.muted} style={{position: 'absolute', left: 980, top: 220, opacity: k}}>WHAT'S AHEAD</Big>
      {items.map((x, i) => (
        <div key={i} style={{position: 'absolute', left: 980, top: 320 + i * 120, display: 'flex', alignItems: 'center', gap: 24,
          opacity: Math.min(1, x.k * 1.4), transform: `translateX(${(1 - x.k) * 120}px)`}}>
          <div style={{width: 66, height: 66, borderRadius: 33, background: [C.cost, C.ticket, C.snack, C.green][i], color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 38}}>{i + 1}</div>
          <Big size={56}>{x.t}</Big>
        </div>
      ))}
    </>
  );
};

// ------------------------------------------------------------------ 2. tags and meters

const Tags: React.FC = () => {
  const k = useA('the numbers on the tags');
  const a = useE('A basic ordinary fan in India costs', 1);
  const b = useE('A good BLDC fan', 1);
  const dbl = useA('costs a bit more than double');
  const mag = useA('A consumer magazine that tested');
  return (
    <>
      <Title k={k}>The price tags</Title>
      <div style={{position: 'absolute', left: 140, top: 300, display: 'flex', flexDirection: 'column', gap: 50}}>
        <Bar label="ordinary" v={2000} max={4500} k={a} color={C.ticket} text="₹1,200–2,000" />
        <Bar label="BLDC" v={4500} max={4500} k={b} color={C.green} text="₹2,500–4,500" />
      </div>
      <At x={760} y={640} k={dbl}><Chip bg={C.cost} fg="#fff" size={48}>≈2.2× at the midpoints (our calculation)</Chip></At>
      <At x={760} y={770} k={mag}><Chip size={34}>tested BLDC fans 2023: printed ₹3,825–5,225</Chip></At>
      <Footnote at={at('the numbers on the tags')}>Digit, Apr 2026 · Consumer VOICE, Mar 2023</Footnote>
    </>
  );
};

const Watts: React.FC = () => {
  const k = useA('Now the numbers on the meter');
  const a = useE('An ordinary fan draws roughly', 1);
  const b = useE('A five-star BLDC fan draws', 1);
  const pct = useA('the new fan uses 60 percent less');
  const gap = useA('So where do those extra 45 watts go');
  return (
    <>
      <Title k={k}>The meter</Title>
      <div style={{position: 'absolute', left: 140, top: 300, display: 'flex', flexDirection: 'column', gap: 50}}>
        <Bar label="ordinary" v={75} max={90} k={a} color={C.ticket} text="70–90 W" />
        <Bar label="BLDC" v={30} max={90} k={b} color={C.green} text="25–35 W" />
      </div>
      <At x={760} y={640} k={pct}><Chip bg={C.green} fg="#fff" size={48}>75 → 30 W: 60% less (our calculation)</Chip></At>
      <At x={1450} y={520} k={gap}><div style={{textAlign: 'center'}}><Big size={160} color={HEAT}>45 W</Big><Big size={40}>where does it go?</Big></div></At>
      <Footnote at={at('Now the numbers on the meter')}>Digit, Apr 2026 · CEEW, Oct 2023</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 3. inside the old fan

const OldMotor: React.FC = () => {
  const t = useT();
  const k = useA('Open the ordinary fan');
  const stator = useA('called the stator');
  const field = useA('make a magnetic field that spins around');
  const nomag = useA('The rotor inside has no magnets');
  const cur = useE('the spinning field induces electric currents', 1);
  return (
    <>
      <Title k={k}>Inside the old fan</Title>
      <At x={620} y={580} k={k}><Induction size={640} t={field > 0 ? t : 0} cur={cur} /></At>
      <At x={1350} y={330} k={stator}><Chip bg="#b87a4b" fg="#fff">stator: fixed coils (AC)</Chip></At>
      <At x={1350} y={450} k={field}><Chip bg={C.green} fg="#fff">rotating magnetic field</Chip></At>
      <At x={1350} y={570} k={nomag}><Chip>rotor: no magnets</Chip></At>
      <At x={1350} y={690} k={cur}><Chip bg="#d4824a" fg="#fff">induced currents in the bars</Chip></At>
      <Footnote at={at('Open the ordinary fan')}>Electronic Design, Nov 2012: how induction motors operate</Footnote>
    </>
  );
};

const Slip: React.FC = () => {
  const t = useT();
  const k = useA("Here's the catch");
  const slip = useE('The rotor never quite catches up', 1);
  const heat = useE("But currents flowing through the rotor's copper", 1.4);
  const loss = useA('Engineers call these rotor copper losses');
  return (
    <>
      <At x={620} y={560} k={k}><Induction size={640} t={t} cur={1} slip={slip} heat={heat} /></At>
      <At x={1350} y={330} k={slip}><Chip bg={C.snack} size={48}>lag = "slip"</Chip></At>
      <At x={1350} y={470} k={heat}><Chip bg={HEAT} fg="#fff" size={44}>current in copper → heat</Chip></At>
      <At x={1350} y={610} k={loss}><Chip size={40}>rotor copper losses ↓ efficiency</Chip></At>
      <Footnote at={at("Here's the catch")}>Electronic Design, Nov 2012</Footnote>
    </>
  );
};

const Regulator: React.FC = () => {
  const t = useT();
  const k = useA("There's more waste outside the motor");
  const reg = useE('Ordinary fans are slowed down', 1.2);
  const warm = useA('is warming up the motor');
  return (
    <>
      <At x={560} y={500} k={k}><Knob size={360} turn={reg} heat={reg * (0.6 + 0.4 * Math.sin(t * 5))} /></At>
      <At x={560} y={800} k={reg}><Chip size={40}>capacitor / resistor regulator</Chip></At>
      <At x={1300} y={480} k={warm}><div style={{textAlign: 'center'}}><Big size={60}>your bill pays for</Big><Big size={90} color={HEAT}>warmth</Big><Big size={60}>not just air</Big></div></At>
      <Footnote at={at("There's more waste outside the motor")}>Consumer VOICE, Mar 2023</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 4. Tik's break

const TikBreak: React.FC = () => {
  const k = useA('Quick pause while the fan spins down');
  const made = useA("how they're made"), moved = useA('how they move'), priced = useA('and what they really cost');
  const c1 = useA("We've worked out why a pencil"), c2 = useA('and how an Indian mango');
  const sub = useA('tap subscribe'), press = useE('tap subscribe', 0.25, 0.9);
  const VCard: React.FC<{k: number; top: number; title: string; art: React.ReactNode}> = ({k: kk, top, title, art}) => (
    <div style={{position: 'absolute', left: 900, top, width: 640, height: 190, background: C.panel, borderRadius: 24, overflow: 'hidden',
      boxShadow: '0 20px 50px rgba(29,43,83,.16)', opacity: kk, transform: `scale(${0.7 + 0.3 * kk})`, transformOrigin: 'left center'}}>
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 200, background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{art}</div>
      <Big size={24} color={C.muted} style={{position: 'absolute', left: 226, top: 26}}>ON THIS CHANNEL</Big>
      <Big size={38} style={{position: 'absolute', left: 226, top: 62, width: 390}}>{title}</Big>
    </div>
  );
  return (
    <>
      <div style={{position: 'absolute', left: 900, top: 90, width: 900, opacity: k, transform: `translateY(${(1 - k) * 40}px)`}}>
        <Big size={40} color={C.muted}>THIS CHANNEL</Big>
        <div style={{display: 'flex', gap: 20, marginTop: 14}}>
          {[{k: made, t: 'Made', c: C.ticket}, {k: moved, t: 'Moved', c: C.green}, {k: priced, t: 'Priced', c: C.snack}].map((x) => (
            <div key={x.t} style={{opacity: x.k, transform: `scale(${0.6 + 0.4 * x.k})`}}><Chip bg={x.c} fg="#fff" size={46}>{x.t}</Chip></div>
          ))}
        </div>
      </div>
      <VCard k={c1} top={300} title="Why a pencil costs less than ₹5" art={<div style={{transform: 'rotate(-30deg)'}}><Pencil w={170} /></div>} />
      <VCard k={c2} top={520} title="How an Indian mango gets to America" art={<div style={{position: 'relative'}}><Mango size={110} /><div style={{position: 'absolute', left: 40, top: -30}}><Plane w={110} /></div></div>} />
      <div style={{position: 'absolute', left: 900, top: 760, opacity: sub, transform: `scale(${(0.6 + 0.4 * sub) * (1 - 0.08 * Math.sin(press * Math.PI))})`, transformOrigin: 'left center'}}>
        <div style={{background: press > 0.5 ? C.muted : C.cost, color: '#fff', borderRadius: 16, padding: '18px 30px', fontFamily: 'Inter', fontWeight: 800,
          fontSize: 40, boxShadow: '0 10px 0 rgba(29,43,83,.85)'}}>{press > 0.5 ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'}</div>
      </div>
    </>
  );
};

// ------------------------------------------------------------------ 5. inside the new fan

const NewMotor: React.FC = () => {
  const t = useT();
  const k = useA("The BLDC fan's motor is turned inside out");
  const still = useA('The coils stay still');
  const mags = useA('carries permanent magnets');
  const none = useA('Nothing has to be induced');
  return (
    <>
      <Title k={k}>Inside the new fan</Title>
      <At x={620} y={580} k={k}><Bldc size={640} t={t} drive={mags} /></At>
      <At x={1350} y={360} k={still}><Chip bg="#d4824a" fg="#fff">coils: still</Chip></At>
      <At x={1350} y={480} k={mags}><Chip bg={C.cost} fg="#fff">spinning ring: magnets</Chip></At>
      <At x={1350} y={600} k={none}><Chip>nothing to induce</Chip></At>
      <Footnote at={at("The BLDC fan's motor is turned inside out")}>Wikipedia: brushless DC motor · Consumer VOICE, Mar 2023</Footnote>
    </>
  );
};

const Brain: React.FC = () => {
  const t = useT();
  const k = useA('So who makes it turn');
  const board = useA('A small circuit board');
  const sw = useA('It switches direct current');
  const sens = useA('it either reads tiny sensors');
  const emf = useA('or it listens to the voltage');
  return (
    <>
      <At x={560} y={560} k={k}><Bldc size={600} t={t} drive={sw} sensor={sens > 0.5} /></At>
      <At x={1330} y={360} k={board}><Board w={380} glow={sw} /></At>
      <At x={1330} y={560} k={sw}><Chip size={40}>switches coil after coil</Chip></At>
      <At x={1330} y={670} k={sens}><Chip bg={C.green} fg="#fff" size={36}>sensors feel the magnets</Chip></At>
      <At x={1330} y={770} k={emf}><Chip size={36}>or reads the coils' voltage</Chip></At>
      <Footnote at={at('So who makes it turn')}>Wikipedia: brushless DC motor (Hall sensors or back-EMF)</Footnote>
    </>
  );
};

const NoLoss: React.FC = () => {
  const t = useT();
  const k = useA('And because no current has to flow');
  const zero = useA('has no rotor copper losses at all');
  const found = useA("That's where most of the missing 45 watts");
  return (
    <>
      <At x={480} y={540} k={k}><Induction size={460} t={t} cur={1} heat={1} slip={1} /></At>
      <At x={1120} y={540} k={k}><Bldc size={460} t={t} drive={1} /></At>
      <At x={480} y={850} k={k}><Chip bg={HEAT} fg="#fff">hot rotor</Chip></At>
      <At x={1120} y={850} k={zero}><Chip bg={C.green} fg="#fff">0 rotor copper losses</Chip></At>
      <At x={1560} y={300} k={found} rot={-5}><Chip bg={C.snack} size={46}>the missing 45 W</Chip></At>
      <Footnote at={at('And because no current has to flow')}>Electronic Design, Nov 2012</Footnote>
    </>
  );
};

const Bonus: React.FC = () => {
  const t = useT();
  const k = useA("There's a bonus");
  const speed = useA('speed can be set electronically');
  const wall = useA('without the lossy regulator');
  const dips = useA('cope better with voltage dips');
  return (
    <>
      <At x={480} y={480} k={k}><Board w={420} glow={speed} /></At>
      <At x={480} y={760} k={speed}><Chip bg={C.green} fg="#fff">electronic speed control</Chip></At>
      <At x={1200} y={420} k={wall}><div style={{position: 'relative'}}><Knob size={240} turn={0.5} /><div style={{position: 'absolute', left: -20, right: -20, top: '50%', height: 14, background: C.cost, transform: 'rotate(-30deg)', borderRadius: 7}} /></div></At>
      <At x={1200} y={720} k={dips}>
        <svg width={420} height={120} viewBox="0 0 420 120"><path d={`M0 60 ${Array.from({length: 42}, (_, i) => `L${i * 10} ${60 + (i > 15 && i < 22 ? 30 : 0) + Math.sin(t * 6 + i) * 3}`).join(' ')}`} stroke={C.ticket} strokeWidth={5} fill="none" /></svg>
        <Chip size={34}>copes better with voltage dips</Chip>
      </At>
      <Footnote at={at("There's a bonus")}>Consumer VOICE, Mar 2023 · Digit, Apr 2026</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 6. why it costs more

const Cost: React.FC = () => {
  const k = useA('why isn\'t every fan built this way');
  const cheap = useA('Because the old design is cheap');
  const extra = useA('The new fan needs magnets and electronics');
  const trade = useA("It's a trade you'll see again");
  const left = ['copper', 'iron', 'capacitor'];
  const right = ['copper', 'iron', 'magnets', 'circuit board'];
  return (
    <>
      <div style={{position: 'absolute', left: 160, top: 220, opacity: cheap}}>
        <Big size={48}>induction</Big>
        {left.map((x) => <div key={x} style={{marginTop: 14}}><Chip size={40}>{x}</Chip></div>)}
        <div style={{marginTop: 24}}><Chip bg={C.green} fg="#fff" size={40}>cheap · proven</Chip></div>
      </div>
      <div style={{position: 'absolute', left: 760, top: 220, opacity: k}}>
        <Big size={48}>BLDC</Big>
        {right.map((x, i) => <div key={x} style={{marginTop: 14, opacity: i < 2 ? 1 : extra}}><Chip bg={i < 2 ? C.panel : C.snack} size={40}>{i < 2 ? x : `+ ${x}`}</Chip></div>)}
      </div>
      <At x={1450} y={460} k={trade}><div style={{textAlign: 'center'}}><Big size={56}>pay more once</Big><Big size={44} color={C.muted}>or</Big><Big size={56}>a little every month</Big></div></At>
      <Footnote at={at('Because the old design is cheap')}>Electronic Design, Nov 2012: induction motors stay popular because they are cost-effective</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 7. stars

const Label: React.FC = () => {
  const k = useA('every ceiling fan sold in India');
  const stars = useE('The stars measure how much air', 2);
  const one = useA('A one-star fan has to save');
  const five = useA('and a five-star fan more than 50');
  const most = useA('Most five-star fans on the market');
  return (
    <>
      <At x={560} y={300} k={k}><Chip bg={C.ticket} fg="#fff" size={44}>star label mandatory from 1 Jan 2023</Chip></At>
      <At x={560} y={470} k={k}><Stars n={Math.round(5 * stars)} size={90} /></At>
      <At x={560} y={640} k={stars}><Big size={52}>air delivered ÷ watts</Big></At>
      <At x={1380} y={340} k={one}><div style={{display: 'flex', alignItems: 'center', gap: 14}}><Stars n={1} size={40} /><Big size={44}>≥30% saving</Big></div></At>
      <At x={1380} y={470} k={five}><div style={{display: 'flex', alignItems: 'center', gap: 14}}><Stars n={5} size={40} /><Big size={44}>&gt;50%</Big></div></At>
      <At x={1380} y={620} k={most}><Chip bg={C.green} fg="#fff" size={40}>most 5★ fans: BLDC</Chip></At>
      <Footnote at={at('every ceiling fan sold in India')}>Tribune India, Jan 2023 · CEEW, Oct 2023 · label drawn by us</Footnote>
    </>
  );
};

const Homes: React.FC = () => {
  const k = useA('only 3 percent of households');
  const fans = useE('And around 40 million new ceiling fans', 1.6);
  return (
    <>
      <div style={{position: 'absolute', left: 140, top: 230, opacity: k}}>
        <Big size={40} color={C.muted}>FAN-OWNING HOMES WITH A STAR-RATED FAN, 2020</Big>
        <div style={{marginTop: 20}}><Houses n={100} lit={3} /></div>
        <Big size={90} color={C.snack}>3 in 100</Big>
      </div>
      <div style={{position: 'absolute', left: 1260, top: 300, opacity: Math.min(1, fans * 3)}}>
        <Big size={120} color={C.ticket}>{count(fans, 40)} million</Big>
        <Big size={40}>ceiling fans sold a year</Big>
      </div>
      <Footnote at={at('only 3 percent of households')}>CEEW, Oct 2023</Footnote>
    </>
  );
};

const Prices: React.FC = () => {
  const k = useA('The label changed prices too');
  const pct = useA('makers expected fans to get 8 to 20 percent costlier');
  const avg = useE('One study found the average five-star fan', 1);
  const shop = useA('Shop around');
  return (
    <>
      <At x={560} y={260} k={pct}><Chip bg={C.cost} fg="#fff" size={48}>+8–20% expected (2023)</Chip></At>
      <At x={560} y={380} k={pct}><Chip size={36}>market ≈ ₹10,000 crore</Chip></At>
      <div style={{position: 'absolute', left: 900, top: 260, opacity: avg, display: 'flex', alignItems: 'flex-end', gap: 60}}>
        <div style={{textAlign: 'center'}}><Big size={50}>₹1,500</Big><div style={{width: 150, height: 90 * avg, background: C.ticket, border: `5px solid ${C.ink}`, borderRadius: 12}} /><Big size={28}>unrated 75 W</Big></div>
        <div style={{textAlign: 'center'}}><Big size={50} color={C.green}>₹7,600</Big><div style={{width: 150, height: 450 * avg, background: C.green, border: `5px solid ${C.ink}`, borderRadius: 12}} /><Big size={28}>average 5★ (list)</Big></div>
      </div>
      <At x={560} y={620} k={shop}><Chip bg={C.snack} size={40}>list price ≠ shop price</Chip></At>
      <Footnote at={at('The label changed prices too')}>Tribune India, Jan 2023 · CEEW, Oct 2023 (average list prices)</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 8. the sum

const Sum: React.FC = () => {
  const k = useA('does the extra price pay back');
  const w = useA('Take the watts you');
  const h = useA('multiply by the hours');
  const p = useA('and by your price per unit');
  const parts = [{k: w, t: '45 W saved'}, {k: h, t: '× hours a day'}, {k: p, t: '× ₹ per unit'}];
  return (
    <>
      <Title k={k}>The sum</Title>
      <div style={{position: 'absolute', left: 160, top: 360, display: 'flex', gap: 30}}>
        {parts.map((x) => <div key={x.t} style={{opacity: x.k, transform: `scale(${0.7 + 0.3 * x.k})`}}><Chip size={60}>{x.t}</Chip></div>)}
      </div>
      <At x={960} y={640} k={p}><Big size={70} color={C.green}>= what you save each year</Big></At>
    </>
  );
};

const Payback: React.FC = () => {
  const t = useT();
  const k = useA('One published example runs a fan 12 hours');
  const run = useA('The ordinary fan costs about 2,300 rupees');
  const m13 = useA('comes back in about 13 months');
  const six = useA('Now run it only 6 hours a day');
  const y2 = useA('takes a little over two years');
  const dep = useA('but the answer depends on how you use it');
  const hours = six > 0.5 ? 6 : 12;
  return (
    <>
      <div style={{position: 'absolute', left: 140, top: 180, opacity: k}}>
        <Big size={40} color={C.muted}>HOURS A DAY</Big>
        <div style={{width: 760, height: 24, background: '#e6e9ef', borderRadius: 12, marginTop: 20, position: 'relative', border: `4px solid ${C.ink}`}}>
          <div style={{position: 'absolute', left: `${(hours / 16) * 100}%`, top: -22, width: 60, height: 60, borderRadius: 30, background: C.ticket, border: `5px solid ${C.ink}`, transform: 'translateX(-50%)'}} />
        </div>
        <Big size={80} style={{marginTop: 30}}>{hours} h · ₹7/unit</Big>
      </div>
      <div style={{position: 'absolute', left: 140, top: 520, opacity: run * (1 - six)}}>
        <Chip size={40}>₹2,300 vs ₹920 a year</Chip>
      </div>
      <div style={{position: 'absolute', left: 140, top: 520, opacity: six}}>
        <Chip size={40}>saves ≈ ₹690 a year (our calculation)</Chip>
      </div>
      <div style={{position: 'absolute', left: 1080, top: 240, textAlign: 'center'}}>
        <Clock size={240} p={(t * 0.15) % 1} color={six > 0.5 ? C.cost : C.green} />
        <Big size={110} color={C.green} style={{opacity: m13 * (1 - six)}}>13 months</Big>
        <Big size={110} color={C.cost} style={{opacity: y2, marginTop: -120}}>≈2.2 years</Big>
        <Big size={36} style={{opacity: m13}}>to earn back ₹1,500</Big>
      </div>
      <At x={560} y={760} k={dep}><Chip bg={C.snack} size={44}>depends on your hours</Chip></At>
      <Footnote at={at('One published example runs a fan 12 hours')}>12-hour example: Digit, Apr 2026 · 6-hour example: our calculation</Footnote>
    </>
  );
};

const Big40: React.FC = () => {
  const t = useT();
  const k = useA('Multiply that across a country');
  const tw = useE('could save 40 terawatt hours', 1.4);
  return (
    <>
      <div style={{position: 'absolute', left: 120, top: 220, width: 900, display: 'flex', flexWrap: 'wrap', gap: 10, opacity: k}}>
        {Array.from({length: 40}, (_, i) => <Fan key={i} size={90} spin={t * 200 + i * 20} />)}
      </div>
      <div style={{position: 'absolute', left: 1150, top: 320, opacity: Math.min(1, tw * 3)}}>
        <Big size={150} color={C.green}>{Math.round(40 * tw)} TWh</Big>
        <Big size={40}>a year, potential (5★ fans)</Big>
      </div>
      <Footnote at={at('Multiply that across a country')}>CEEW, Oct 2023</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 10. spin-down

const Recap: React.FC = () => {
  const t = useT();
  const k = useA("So that's the difference");
  const items = [
    {k: useA('An old motor that wastes power'), t: 'heat in the old rotor'},
    {k: useA('A new one with magnets'), t: 'magnets + a little brain'},
    {k: useA('A star label that tells you'), t: 'the star label'},
    {k: useA('And a sum that only you can finish'), t: 'your hours × ₹'},
  ];
  const next = useA('Next time');
  return (
    <>
      <Big size={56} color={C.muted} style={{position: 'absolute', left: 140, top: 140, opacity: k}}>RECAP</Big>
      {items.map((s, i) => (
        <div key={i} style={{position: 'absolute', left: 140, top: 240 + i * 110, display: 'flex', alignItems: 'center', gap: 22,
          opacity: Math.min(1, s.k * 1.4), transform: `translateX(${(1 - s.k) * 100}px)`}}>
          <div style={{width: 58, height: 58, borderRadius: 29, background: C.green, color: '#fff', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 34}}>✓</div>
          <Big size={52}>{s.t}</Big>
        </div>
      ))}
      <At x={1200} y={460} k={k}><Fan size={340} spin={t * Math.max(30, 300 - (t - at("So that's the difference")) * 12)} /></At>
      <At x={1200} y={800} k={next}><div style={{display: 'flex', alignItems: 'center', gap: 20}}><Big size={40} color={C.muted}>NEXT</Big><Tower h={200} /></div></At>
    </>
  );
};

export const SCENES: Scene[] = [
  {anchor: 'Two ceiling fans', el: Duel},
  {anchor: 'In this video we open up both fans', el: Ahead},
  {anchor: 'the numbers on the tags', el: Tags},
  {anchor: 'Now the numbers on the meter', el: Watts},
  {anchor: 'Open the ordinary fan', el: OldMotor},
  {anchor: "Here's the catch", el: Slip},
  {anchor: "There's more waste outside the motor", el: Regulator},
  {anchor: 'Quick pause while the fan spins down', el: TikBreak},
  {anchor: "The BLDC fan's motor is turned inside out", el: NewMotor},
  {anchor: 'So who makes it turn', el: Brain},
  {anchor: 'And because no current has to flow', el: NoLoss},
  {anchor: "There's a bonus", el: Bonus},
  {anchor: "why isn't every fan built this way", el: Cost},
  {anchor: 'every ceiling fan sold in India', el: Label},
  {anchor: 'only 3 percent of households', el: Homes},
  {anchor: 'The label changed prices too', el: Prices},
  {anchor: 'does the extra price pay back', el: Sum},
  {anchor: 'One published example runs a fan 12 hours', el: Payback},
  {anchor: 'Multiply that across a country', el: Big40},
  {anchor: "So that's the difference", el: Recap},
];

const R = {x: 1690, y: 800, s: 0.55};
const BRK = {x: 470, y: 560, s: 1.0};
export const TIK: TikMove[] = [
  {anchor: 'Two ceiling fans', ...R, pose: 'idle', look: -1},
  {anchor: 'Which one is cheaper', ...R, pose: 'think', look: -1},
  {anchor: 'In this video we open up both fans', ...R, pose: 'cheer', look: -1},
  {anchor: 'the numbers on the tags', ...R, pose: 'point', look: -1},
  {anchor: 'So where do those extra 45 watts go', ...R, pose: 'shock', look: -1},
  {anchor: 'Open the ordinary fan', ...R, pose: 'point', look: -1},
  {anchor: "Here's the catch", ...R, pose: 'think', look: -1},
  {anchor: 'Engineers call these rotor copper losses', ...R, pose: 'shock', look: -1},
  {anchor: "There's more waste outside the motor", ...R, pose: 'point', look: -1},
  {anchor: 'Quick pause while the fan spins down', ...BRK, pose: 'cheer', look: 1},
  {anchor: "I'm Tik", ...BRK, pose: 'point', look: 1},
  {anchor: "We've worked out why a pencil", ...BRK, pose: 'think', look: 1},
  {anchor: 'tap subscribe', ...BRK, pose: 'point', look: 1},
  {anchor: "let's open the new fan", ...BRK, pose: 'cheer', look: 1},
  {anchor: "The BLDC fan's motor is turned inside out", ...R, pose: 'point', look: -1},
  {anchor: 'So who makes it turn', ...R, pose: 'think', look: -1},
  {anchor: 'A permanent magnet rotor has no rotor copper', ...R, pose: 'cheer', look: -1},
  {anchor: "There's a bonus", ...R, pose: 'point', look: -1},
  {anchor: "why isn't every fan built this way", ...R, pose: 'think', look: -1},
  {anchor: 'every ceiling fan sold in India', ...R, pose: 'point', look: -1},
  {anchor: 'only 3 percent of households', ...R, pose: 'shock', look: -1},
  {anchor: 'The label changed prices too', ...R, pose: 'think', look: -1},
  {anchor: 'does the extra price pay back', ...R, pose: 'think', look: -1},
  {anchor: 'Now run it only 6 hours a day', ...R, pose: 'point', look: -1},
  {anchor: 'Multiply that across a country', ...R, pose: 'cheer', look: -1},
  {anchor: "So that's the difference", ...R, pose: 'idle', look: -1},
  {anchor: 'Next time', ...R, pose: 'point', look: -1},
];

export const FX: Fx[] = [
  {anchor: 'Which one is cheaper', file: 'sfx/pop.mp3', vol: 0.18},
  {anchor: 'So where do those extra 45 watts go', file: 'sfx/ding.mp3', vol: 0.16},
  {anchor: 'Ordinary fans are slowed down', file: 'sfx/pop.mp3', vol: 0.16, d: 0.5},
  {anchor: 'tap subscribe', file: 'sfx/pop.mp3', vol: 0.22, d: 0.9},
  {anchor: 'A permanent magnet rotor has no rotor copper', file: 'sfx/ding.mp3', vol: 0.16},
  {anchor: 'and a five-star fan more than 50', file: 'sfx/ding.mp3', vol: 0.16},
  {anchor: 'comes back in about 13 months', file: 'sfx/pop.mp3', vol: 0.18},
  {anchor: 'takes a little over two years', file: 'sfx/pop.mp3', vol: 0.18},
];
