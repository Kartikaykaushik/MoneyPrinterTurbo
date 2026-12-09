// T004 "How an Indian mango gets to America": every scene and reveal is keyed to the phrase that says it.
// Anchors sit inside one clause of script.md (no punctuation inside), so they survive any caption split.
// Figures follow script.md / research.md; "our calculation" marks derived numbers.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, Footnote, Tub, useEase, useSpringAt} from '../kit';
import {Cutaway} from '../T003/art';
import {at} from './timing';
import {At, Big, Box, Bug, Building, Chip, Clock, Conveyor, Crate, Dial, Earth, Figure, Form, Mango, MangoCut, Pencil, Pin, Plane, Radura, RouteMap, Ship, Tree} from './art';
import type {Fx, Scene, TikMove} from '../episode';

const useA = (p: string, d = 0, cfg: {damping?: number; stiffness?: number} = {}) => useSpringAt(at(p) + d, cfg);
const useE = (p: string, dur = 0.6, d = 0) => useEase(at(p) + d, at(p) + d + dur);
const useT = () => useCurrentFrame() / 30;
const Title: React.FC<{children: React.ReactNode; k?: number; x?: number}> = ({children, k = 1, x = 110}) => (
  <Big size={70} style={{position: 'absolute', left: x, top: 90, opacity: k, transform: `translateY(${(1 - k) * 30}px)`}}>{children}</Big>
);
const Card: React.FC<{x: number; y: number; w: number; h: number; k: number; children: React.ReactNode}> = ({x, y, w, h, k, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: C.panel, borderRadius: 28, opacity: Math.min(1, k * 1.4),
    transform: `scale(${0.8 + 0.2 * k})`, boxShadow: '0 24px 60px rgba(29,43,83,.14)', display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', gap: 14}}>{children}</div>
);
const count = (k: number, n: number) => Math.round(n * Math.min(1, Math.max(0, k))).toLocaleString('en-US');

// ------------------------------------------------------------------ 0. cold open

const Zapped: React.FC = () => {
  const zap = useE('zapped with radiation', 1.2);
  const insp = useA('while an American inspector watched');
  const fly = useE('Then it flew farther', 2.2);
  const form = useA('reached American airports');
  const stamp = useA('turned away over a single form', 0.4, {damping: 10});
  const shrink = 1 - 0.55 * Math.min(1, fly * 2);
  return (
    <>
      <At x={560} y={520} k={1} style={{transform: `translate(-50%,-50%) scale(${shrink})`, opacity: 1 - Math.min(1, fly * 2.5)}}><MangoCut w={620} scan={zap > 0 && zap < 1 ? zap : -1} /></At>
      <At x={1000} y={330} k={insp}><div style={{display: 'flex', alignItems: 'flex-end', gap: 12}}><Figure h={220} color={C.ticket} /><Chip size={34}>US inspector</Chip></div></At>
      {fly > 0 && <At x={600} y={500} k={Math.min(1, fly * 3)}><RouteMap w={860} p={fly} plane /></At>}
      <At x={1360} y={470} k={form} rot={4}><Form w={300} stamp="rejected" stampK={stamp} /></At>
      <Footnote at={at('Then it flew farther')}>Mumbai → San Francisco ≈13,500 km: our calculation (great circle)</Footnote>
    </>
  );
};

const Ahead: React.FC = () => {
  const k = useA('This is the journey of an Indian mango');
  const items = [
    {k: useA('why America kept these mangoes out'), t: 'the 18-year wall'},
    {k: useA('what the radiation actually does'), t: 'the radiation room'},
    {k: useA('who signs off in a room'), t: 'the US inspector'},
    {k: useA('why the fruit has to fly'), t: 'the flight'},
    {k: useA('and how one form sank'), t: 'the form'},
  ];
  return (
    <>
      <At x={430} y={500} k={k}><Mango size={420} /></At>
      <Big size={56} color={C.muted} style={{position: 'absolute', left: 900, top: 160, opacity: k}}>WHAT'S AHEAD</Big>
      {items.map((x, i) => (
        <div key={i} style={{position: 'absolute', left: 900, top: 250 + i * 112, display: 'flex', alignItems: 'center', gap: 24,
          opacity: Math.min(1, x.k * 1.4), transform: `translateX(${(1 - x.k) * 120}px)`}}>
          <div style={{width: 66, height: 66, borderRadius: 33, background: [C.ticket, C.green, C.snack, C.cost, C.ink][i], color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 38}}>{i + 1}</div>
          <Big size={54}>{x.t}</Big>
        </div>
      ))}
    </>
  );
};

// ------------------------------------------------------------------ 2. eighteen years of no

const Hitchhikers: React.FC = () => {
  const k = useA('Start on a mango tree in India');
  const ride = useA('a possible ride for insects');
  const cards = [
    {k: useA('seven kinds of fruit fly'), n: 7, t: 'fruit flies', b: 'fly' as const},
    {k: useA('five kinds of scale insect'), n: 5, t: 'scale insects', b: 'scale' as const},
    {k: useA('and two kinds of weevil'), n: 2, t: 'weevils', b: 'weevil' as const},
  ];
  return (
    <>
      <At x={400} y={540} k={k}><Tree w={560} fruit={k} /></At>
      <At x={420} y={180} k={ride}><Chip bg={C.snack}>possible stowaways</Chip></At>
      {cards.map((c, i) => (
        <Card key={i} x={760 + i * 300} y={330} w={270} h={380} k={c.k}>
          <Bug kind={c.b} size={130} />
          <Big size={110} color={C.cost}>{c.n}</Big>
          <Big size={36}>{c.t}</Big>
        </Card>
      ))}
      <Footnote at={at('When the US wrote its rules')}>Pest list: US Federal Register proposed rule, Nov 2006 (APHIS)</Footnote>
    </>
  );
};

const SeedWeevil: React.FC = () => {
  const k = useA('The sneakiest is the mango seed weevil');
  const path = useE('The grub tunnels through the flesh', 2.4);
  const heal = useE('and the tunnel heals behind it', 1.2);
  const mark = useA('the mark it left is barely visible');
  const cant = useA("You can't sort out a mango");
  return (
    <>
      <Title k={k}>The bug inside the seed</Title>
      <At x={620} y={590} k={k}><MangoCut w={720} path={path} heal={heal} /></At>
      <At x={1330} y={380} k={k}><Bug kind="weevil" size={200} /></At>
      <At x={1330} y={540} k={k}><Chip>mango seed weevil</Chip></At>
      <At x={1330} y={680} k={mark} rot={-3}><Chip bg={C.snack}>outside: barely visible</Chip></At>
      <At x={1330} y={800} k={cant}><Big size={44} color={C.cost}>can't sort what you can't see</Big></At>
      <Footnote at={at('The sneakiest is the mango seed weevil')}>Queensland Government: mango seed weevil</Footnote>
    </>
  );
};

const Ban: React.FC = () => {
  const t = useT();
  const k = useA('So for 18 years');
  const yrs = useE('So for 18 years', 1.8);
  const deal = useA('In 2006 the two governments agreed');
  const open = useE('and in 2007 the first boxes', 0.8);
  const ticket = useA('The ticket in was a treatment');
  return (
    <>
      <Card x={140} y={240} w={520} h={460} k={k}>
        <Big size={40} color={C.muted}>NO INDIAN MANGOES</Big>
        <Big size={190} color={C.cost}>{Math.round(18 * yrs)}</Big>
        <Big size={52}>years</Big>
      </Card>
      {/* padlock that opens in 2007 */}
      <svg width={300} height={450} viewBox="-100 -200 200 300" style={{position: 'absolute', left: 820, top: 230, opacity: k, transform: `rotate(${open < 0.5 ? Math.sin(t * 6) * 2 : 0}deg)`}}>
        <path d={`M-46 ${-20 - 50 * open} V${-70 - 50 * open} A46 46 0 0 1 46 ${-70 - 50 * open} V${-20 - 50 * open * 0.2}`} stroke={C.ink} strokeWidth={18} fill="none" strokeLinecap="round" />
        <rect x={-80} y={-30} width={160} height={120} rx={18} fill={open > 0.5 ? C.green : C.snack} stroke={C.ink} strokeWidth={8} />
        <circle cy={18} r={14} fill={C.ink} /><rect x={-5} y={18} width={10} height={36} fill={C.ink} />
      </svg>
      <At x={970} y={200} k={deal}><Chip bg={C.ticket} fg="#fff">2006: US + India agree</Chip></At>
      <At x={970} y={760} k={open}><div style={{display: 'flex', gap: 16}}><Chip bg={C.snack}>2007</Chip><Chip>Alphonso</Chip><Chip>Kesar</Chip></div></At>
      <At x={1460} y={500} k={ticket} rot={-6}><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}><Box w={220} /><Chip bg={C.green} fg="#fff">ticket = a treatment</Chip></div></At>
      <Footnote at={at('So for 18 years')}>Business Standard, Apr 2007 · USTR, Mar 2006 and May 2007</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 3. the dose

const Dose: React.FC = () => {
  const k = useA('The US rule says every mango');
  const v = useE('a dose of at least 400 gray', 1.4);
  const india = useA('and it must get it in India');
  const gray = useA('Gray is simply the unit');
  return (
    <>
      <Title k={k}>The ticket: a dose</Title>
      <At x={560} y={560} k={k}><Dial v={420 * v} size={760} /></At>
      <At x={560} y={860} k={v}><Chip bg={C.cost} fg="#fff">minimum 400 Gy</Chip></At>
      <At x={1300} y={420} k={india}><div style={{display: 'flex', alignItems: 'center', gap: 20}}><Mango size={150} /><Chip bg={C.green} fg="#fff">treated in India</Chip></div></At>
      <At x={1300} y={640} k={gray}><Chip size={36}>1 gray = how much radiation energy it absorbs</Chip></At>
      <Footnote at={at('The US rule says every mango')}>US Federal Register final rule, 12 Mar 2007 (7 CFR 319)</Footnote>
    </>
  );
};

const Sterile: React.FC = () => {
  const t = useT();
  const k = useA("Here's the clever part");
  const ster = useA('Quarantine doses only need to sterilise them');
  const breed = useA("can't start a population");
  const same = useA('A sterilised bug looks just like a healthy one');
  const rec = useA('They have to trust the record');
  const rem = useA('Remember that');
  const wob = Math.sin(t * 3) * 6;
  return (
    <>
      <At x={560} y={200} k={k}><Big size={64}>not kill: <span style={{color: C.green}}>sterilise</span></Big></At>
      <At x={380} y={520} k={k}><div style={{transform: `translateX(${wob}px)`}}><Bug kind="weevil" size={240} tag={ster > 0.5 ? 'sterile' : undefined} /></div></At>
      <At x={760} y={520} k={same}><div style={{transform: `translateX(${-wob}px)`}}><Bug kind="weevil" size={240} /></div></At>
      <At x={570} y={780} k={breed}><Chip bg={C.snack}>can't breed → no new population</Chip></At>
      <At x={570} y={360} k={same}><Big size={44} color={C.cost}>look identical</Big></At>
      <At x={1300} y={500} k={rec}><div style={{filter: `drop-shadow(0 0 ${20 * rec}px ${C.green})`}}><Form w={300} sign={1} /></div></At>
      <At x={1300} y={170} k={rem} rot={-4}><Chip bg={C.cost} fg="#fff">remember this</Chip></At>
      <Footnote at={at('Quarantine doses only need to sterilise them')}>USDA ERS, Amber Waves, June 2011</Footnote>
    </>
  );
};

const NotGas: React.FC = () => {
  const k = useA('Why radiation');
  const gas = useE('Because a grub buried inside the fruit', 1.4);
  const scan = useE('while radiation passes right through', 1.6);
  const cost = useA("It isn't the cheap option");
  const x3 = useE('can cost two to three times', 1);
  return (
    <>
      <Title k={k}>Why not a gas?</Title>
      <At x={560} y={520} k={k}><MangoCut w={560} path={1} gas={scan > 0 ? 0 : gas} scan={scan > 0 && scan < 1 ? scan : -1} /></At>
      <At x={560} y={820} k={gas}><Chip>gas: the buried grub doesn't breathe it</Chip></At>
      <div style={{position: 'absolute', left: 1100, top: 300, opacity: cost, display: 'flex', alignItems: 'flex-end', gap: 50}}>
        <div style={{textAlign: 'center'}}><div style={{width: 120, height: 90, background: '#cfd8dc', border: `5px solid ${C.ink}`, borderRadius: 12}} /><Big size={34}>fumigation</Big></div>
        <div style={{textAlign: 'center'}}><div style={{width: 120, height: 90 + 180 * x3, background: C.green, border: `5px solid ${C.ink}`, borderRadius: 12}} /><Big size={34}>irradiation</Big></div>
      </div>
      <At x={1330} y={760} k={x3}><Chip bg={C.snack}>≈ 2–3× the cost</Chip></At>
      <Footnote at={at('Why radiation')}>USDA ERS, June 2011: burrowing insects; cost estimate for irradiating fruit</Footnote>
    </>
  );
};

const NoGlow: React.FC = () => {
  const t = useT();
  const k = useA("the mango doesn't glow");
  const fda = useA("America's food regulator says");
  const fssai = useA("and India's food regulator says the same");
  const sym = useA('carries this symbol');
  return (
    <>
      <At x={420} y={500} k={k}><Mango size={380} /></At>
      <At x={420} y={800} k={k}>
        <svg width={360} height={90} viewBox="0 0 360 90"><rect width={360} height={90} rx={16} fill={C.panel} stroke={C.ink} strokeWidth={4} />
          <path d={`M20 45 ${Array.from({length: 32}, (_, i) => `L${20 + i * 10} ${45 + Math.sin(t * 8 + i) * 1.5}`).join(' ')}`} stroke={C.green} strokeWidth={4} fill="none" />
        </svg>
      </At>
      <At x={1000} y={330} k={fda}><Chip bg={C.ticket} fg="#fff">US FDA: not radioactive</Chip></At>
      <At x={1000} y={470} k={fssai}><Chip bg={C.green} fg="#fff">India FSSAI: same</Chip></At>
      <At x={1380} y={680} k={sym}><Radura size={260} /></At>
      <Footnote at={at("the mango doesn't glow")}>FDA: food irradiation, what you need to know · FSSAI guidance note, Dec 2018 · symbol redrawn by us</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 4. Tik's break

const TikBreak: React.FC = () => {
  const k = useA('Quick stop on the conveyor belt');
  const made = useA("how they're made"), moved = useA('how they move'), priced = useA('and what they really cost');
  const c1 = useA("We've opened up a pressure cooker"), c2 = useA("and we've chased a tub of cinema popcorn");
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
      <VCard k={c1} top={300} title="Why your pressure cooker whistles" art={<Cutaway w={150} lift={10} jet={1} />} />
      <VCard k={c2} top={520} title="Why cinema popcorn costs more than your ticket" art={<Tub size={120} />} />
      <div style={{position: 'absolute', left: 900, top: 760, opacity: sub, transform: `scale(${(0.6 + 0.4 * sub) * (1 - 0.08 * Math.sin(press * Math.PI))})`, transformOrigin: 'left center'}}>
        <div style={{background: press > 0.5 ? C.muted : C.cost, color: '#fff', borderRadius: 16, padding: '18px 30px', fontFamily: 'Inter', fontWeight: 800,
          fontSize: 40, boxShadow: '0 10px 0 rgba(29,43,83,.85)'}}>{press > 0.5 ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'}</div>
      </div>
    </>
  );
};

// ------------------------------------------------------------------ 5. the room in Navi Mumbai

const Vashi: React.FC = () => {
  const k = useA('the boxes that flew to America');
  const sign = useA('the export centre of the Maharashtra');
  const sent = useE('By late May it had sent', 1.6);
  const target = useA('against a target of 2,000', 0.2);
  return (
    <>
      <At x={560} y={480} k={k}><Building w={760} sign={sign > 0.5 ? 'EXPORT CENTRE · VASHI' : ''} /></At>
      <At x={560} y={820} k={sign}><Chip size={34}>Maharashtra State Agricultural Marketing Board</Chip></At>
      <div style={{position: 'absolute', left: 1080, top: 260, opacity: Math.min(1, sent * 3)}}>
        <Big size={36} color={C.muted}>SENT TO THE US BY 20 MAY 2025</Big>
        <div style={{width: 640, height: 70, background: '#e6e9ef', borderRadius: 35, marginTop: 20, position: 'relative', border: `4px solid ${C.ink}`}}>
          <div style={{width: `${(1413 / 2000) * 100 * sent}%`, height: '100%', background: C.green, borderRadius: 35}} />
          <div style={{position: 'absolute', left: '100%', top: -14, width: 6, height: 98, background: C.cost, opacity: target}} />
        </div>
        <Big size={110} color={C.green}>{count(sent, 1413)} t</Big>
        <Big size={40} color={C.cost} style={{opacity: target}}>season target 2,000 t</Big>
      </div>
      <Footnote at={at('the boxes that flew to America')}>Pune Pulse, 20 May 2025 (MSAMB figures)</Footnote>
    </>
  );
};

const Inspect: React.FC = () => {
  const t = useT();
  const k = useA('In that room stand American inspectors');
  const sign = useE('and sign a form called PPQ 203', 1.2, 0.4);
  const none = useA('No signature');
  const border = useE('a piece of the US border', 1.2);
  const pre = useA("That's what preclearance means");
  return (
    <>
      <At x={560} y={560} k={k}><Conveyor w={820} t={t} /></At>
      <At x={1080} y={520} k={k}><Figure h={240} color={C.ticket} /></At>
      <At x={1400} y={470} k={sign}><Form w={260} sign={sign} stamp={sign >= 1 ? 'ok' : null} stampK={sign >= 1 ? 1 : 0} /></At>
      <At x={1400} y={800} k={none} rot={-3}><Chip bg={C.cost} fg="#fff">no signature, no flight</Chip></At>
      <div style={{position: 'absolute', left: 140, top: 180, opacity: border, display: 'flex', alignItems: 'center', gap: 20}}>
        <div style={{width: 360 * border, height: 10, background: `repeating-linear-gradient(90deg, ${C.cost} 0 26px, transparent 26px 40px)`}} />
        <Big size={40}>US border → Mumbai</Big>
      </div>
      <At x={560} y={880} k={pre}><Chip bg={C.green} fg="#fff">= preclearance</Chip></At>
      <Footnote at={at('In that room stand American inspectors')}>Pune Pulse, May 2025 · US final rule, 2007 (joint APHIS–India preclearance)</Footnote>
    </>
  );
};

const Boxes: React.FC = () => {
  const k = useA('One week in May 2025');
  const n = useE('53,072 boxes', 1.6);
  const ships = useA('in 39 shipments');
  const tons = useA('about 186 tonnes');
  const per = useE('By our calculation', 0.8);
  return (
    <>
      <div style={{position: 'absolute', left: 140, top: 220, opacity: k}}>
        <Big size={40} color={C.muted}>11–18 MAY 2025</Big>
        <Big size={150}>{count(n, 53072)}</Big>
        <Big size={52}>boxes</Big>
        <div style={{display: 'flex', gap: 20, marginTop: 30}}>
          <div style={{opacity: ships}}><Chip>39 shipments</Chip></div>
          <div style={{opacity: tons}}><Chip>≈186 t</Chip></div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 140, top: 760, display: 'flex', gap: 10, opacity: k}}>
        {Array.from({length: 12}, (_, i) => <div key={i} style={{opacity: n * 12 > i ? 1 : 0.15}}><Box w={60} /></div>)}
      </div>
      <At x={1300} y={480} k={per}><Box w={420} open={per} /></At>
      <At x={1300} y={760} k={per}><Chip bg={C.snack} size={52}>≈3.5 kg a box</Chip></At>
      <Footnote at={at('One week in May 2025')}>Pune Pulse, May 2025 · kilos per box: our calculation</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 6. the flight

const SeaVsAir: React.FC = () => {
  const t = useT();
  const k = useA('Then the boxes head to the airport');
  const ship = useA('A ship would be cheaper');
  const clock = useE('but mangoes ripen on a clock', 3);
  const no = useA('sea freight simply takes too long');
  return (
    <>
      <At x={480} y={440} k={ship}><div style={{transform: `translateX(${Math.min(160, (t - at('A ship would be cheaper')) * 20)}px)`}}><Ship w={440} /></div></At>
      <At x={480} y={760} k={ship}><Chip>ship: cheaper</Chip></At>
      <At x={1000} y={480} k={clock}><Clock size={260} p={clock * 0.9} color={C.cost} /></At>
      <At x={1420} y={480} k={k}><Mango size={260} ripe={1 + clock} /></At>
      <At x={1200} y={780} k={no} rot={-4}><Chip bg={C.cost} fg="#fff">too slow for ripe fruit</Chip></At>
      <Footnote at={at('and traders say sea freight')}>FreshPlaza, May 2026</Footnote>
    </>
  );
};

const Distance: React.FC = () => {
  const k = useA('So they fly');
  const sfo = useE('Mumbai to San Francisco', 2.2);
  const jfk = useA('Mumbai to New York');
  const earth = useE('longer than the Earth is wide', 1.2);
  return (
    <>
      <At x={560} y={520} k={k}><RouteMap w={900} p={sfo} plane dest={jfk > 0.3 ? 'both' : 'sfo'} /></At>
      <div style={{position: 'absolute', left: 1100, top: 250}}>
        <Big size={34} color={C.muted} style={{opacity: sfo > 0 ? 1 : 0}}>MUMBAI → SAN FRANCISCO</Big>
        <Big size={100} color={C.cost} style={{opacity: sfo > 0 ? 1 : 0}}>≈{count(sfo, 13500)} km</Big>
        <Big size={34} color={C.muted} style={{opacity: jfk, marginTop: 20}}>MUMBAI → NEW YORK</Big>
        <Big size={80} color={C.ticket} style={{opacity: jfk}}>≈12,500 km</Big>
      </div>
      <At x={1300} y={800} k={earth}><div style={{display: 'flex', alignItems: 'center', gap: 20}}><Earth size={150} k={earth} /><Big size={34}>Earth's width ≈12,700 km</Big></div></At>
      <Footnote at={at('So they fly')}>Our calculation: great-circle distances between the airports; real flight paths are longer</Footnote>
    </>
  );
};

const Freight: React.FC = () => {
  const k = useA("Flying isn't cheap");
  const now = useE('ran at about 500 to 550 rupees per kilo', 1.2);
  const before = useA('up from around 350');
  const box = useA('For one three and a half kilo box');
  const H = (v: number) => (v / 600) * 420;
  return (
    <>
      <Title k={k}>The seat on the plane</Title>
      <div style={{position: 'absolute', left: 200, top: 280, height: 520, display: 'flex', alignItems: 'flex-end', gap: 70}}>
        <div style={{textAlign: 'center', opacity: before}}>
          <Big size={50}>₹350</Big>
          <div style={{width: 170, height: H(350) * before, background: C.ticket, border: `5px solid ${C.ink}`, borderRadius: 14}} />
          <Big size={32}>2025, per kg</Big>
        </div>
        <div style={{textAlign: 'center', opacity: Math.min(1, now * 2)}}>
          <Big size={50} color={C.cost}>₹500–550</Big>
          <div style={{width: 170, height: H(525) * now, background: C.cost, border: `5px solid ${C.ink}`, borderRadius: 14}} />
          <Big size={32}>2026, per kg</Big>
        </div>
      </div>
      <At x={1320} y={440} k={box}><Box w={360} label="≈3.5 kg" /></At>
      <At x={1320} y={700} k={box}><Big size={96} color={C.cost}>≈₹1,900</Big></At>
      <At x={1220} y={820} k={box}><Chip size={30}>₹1,750–1,925 a box (our calculation)</Chip></At>
      <Footnote at={at("Flying isn't cheap")}>FreshPlaza, May 2026: India → US air freight</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 7. the form

const Callback: React.FC = () => {
  const k = useA('Now remember the sterilised bug');
  const paper = useA('America checks the paper');
  return (
    <>
      <At x={560} y={520} k={k}><div style={{display: 'flex', gap: 40}}><Bug kind="weevil" size={220} tag="sterile" /><Bug kind="weevil" size={220} /></div></At>
      <At x={560} y={800} k={k}><Big size={48} color={C.muted}>can't tell them apart</Big></At>
      <At x={1320} y={500} k={paper}><Form w={320} sign={1} /></At>
      <At x={1320} y={790} k={paper}><Chip bg={C.ticket} fg="#fff">so: check the paper</Chip></At>
    </>
  );
};

const Rejected: React.FC = () => {
  const k = useA('fifteen shipments landed in Los Angeles');
  const crates = useE('fifteen shipments landed in Los Angeles', 2);
  const t25 = useA('about 25 tonnes');
  const days = useA('All had been treated in Vashi');
  const off = useA('US officials said their PPQ 203 forms');
  const dosi = useE('Reports said readings from the dosimeters', 1);
  const stamp = useA('properly documented', 0.4, {damping: 10});
  return (
    <>
      <div style={{position: 'absolute', left: 120, top: 200, display: 'flex', gap: 40}}>
        {['LAX', 'SFO', 'ATL'].map((c, i) => <Pin key={c} code={c} k={Math.min(1, Math.max(0, crates * 3 - i))} />)}
      </div>
      <div style={{position: 'absolute', left: 120, top: 400, width: 420, display: 'flex', flexWrap: 'wrap', gap: 8}}>
        {Array.from({length: 15}, (_, i) => <div key={i} style={{opacity: crates * 15 > i ? 1 : 0}}><Crate size={70} /></div>)}
      </div>
      <At x={330} y={700} k={t25}><Chip>≈25 t · 10 exporters</Chip></At>
      <At x={330} y={800} k={days}><Chip bg={C.snack}>treated 8–9 May 2025</Chip></At>
      <At x={1150} y={540} k={off}><Form w={380} blank={dosi} stamp={stamp > 0 ? 'rejected' : null} stampK={stamp} /></At>
      <At x={1600} y={560} k={dosi}><Chip size={30}>dose readings not documented</Chip></At>
      <Footnote at={at('fifteen shipments landed in Los Angeles')}>FreshFruitPortal, 20 and 23 May 2025 (citing The Economic Times) · Pune Pulse, May 2025</Footnote>
    </>
  );
};

const Options: React.FC = () => {
  const k = useA('The exporters had two options');
  const back = useA('fly the fruit back');
  const destroy = useA('or destroy it');
  const ripe = useE("that's barely a choice", 1.5);
  const loss = useE('The loss was put at about half a million dollars', 1.4);
  return (
    <>
      <Title k={k}>Two options</Title>
      <At x={400} y={420} k={back}><Chip bg={C.ticket} fg="#fff" size={50}>↩ fly it back</Chip></At>
      <At x={400} y={560} k={destroy}><Chip bg={C.cost} fg="#fff" size={50}>✕ destroy it</Chip></At>
      <At x={400} y={760} k={ripe}><Mango size={200} ripe={1 + ripe} /></At>
      <div style={{position: 'absolute', left: 900, top: 330, opacity: Math.min(1, loss * 3)}}>
        <Big size={40} color={C.muted}>ESTIMATED LOSS</Big>
        <Big size={170} color={C.cost}>${count(loss, 500000)}</Big>
      </div>
      <Footnote at={at('The exporters had two options')}>FreshFruitPortal, 20 May 2025</Footnote>
    </>
  );
};

const TwoSides: React.FC = () => {
  const k = useA('The facility had its own view');
  const fix = useA('It sent a corrective report');
  const same = useA('shipments restarted that same day');
  const pap = useA('The rejection was about paperwork');
  const proof = useA('the proof of the treatment travels');
  return (
    <>
      <At x={520} y={300} k={k}><Chip bg={C.ticket} fg="#fff" size={36}>US: forms issued incorrectly</Chip></At>
      <At x={520} y={430} k={k}><Chip bg={C.green} fg="#fff" size={36}>Facility: "tell us before you sign"</Chip></At>
      <Card x={1080} y={180} w={460} h={300} k={fix}><Big size={40} color={C.muted}>11 MAY 2025</Big><Big size={50}>corrective report</Big><div style={{opacity: same}}><Chip bg={C.green} fg="#fff">shipments resume</Chip></div></Card>
      <At x={560} y={700} k={pap}><Big size={56}>paperwork, <span style={{color: C.cost}}>not a bug</span></Big></At>
      <At x={1300} y={720} k={proof}><div style={{display: 'flex', alignItems: 'center', gap: 20}}><Box w={200} /><Big size={70}>+</Big><Form w={120} sign={1} /></div></At>
      <Footnote at={at('The facility had its own view')}>FreshFruitPortal, 23 May 2025 · Pune Pulse, May 2025</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 8. how big it got

const Growth: React.FC = () => {
  const k = useA('So is it worth all this');
  const early = useE('The US took 133 tonnes', 2.4);
  const dip = useE('then it slipped to 91', 1.2);
  const one = useA('India never got past one percent');
  const big = useE('it took 2,188 tonnes', 1.6);
  const x11 = useA("that's more than eleven times 2008");
  const bars = [
    {y: '2007', v: 133, k: early}, {y: '2008', v: 189, k: Math.max(0, early * 2 - 1)},
    {y: '2009', v: 91, k: dip}, {y: '2010', v: 79, k: dip}, {y: '2025', v: 2188, k: big},
  ];
  const H = (v: number) => Math.max(8, (v / 2200) * 520);
  return (
    <>
      <Title k={k}>Worth it?</Title>
      <div style={{position: 'absolute', left: 160, top: 240, height: 640, display: 'flex', alignItems: 'flex-end', gap: 46}}>
        {bars.map((b) => (
          <div key={b.y} style={{textAlign: 'center', opacity: Math.min(1, b.k * 3)}}>
            <Big size={40} color={b.y === '2025' ? C.green : C.ink}>{b.v.toLocaleString('en-US')} t</Big>
            <div style={{width: 130, height: H(b.v) * b.k, background: b.y === '2025' ? C.green : C.ticket, border: `5px solid ${C.ink}`, borderRadius: 12}} />
            <Big size={34}>{b.y}</Big>
          </div>
        ))}
      </div>
      <At x={560} y={240} k={one * (1 - big)}><Chip bg={C.snack}>under 1% of US mango imports</Chip></At>
      <At x={1420} y={420} k={big}><Chip bg={C.green} fg="#fff" size={50}>US$9.6 M</Chip></At>
      <At x={1420} y={560} k={x11}><Chip bg={C.cost} fg="#fff" size={46}>≈11.6× 2008 (our calculation)</Chip></At>
      <Footnote at={at('So is it worth all this')}>USDA ERS, June 2011 (2007–10) · FreshPlaza, June 2026 (2025)</Footnote>
    </>
  );
};

const Share: React.FC = () => {
  const k = useA('And 2026 passed the whole of 2025');
  const g = useA('growth of around 30 percent');
  const pie = useE('roughly one of every six dollars', 1.2);
  const a = (pie * 360) / 6;
  const rad = (d: number) => ((d - 90) * Math.PI) / 180;
  return (
    <>
      <At x={480} y={360} k={k}><Chip bg={C.green} fg="#fff" size={46}>2026 passed all of 2025 by June</Chip></At>
      <At x={480} y={500} k={g}><Big size={120} color={C.green}>+30%</Big></At>
      <At x={480} y={620} k={g}><Big size={36} color={C.muted}>projected for 2026</Big></At>
      <At x={1280} y={500} k={pie}>
        <svg width={460} height={460} viewBox="-120 -120 240 240">
          <circle r={110} fill="#e6e9ef" stroke={C.ink} strokeWidth={5} />
          {pie > 0 && <path d={`M0 0 L${Math.cos(rad(0)) * 110} ${Math.sin(rad(0)) * 110} A110 110 0 0 1 ${Math.cos(rad(a)) * 110} ${Math.sin(rad(a)) * 110} Z`} fill={C.cost} stroke={C.ink} strokeWidth={5} />}
        </svg>
      </At>
      <At x={1180} y={830} k={pie}><Chip size={34}>US ≈ 1 in 6 export dollars (our calculation)</Chip></At>
      <Footnote at={at('And 2026 passed the whole of 2025')}>FreshPlaza, 29 June 2026 · share: our calculation from US$9.6 M of ≈US$56 M</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 9. recap

const Recap: React.FC = () => {
  const k = useA("So that's the trip");
  const stops = [
    {k: useA('A tree in India'), t: 'tree in India'},
    {k: useA('A room in Navi Mumbai'), t: 'room in Navi Mumbai'},
    {k: useA('At least 400 gray'), t: '≥ 400 Gy'},
    {k: useA('A signed form'), t: 'signed PPQ 203'},
    {k: useA('A flight of more than 12,000 kilometres'), t: '12,000+ km flight'},
    {k: useA('And a shelf in a New Jersey shop'), t: 'shelf in New Jersey'},
  ];
  const next = useA('Next time');
  return (
    <>
      <Big size={56} color={C.muted} style={{position: 'absolute', left: 140, top: 120, opacity: k}}>THE ROUTE</Big>
      {stops.map((s, i) => (
        <div key={i} style={{position: 'absolute', left: 140, top: 220 + i * 100, display: 'flex', alignItems: 'center', gap: 22,
          opacity: Math.min(1, s.k * 1.4), transform: `translateX(${(1 - s.k) * 100}px)`}}>
          <div style={{width: 58, height: 58, borderRadius: 29, background: C.green, color: '#fff', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 34}}>✓</div>
          <Big size={50}>{s.t}</Big>
        </div>
      ))}
      <At x={1200} y={460} k={stops[5].k}><Mango size={300} sticker /></At>
      <At x={1200} y={800} k={next}><div style={{display: 'flex', alignItems: 'center', gap: 20}}><Big size={40} color={C.muted}>NEXT</Big><Pencil w={380} /></div></At>
    </>
  );
};

export const SCENES: Scene[] = [
  {anchor: 'This mango was zapped', el: Zapped},
  {anchor: 'This is the journey of an Indian mango', el: Ahead},
  {anchor: 'Start on a mango tree in India', el: Hitchhikers},
  {anchor: 'The sneakiest is the mango seed weevil', el: SeedWeevil},
  {anchor: 'So for 18 years', el: Ban},
  {anchor: 'The US rule says every mango', el: Dose},
  {anchor: "Here's the clever part", el: Sterile},
  {anchor: 'Why radiation', el: NotGas},
  {anchor: "the mango doesn't glow", el: NoGlow},
  {anchor: 'Quick stop on the conveyor belt', el: TikBreak},
  {anchor: 'the boxes that flew to America', el: Vashi},
  {anchor: 'In that room stand American inspectors', el: Inspect},
  {anchor: 'One week in May 2025', el: Boxes},
  {anchor: 'Then the boxes head to the airport', el: SeaVsAir},
  {anchor: 'So they fly', el: Distance},
  {anchor: "Flying isn't cheap", el: Freight},
  {anchor: 'Now remember the sterilised bug', el: Callback},
  {anchor: 'fifteen shipments landed in Los Angeles', el: Rejected},
  {anchor: 'The exporters had two options', el: Options},
  {anchor: 'The facility had its own view', el: TwoSides},
  {anchor: 'So is it worth all this', el: Growth},
  {anchor: 'And 2026 passed the whole of 2025', el: Share},
  {anchor: "So that's the trip", el: Recap},
];

// Tik moves with the action (bottom-right by default, left when the diagram is on the right, big for the break).
const R = {x: 1690, y: 800, s: 0.55};
const L = {x: 210, y: 820, s: 0.5};
const BRK = {x: 470, y: 560, s: 1.0};
export const TIK: TikMove[] = [
  {anchor: 'This mango was zapped', ...R, pose: 'shock', look: -1},
  {anchor: 'Then it flew farther', ...R, pose: 'point', look: -1},
  {anchor: 'reached American airports', ...R, pose: 'think', look: -1},
  {anchor: 'This is the journey of an Indian mango', ...R, pose: 'cheer', look: -1},
  {anchor: 'Start on a mango tree in India', ...R, pose: 'idle', look: -1},
  {anchor: 'seven kinds of fruit fly', ...R, pose: 'point', look: -1},
  {anchor: 'The sneakiest is the mango seed weevil', ...R, pose: 'think', look: -1},
  {anchor: 'the mark it left is barely visible', ...R, pose: 'shock', look: -1},
  {anchor: 'So for 18 years', ...R, pose: 'think', look: -1},
  {anchor: 'The ticket in was a treatment', ...R, pose: 'cheer', look: -1},
  {anchor: 'The US rule says every mango', ...R, pose: 'point', look: -1},
  {anchor: "Here's the clever part", ...R, pose: 'cheer', look: -1},
  {anchor: 'A sterilised bug looks just like a healthy one', ...R, pose: 'shock', look: -1},
  {anchor: 'Remember that', ...R, pose: 'point', look: -1},
  {anchor: 'Why radiation', ...R, pose: 'think', look: -1},
  {anchor: "the mango doesn't glow", ...R, pose: 'cheer', look: -1},
  {anchor: 'Quick stop on the conveyor belt', ...BRK, pose: 'cheer', look: 1},
  {anchor: "I'm Tik", ...BRK, pose: 'point', look: 1},
  {anchor: "We've opened up a pressure cooker", ...BRK, pose: 'think', look: 1},
  {anchor: 'tap subscribe', ...BRK, pose: 'point', look: 1},
  {anchor: 'back to the mango', ...BRK, pose: 'cheer', look: 1},
  {anchor: 'the boxes that flew to America', ...R, pose: 'idle', look: -1},
  {anchor: 'In that room stand American inspectors', ...L, pose: 'point', look: 1},
  {anchor: 'No signature', ...L, pose: 'shock', look: 1},
  {anchor: 'One week in May 2025', ...R, pose: 'think', look: -1},
  {anchor: 'Then the boxes head to the airport', ...R, pose: 'idle', look: -1},
  {anchor: 'sea freight simply takes too long', ...R, pose: 'shock', look: -1},
  {anchor: 'So they fly', ...L, pose: 'cheer', look: 1},
  {anchor: "Flying isn't cheap", ...R, pose: 'think', look: -1},
  {anchor: 'Now remember the sterilised bug', ...R, pose: 'point', look: -1},
  {anchor: 'fifteen shipments landed in Los Angeles', ...R, pose: 'shock', look: -1},
  {anchor: 'The exporters had two options', ...R, pose: 'think', look: -1},
  {anchor: 'The facility had its own view', ...R, pose: 'point', look: -1},
  {anchor: 'So is it worth all this', ...R, pose: 'think', look: -1},
  {anchor: 'Then it grew', ...R, pose: 'cheer', look: -1},
  {anchor: 'And 2026 passed the whole of 2025', ...R, pose: 'cheer', look: -1},
  {anchor: "So that's the trip", x: 1650, y: 780, s: 0.6, pose: 'idle', look: -1},
  {anchor: 'Next time', x: 1650, y: 780, s: 0.6, pose: 'cheer', look: -1},
];

// Accents besides the whoosh on every scene change.
export const FX: Fx[] = [
  {anchor: 'zapped with radiation', file: 'sfx/ding.mp3', vol: 0.16},
  {anchor: 'turned away over a single form', file: 'sfx/stamp.mp3', vol: 0.24, d: 0.4},
  {anchor: 'and in 2007 the first boxes', file: 'sfx/pop.mp3', vol: 0.2},
  {anchor: 'a dose of at least 400 gray', file: 'sfx/ding.mp3', vol: 0.16, d: 1.2},
  {anchor: 'tap subscribe', file: 'sfx/pop.mp3', vol: 0.22, d: 0.9},
  {anchor: 'and sign a form called PPQ 203', file: 'sfx/stamp.mp3', vol: 0.22, d: 1.6},
  {anchor: 'So they fly', file: 'sfx/whoosh.mp3', vol: 0.2, d: 0.3},
  {anchor: 'properly documented', file: 'sfx/stamp.mp3', vol: 0.24, d: 0.4},
  {anchor: 'The loss was put at about half a million dollars', file: 'sfx/pop.mp3', vol: 0.2},
  {anchor: "that's more than eleven times 2008", file: 'sfx/ding.mp3', vol: 0.16},
  {anchor: 'And a shelf in a New Jersey shop', file: 'sfx/ding.mp3', vol: 0.18},
];
