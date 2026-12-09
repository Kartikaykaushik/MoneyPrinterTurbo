// T009 "How an LED bulb went from ₹310 to ₹38": every scene and reveal is keyed to the phrase that says it.
// Anchors sit inside one clause of script.md (no punctuation inside), so they survive any caption split.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, Footnote, useEase, useSpringAt} from '../kit';
import {at} from './timing';
import {
  At, Bid, Big, BLUE, Chip, Clock, Crate, Die, Fan, Filament, HEAT, Houses, LedBulb, Letter, PHOS, Shield, Tag, Tower, Wafer,
} from './art';
import type {Part} from './art';
import type {Fx, Scene, TikMove} from '../episode';

const useA = (p: string, d = 0, cfg: {damping?: number; stiffness?: number} = {}) => useSpringAt(at(p) + d, cfg);
const useE = (p: string, dur = 0.6, d = 0) => useEase(at(p) + d, at(p) + d + dur);
const useT = () => useCurrentFrame() / 30;
const Title: React.FC<{children: React.ReactNode; k?: number; x?: number}> = ({children, k = 1, x = 110}) => (
  <Big size={70} style={{position: 'absolute', left: x, top: 90, opacity: k, transform: `translateY(${(1 - k) * 30}px)`}}>{children}</Big>
);
const count = (k: number, n: number, d = 0, loc = 'en-IN') => (n * Math.min(1, Math.max(0, k))).toLocaleString(loc, {maximumFractionDigits: d, minimumFractionDigits: d});
const Row: React.FC<{children: React.ReactNode; gap?: number}> = ({children, gap = 24}) => (
  <div style={{display: 'flex', alignItems: 'center', gap}}>{children}</div>
);
const Menu: React.FC<{items: {k: number; t: string}[]; x: number; y: number; colors?: string[]}> = ({items, x, y, colors = [C.ticket, C.snack, C.green, C.cost]}) => (
  <>
    {items.map((it, i) => (
      <div key={i} style={{position: 'absolute', left: x, top: y + i * 120, display: 'flex', alignItems: 'center', gap: 24,
        opacity: Math.min(1, it.k * 1.4), transform: `translateX(${(1 - it.k) * 120}px)`}}>
        <div style={{width: 66, height: 66, borderRadius: 33, background: colors[i % colors.length], color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 38}}>{i + 1}</div>
        <Big size={56}>{it.t}</Big>
      </div>
    ))}
  </>
);

// ------------------------------------------------------------------ 0. the riddle

const Riddle: React.FC = () => {
  const k = useA('In February 2015');
  const later = useA('Eighteen months later');
  const flip = useE('it paid 38 rupees for the same kind of bulb', 0.6);
  const eighth = useA("That's about one-eighth of the price");
  const same = useA('Same light');
  const q = useA('So what changed');
  return (
    <>
      <At x={560} y={520} k={k}><LedBulb size={300} on={same} /></At>
      <At x={860} y={300} k={k} rot={-8 + 16 * flip}>
        <Tag text={flip > 0.5 ? '₹38' : '₹310'} w={flip > 0.5 ? 260 : 340} color={flip > 0.5 ? C.green : C.cost} />
      </At>
      <At x={1300} y={300} k={later}><Row gap={14}><Clock size={120} p={later * 0.75} color={C.ticket} /><Big size={48}>18 months</Big></Row></At>
      <At x={1300} y={470} k={k}><Chip bg={C.ink} fg="#fff" size={40}>Feb 2015 · ₹310</Chip></At>
      <At x={1300} y={570} k={flip}><Chip bg={C.green} fg="#fff" size={40}>Aug 2016 · ₹38</Chip></At>
      <At x={1300} y={680} k={eighth}><Chip size={36}>≈ ⅛ of the price (our calculation)</Chip></At>
      <At x={860} y={640} k={q}><Big size={160} color={C.cost}>?</Big></At>
      <Footnote at={at('In February 2015')}>Government purchase price under UJALA · Business Standard (PTI), Nov 2016</Footnote>
    </>
  );
};

const Ahead: React.FC = () => {
  const t = useT();
  const k = useA('In this video we take an LED bulb apart');
  const items = [
    {k: useA('to see what you') , t: 'inside the bulb'},
    {k: useA("We'll look at the rule"), t: 'the rule'},
    {k: useA('the buying trick India used'), t: 'the trick'},
    {k: useA('and what all those cheap bulbs did'), t: 'the payoff'},
  ];
  return (
    <>
      <At x={480} y={540} k={k}><LedBulb size={200} explode={Math.min(1, k) * (0.6 + 0.2 * Math.sin(t))} /></At>
      <Big size={56} color={C.muted} style={{position: 'absolute', left: 980, top: 220, opacity: k}}>WHAT'S AHEAD</Big>
      <Menu items={items} x={980} y={320} />
    </>
  );
};

// ------------------------------------------------------------------ 2. the bulb it replaced

const OldBulb: React.FC = () => {
  const t = useT();
  const k = useA('Start with the bulb most homes used');
  const glow = useE('makes light by heating a thin wire', 1);
  const bad = useA("That's a terrible way to make light");
  const heat = useE('About 90 percent of the energy comes out as heat', 1.2);
  return (
    <>
      <Title k={k}>The filament bulb</Title>
      <At x={560} y={540} k={k}><Filament size={340} glow={glow} heat={heat} t={t} /></At>
      <At x={1250} y={340} k={bad}><Chip bg={C.cost} fg="#fff" size={44}>light by heating a wire</Chip></At>
      <div style={{position: 'absolute', left: 1000, top: 460, opacity: heat}}>
        <div style={{display: 'flex', width: 560, height: 90, border: `5px solid ${C.ink}`, borderRadius: 14, overflow: 'hidden'}}>
          <div style={{width: `${90 * heat}%`, background: HEAT}} />
          <div style={{flex: 1, background: '#fff3c4'}} />
        </div>
        <Row gap={30}><Big size={44} color={HEAT}>90% heat</Big><Big size={44} color={C.muted}>10% light</Big></Row>
      </div>
      <Footnote at={at('Start with the bulb most homes used')}>US DOE Energy Saver: incandescent bulbs release 90% of their energy as heat</Footnote>
    </>
  );
};

const NewBulb: React.FC = () => {
  const k = useA("An LED doesn't heat anything to glowing");
  const direct = useA('It turns electricity into light directly');
  const less = useE('A home LED bulb uses at least 75 percent less', 1.2);
  const life = useA('and a good one lasts around 30 times longer');
  const nobel = useA('The Nobel committee puts the best LEDs');
  const quarter = useE('because about a quarter of the world', 1.2);
  return (
    <>
      <Title k={k}>The LED</Title>
      <At x={380} y={520} k={k}><LedBulb size={240} on={direct} /></At>
      <div style={{position: 'absolute', left: 680, top: 280, opacity: less}}>
        <Big size={36} color={C.muted}>ENERGY FOR THE SAME LIGHT</Big>
        <Row gap={16}><Big size={34} style={{width: 150}}>filament</Big><div style={{width: 500, height: 56, background: HEAT, border: `5px solid ${C.ink}`, borderRadius: 12}} /></Row>
        <div style={{height: 16}} />
        <Row gap={16}><Big size={34} style={{width: 150}}>LED</Big><div style={{width: 500 * (1 - 0.75 * less), height: 56, background: C.green, border: `5px solid ${C.ink}`, borderRadius: 12}} /><Big size={34}>≥75% less</Big></Row>
      </div>
      <At x={900} y={620} k={life}><Chip size={38}>lasts ~30× longer</Chip></At>
      <At x={900} y={720} k={nobel}><Chip size={34}>best LEDs: up to 100,000 h vs ~1,000 h</Chip></At>
      <At x={1480} y={500} k={quarter}>
        <svg width={260} height={260} viewBox="-110 -110 220 220">
          <circle r={100} fill="#e6e9ef" stroke={C.ink} strokeWidth={5} />
          <path d={`M0 0 L0 -100 A100 100 0 0 1 ${Math.sin(quarter * Math.PI / 2) * 100} ${-Math.cos(quarter * Math.PI / 2) * 100} Z`} fill={PHOS} stroke={C.ink} strokeWidth={5} />
        </svg>
      </At>
      <At x={1480} y={680} k={quarter}><Big size={34}>¼ of world electricity → light</Big></At>
      <Footnote at={at("An LED doesn't heat anything to glowing")}>US DOE Energy Saver · Nobel Prize press release, 2014</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 3. inside

const BlueChip: React.FC = () => {
  const k = useA("So what's inside");
  const chip = useA('At the heart is a chip');
  const gan = useA('made of gallium nitride');
  const blue = useE('It glows blue', 0.8);
  const hard = useA('efficient blue LED was so hard');
  const nob = useA('won the 2014 Nobel Prize');
  const white = useA('because without blue');
  return (
    <>
      <Title k={k}>The heart: a blue chip</Title>
      <At x={560} y={540} k={chip}><Die size={480} glow={blue} /></At>
      <At x={560} y={830} k={gan}><Chip size={38}>~1 mm · gallium nitride</Chip></At>
      <At x={1300} y={360} k={hard}><Big size={52}>bright blue LED = very hard</Big></At>
      <At x={1300} y={480} k={nob}><Chip bg={PHOS} size={42}>Nobel Prize in Physics 2014</Chip></At>
      <At x={1300} y={600} k={white}><Big size={48} color={BLUE}>no blue → no white</Big></At>
      <Footnote at={at("So what's inside")}>Nobel Prize press release, 2014 · IEEE Spectrum, Dec 2010</Footnote>
    </>
  );
};

const Phosphor: React.FC = () => {
  const k = useA('To get white');
  const coat = useE('the blue chip is coated with a yellow phosphor', 1);
  const pass = useA('Some of the blue light passes through');
  const yel = useA('some is turned yellow');
  const mix = useE('and your eye mixes the two into white', 0.8);
  return (
    <>
      <Title k={k}>Blue + yellow = white</Title>
      <At x={560} y={560} k={k}><Die size={480} glow={1} coat={coat} mix={mix} /></At>
      <div style={{position: 'absolute', left: 1050, top: 360, display: 'flex', alignItems: 'center', gap: 20}}>
        <div style={{opacity: pass}}><div style={{width: 120, height: 120, borderRadius: 60, background: '#6d9bff', border: `5px solid ${C.ink}`}} /></div>
        <div style={{opacity: yel}}><Big size={60}>+</Big></div>
        <div style={{opacity: yel}}><div style={{width: 120, height: 120, borderRadius: 60, background: PHOS, border: `5px solid ${C.ink}`}} /></div>
        <div style={{opacity: mix}}><Big size={60}>=</Big></div>
        <div style={{opacity: mix}}><div style={{width: 140, height: 140, borderRadius: 70, background: '#fffbe6', border: `5px solid ${C.ink}`, boxShadow: '0 0 40px #fff3a0'}} /></div>
      </div>
      <At x={1330} y={600} k={coat}><Chip size={38}>yellow phosphor coat</Chip></At>
      <Footnote at={at('To get white')}>IEEE Spectrum, Dec 2010: blue chip + yellow-emitting phosphor</Footnote>
    </>
  );
};

const Parts: React.FC = () => {
  const k = useA('Around the chips sits everything else');
  const drv = useA('a small circuit called a driver');
  const sink = useA('a metal heat sink');
  const dome = useA('a plastic dome and a base');
  const third = useE('the LED chips themselves were only about a third', 1.2);
  const none = useA('No single part dominated');
  const all = useA('everything had to get cheaper');
  const hl: Part | null = dome > 0.5 ? 'dome' : sink > 0.5 ? 'sink' : drv > 0.5 ? 'driver' : 'chips';
  const labels = [{k: drv, t: 'driver', y: 520}, {k: sink, t: 'heat sink', y: 640}, {k: dome, t: 'dome + base', y: 330}];
  return (
    <>
      <Title k={k}>Everything else</Title>
      <At x={460} y={540} k={k}><LedBulb size={190} explode={1} hl={third > 0 ? null : hl} /></At>
      {labels.map((l) => <At key={l.t} x={800} y={l.y} k={l.k}><Chip size={36}>{l.t}</Chip></At>)}
      <At x={1380} y={460} k={third}>
        <svg width={320} height={320} viewBox="-110 -110 220 220">
          <circle r={100} fill="#d5d9e2" stroke={C.ink} strokeWidth={5} />
          <path d={`M0 0 L0 -100 A100 100 0 0 1 ${Math.sin(0.35 * 2 * Math.PI) * 100} ${-Math.cos(0.35 * 2 * Math.PI) * 100} Z`} fill={BLUE} stroke={C.ink} strokeWidth={5} />
        </svg>
      </At>
      <At x={1380} y={680} k={third}><Big size={40}>chips ≈35% of the cost (2014)</Big></At>
      <At x={1380} y={770} k={none}><Chip size={34}>no single part dominates</Chip></At>
      <At x={800} y={800} k={all}><Chip bg={C.cost} fg="#fff" size={38}>everything must get cheaper</Chip></At>
      <Footnote at={at('Around the chips sits everything else')}>US DOE SSL Manufacturing R&amp;D Roadmap, Aug 2014 (60 W-equivalent lamp)</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 4. Tik's break

const TikBreak: React.FC = () => {
  const k = useA('Hang on');
  const made = useA("how they're made"), moved = useA('how they move'), priced = useA('and what they really cost');
  const c1 = useA("We've followed electricity from a power plant"), c2 = useA('and found out why new ceiling fans');
  const sub = useA('tap subscribe'), press = useE('tap subscribe', 0.25, 0.9);
  const lit = useE('let me change this bulb', 0.4, 1.2);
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
      <div style={{position: 'absolute', left: 380, top: 90, opacity: k, transform: 'rotate(180deg)'}}><LedBulb size={140} on={lit} /></div>
      <div style={{position: 'absolute', left: 900, top: 90, width: 900, opacity: k, transform: `translateY(${(1 - k) * 40}px)`}}>
        <Big size={40} color={C.muted}>THIS CHANNEL</Big>
        <div style={{display: 'flex', gap: 20, marginTop: 14}}>
          {[{k: made, t: 'Made', c: C.ticket}, {k: moved, t: 'Moved', c: C.green}, {k: priced, t: 'Priced', c: C.snack}].map((x) => (
            <div key={x.t} style={{opacity: x.k, transform: `scale(${0.6 + 0.4 * x.k})`}}><Chip bg={x.c} fg="#fff" size={46}>{x.t}</Chip></div>
          ))}
        </div>
      </div>
      <VCard k={c1} top={300} title="From a power plant to your plug" art={<Tower h={150} />} />
      <VCard k={c2} top={520} title="Why BLDC fans use far less power" art={<Fan size={150} spin={20} />} />
      <div style={{position: 'absolute', left: 900, top: 760, opacity: sub, transform: `scale(${(0.6 + 0.4 * sub) * (1 - 0.08 * Math.sin(press * Math.PI))})`, transformOrigin: 'left center'}}>
        <div style={{background: press > 0.5 ? C.muted : C.cost, color: '#fff', borderRadius: 16, padding: '18px 30px', fontFamily: 'Inter', fontWeight: 800,
          fontSize: 40, boxShadow: '0 10px 0 rgba(29,43,83,.85)'}}>{press > 0.5 ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'}</div>
      </div>
    </>
  );
};

// ------------------------------------------------------------------ 5. Haitz's law

const Haitz: React.FC = () => {
  const k = useA('The first force pushing the price down');
  const who = useA('an engineer named Roland Haitz');
  const down = useE('the cost of each unit of LED light fell about ten times', 2);
  const up = useE('while the light from each LED rose', 2);
  const law = useA("It's now called Haitz's law");
  const fewer = useA('Brighter chips also meant');
  const W = 820, H = 460;
  const line = (p: number, rising: boolean) => {
    const n = Math.max(2, Math.round(40 * p));
    return Array.from({length: n}, (_, i) => {
      const x = (i / 39) * W;
      const y = rising ? H - 40 - (i / 39) * (H - 80) : 40 + (i / 39) * (H - 80);
      return `${i ? 'L' : 'M'}${x.toFixed(0)} ${y.toFixed(0)}`;
    }).join(' ');
  };
  return (
    <>
      <Title k={k}>Force 1: the factory curve</Title>
      <At x={480} y={260} k={who}><Chip size={38}>Roland Haitz, 2000</Chip></At>
      <div style={{position: 'absolute', left: 120, top: 330, opacity: k}}>
        <svg width={W + 40} height={H}>
          <line x1={0} y1={H - 4} x2={W} y2={H - 4} stroke={C.ink} strokeWidth={4} />
          <line x1={2} y1={0} x2={2} y2={H} stroke={C.ink} strokeWidth={4} />
          <path d={line(down, false)} fill="none" stroke={C.cost} strokeWidth={9} strokeLinecap="round" />
          <path d={line(up, true)} fill="none" stroke={C.green} strokeWidth={9} strokeLinecap="round" />
        </svg>
      </div>
      <At x={1300} y={420} k={down}><Chip bg={C.cost} fg="#fff" size={40}>cost per lumen ÷10 every decade</Chip></At>
      <At x={1300} y={530} k={up}><Chip bg={C.green} fg="#fff" size={40}>light per LED ×20 every decade</Chip></At>
      <At x={1300} y={660} k={law}><Big size={60}>Haitz's law</Big></At>
      <At x={1300} y={770} k={fewer}><Chip size={34}>brighter chips → fewer per bulb</Chip></At>
      <Footnote at={at('The first force pushing the price down')}>Wikipedia: Haitz's law (presented 2000) · chart is schematic</Footnote>
    </>
  );
};

const Shops: React.FC = () => {
  const k = useA('You could see it in the shops');
  const tag = useA('a warm white LED bulb that gave the light');
  const w7 = useA('and drew just 7 watts');
  const wafer = useA('Makers were also moving to bigger wafers');
  const drop = useE('the cost of making a replacement LED bulb fell', 1);
  return (
    <>
      <Title k={k}>In the shops</Title>
      <At x={420} y={500} k={tag}><LedBulb size={200} on={1} /></At>
      <At x={620} y={330} k={tag} rot={8}><Tag text="$55" w={260} /></At>
      <At x={560} y={760} k={w7}><Chip size={34}>2010 · 7 W for 40 W of light</Chip></At>
      <At x={1080} y={480} k={wafer}><Wafer size={300} /></At>
      <At x={1080} y={690} k={wafer}><Chip size={34}>bigger wafers → more chips</Chip></At>
      <At x={1500} y={480} k={drop}><Big size={120} color={C.green}>−22%</Big></At>
      <At x={1500} y={590} k={drop}><Big size={34}>lamp cost, 2013 → 2014</Big></At>
      <Footnote at={at('You could see it in the shops')}>IEEE Spectrum, Dec 2010 · US DOE SSL Roadmap, Aug 2014</Footnote>
    </>
  );
};

const Cliff: React.FC = () => {
  const k = useA("But that's a steady slide");
  const decade = useE('roughly tenfold over a decade', 1.2);
  const india = useE("India's price fell eightfold", 1);
  const need = useA('That needed something else');
  return (
    <>
      <Title k={k}>Slide vs cliff</Title>
      <div style={{position: 'absolute', left: 140, top: 260, opacity: k}}>
        <svg width={1300} height={520}>
          <line x1={0} y1={500} x2={1300} y2={500} stroke={C.ink} strokeWidth={4} />
          <path d={`M20 60 L${20 + 1200 * decade} ${60 + 400 * decade}`} stroke={C.muted} strokeWidth={10} strokeLinecap="round" strokeDasharray="4 18" />
          <path d={`M300 60 L340 ${60 + 400 * india}`} stroke={C.cost} strokeWidth={14} strokeLinecap="round" />
          <text x={700} y={300} fontFamily="Inter" fontWeight={800} fontSize={40} fill={C.muted} opacity={decade}>÷10 over ten years</text>
          <text x={370} y={200} fontFamily="Inter" fontWeight={800} fontSize={40} fill={C.cost} opacity={india}>÷8 in 18 months (India)</text>
        </svg>
      </div>
      <At x={1300} y={790} k={need}><Big size={56}>something else…</Big></At>
      <Footnote at={at("But that's a steady slide")}>Haitz's law · Business Standard (PTI), Nov 2016 · our calculation · schematic</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 6. India before

const India2011: React.FC = () => {
  const k = useA('Look at India just before');
  const pct = useA('LEDs were 0.3 percent');
  const three = useA('Out of about 990 million lights');
  const mix = useE('Compact fluorescent lamps made up 45 percent', 1.5);
  const shop = useA('An LED bulb in a shop cost');
  const quarter = useA('even though lighting was about a quarter');
  const shares = [{t: 'CFL', v: 45, c: C.ticket}, {t: 'tube', v: 40, c: C.green}, {t: 'filament', v: 14, c: HEAT}, {t: 'LED', v: 0.3, c: BLUE}];
  return (
    <>
      <Title k={k}>India, 2011</Title>
      <div style={{position: 'absolute', left: 140, top: 230, opacity: pct, display: 'grid', gridTemplateColumns: 'repeat(25, 22px)', gap: 5}}>
        {Array.from({length: 250}, (_, i) => <div key={i} style={{width: 22, height: 22, borderRadius: 11, background: i === 120 ? BLUE : '#d5d9e2', boxShadow: i === 120 ? '0 0 16px #6d9bff' : 'none'}} />)}
      </div>
      <At x={470} y={560} k={pct}><Chip bg={BLUE} fg="#fff" size={38}>LEDs: 0.3% of lighting points</Chip></At>
      <At x={470} y={660} k={three}><Chip size={34}>≈3 million of 990 million (our calculation)</Chip></At>
      <div style={{position: 'absolute', left: 980, top: 230, opacity: mix}}>
        {shares.map((s) => (
          <div key={s.t} style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14}}>
            <Big size={32} style={{width: 150}}>{s.t}</Big>
            <div style={{width: Math.max(6, s.v * 9 * mix), height: 44, background: s.c, border: `4px solid ${C.ink}`, borderRadius: 10}} />
            <Big size={32}>{s.v}%</Big>
          </div>
        ))}
      </div>
      <At x={1260} y={640} k={shop} rot={-4}><Chip bg={C.cost} fg="#fff" size={60}>shop: ₹300–350</Chip></At>
      <At x={1180} y={790} k={quarter}><Chip size={32}>lighting ≈ ¼ of home electricity (2015)</Chip></At>
      <Footnote at={at('Look at India just before')}>CLASP case study, 2024 · PIB, Jan 2022</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 7. the trick

const Ujala: React.FC = () => {
  const t = useT();
  const k = useA('On the fifth of January 2015');
  const shop = useA('stopped buying bulbs the way a shop does');
  const pool = useE('It added up demand from across the country', 2);
  const bid = useA('then asked manufacturers to bid');
  const paid = useA('It paid the upfront costs itself');
  const hand = useA('and handed the bulbs out');
  const open = useA('The tenders were open');
  return (
    <>
      <Title k={k}>Force 2: buy for the whole country</Title>
      <At x={430} y={240} k={k}><Chip bg={C.ink} fg="#fff" size={40}>UJALA · 5 Jan 2015</Chip></At>
      <div style={{position: 'absolute', left: 120, top: 320, opacity: shop}}>
        <Houses n={40} lit={Math.round(40 * pool)} size={44} />
      </div>
      <At x={1380} y={520} k={pool}><div style={{transform: `scale(${0.6 + 0.4 * pool}) rotate(${Math.sin(t * 2) * 2}deg)`}}><Crate w={360} label="ONE ORDER" /></div></At>
      <At x={1380} y={260} k={bid}><Chip bg={C.snack} size={38}>makers: place your bids</Chip></At>
      <At x={520} y={690} k={paid}><Chip size={34}>EESL pays upfront</Chip></At>
      <At x={520} y={790} k={hand}><Chip size={34}>bulbs via electricity companies</Chip></At>
      <At x={1300} y={780} k={open}><Chip bg={C.green} fg="#fff" size={34}>open tenders · many bidders</Chip></At>
      <Footnote at={at('On the fifth of January 2015')}>PIB, Jan 2022 · CLASP case study, 2024</Footnote>
    </>
  );
};

const Tender: React.FC = () => {
  const k = useA('That changes the maths for a factory');
  const order = useE('One order for fifty million bulbs', 1.5);
  const low = useA('so makers bid low to win it');
  const o1 = useE('the winning bid was 38 rupees', 0.5, -0.6);
  const o2 = useE('the winning bid was 38 rupees', 0.5, -0.2);
  const o3 = useE('the winning bid was 38 rupees', 0.5, 0.4);
  const win = useA('the winning bid was 38 rupees', 1.2);
  const comfy = useA('One executive said 50 to 55 rupees');
  const worry = useA('some in the industry worried');
  const china = useA('Most of these bulbs used chips made in China');
  const asm = useA('assembled in India');
  return (
    <>
      <Title k={k}>The tender</Title>
      <At x={360} y={330} k={order}><Big size={90} color={BLUE}>{count(order, 50000000, 0, 'en-US')}</Big></At>
      <At x={360} y={420} k={order}><Big size={36}>bulbs in one order</Big></At>
      <At x={360} y={530} k={low}><Chip size={36}>lines busy for months → bid low</Chip></At>
      <div style={{position: 'absolute', left: 760, top: 240, display: 'flex', gap: 30}}>
        <div style={{opacity: o1 > 0 ? 1 : 0.3}}><Bid w={250} price="₹55" open={o1} /></div>
        <div style={{opacity: o2 > 0 ? 1 : 0.3}}><Bid w={250} price="₹55" open={o2} /></div>
        <div style={{opacity: o3 > 0 ? 1 : 0.3}}><Bid w={250} price="₹38" open={o3} win={win} /></div>
      </div>
      <At x={1180} y={520} k={comfy}><Chip size={34}>"₹50–55 is a comfortable price"</Chip></At>
      <At x={1180} y={610} k={worry}><Chip bg={C.cost} fg="#fff" size={34}>₹38 = too low?</Chip></At>
      <At x={560} y={740} k={china}><Chip size={34}>chips made in China</Chip></At>
      <At x={900} y={740} k={asm}><Big size={40}>→</Big></At>
      <At x={1200} y={740} k={asm}><Chip bg={C.green} fg="#fff" size={34}>assembled in India</Chip></At>
      <Footnote at={at('That changes the maths for a factory')}>Business Standard, 11 Nov 2016 (EESL tender for 50 million bulbs)</Footnote>
    </>
  );
};

const Drop: React.FC = () => {
  const k = useA('purchase price had dropped 88 percent');
  const bar = useE('purchase price had dropped 88 percent', 1.5);
  const why = useA('and the minister in charge');
  return (
    <>
      <Title k={k}>What the government paid</Title>
      <div style={{position: 'absolute', left: 160, top: 300, display: 'flex', alignItems: 'flex-end', gap: 80, height: 440}}>
        <div style={{textAlign: 'center'}}>
          <Big size={44}>₹310</Big>
          <div style={{width: 200, height: 400, background: C.cost, border: `5px solid ${C.ink}`, borderRadius: 14}} />
          <Big size={32}>Feb 2015</Big>
        </div>
        <div style={{textAlign: 'center', opacity: bar}}>
          <Big size={44}>₹38</Big>
          <div style={{width: 200, height: 400 * (1 - 0.88 * bar), background: C.green, border: `5px solid ${C.ink}`, borderRadius: 14}} />
          <Big size={32}>Aug 2016</Big>
        </div>
      </div>
      <At x={1300} y={420} k={bar}><Big size={150} color={C.green}>−88%</Big></At>
      <At x={1300} y={600} k={why}><Chip size={34}>"aggregation of demand and bulk procurement"</Chip></At>
      <Footnote at={at('purchase price had dropped 88 percent')}>Business Standard (PTI), 28 Nov 2016, quoting the power minister</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 8. shop price

const ShopPrice: React.FC = () => {
  const k = useA('Families could then buy these bulbs');
  const emi = useA('some even paying in instalments');
  const war = useA('Each came with a three-year warranty');
  const fail = useA('and no more than 0.3 percent failed');
  const shop = useE('And the ordinary shop price fell too', 2);
  const pct = useA("That's about 77 percent cheaper");
  const price = Math.round(325 - 250 * shop);
  return (
    <>
      <Title k={k}>The shop price follows</Title>
      <At x={360} y={330} k={k} rot={-6}><Tag text="₹65" w={240} color={C.green} /></At>
      <At x={360} y={480} k={k}><Chip size={32}>UJALA bulb, via your power company</Chip></At>
      <At x={360} y={600} k={emi}><Chip size={32}>pay in instalments on the bill</Chip></At>
      <At x={360} y={760} k={war}><Row gap={16}><Shield size={110} text="3 yr" /><div style={{opacity: fail}}><Chip size={32}>≤0.3% failed</Chip></div></Row></At>
      <At x={1220} y={400} k={shop} rot={6}><Tag text={`₹${price}`} w={320} color={shop > 0.9 ? C.green : C.cost} /></At>
      <At x={1220} y={580} k={shop}><Big size={40}>shop: ₹300–350 → ₹70–80</Big></At>
      <At x={1220} y={690} k={pct}><Chip bg={C.green} fg="#fff" size={38}>≈ −77% (our calculation)</Chip></At>
      <Footnote at={at('Families could then buy these bulbs')}>Business Standard (PTI), Nov 2016 · CLASP, 2024 · PIB, Jan 2022 · our calculation</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 9. payoff

const Payoff: React.FC = () => {
  const t = useT();
  const k = useA('By 2022');
  const kwh = useE('The government estimates they save', 1.5);
  const mw = useE('and avoid more than', 1.5);
  const find = useA("That's power the grid no longer has to find");
  const div = useA('Divide the savings by the bulbs');
  const each = useE('and each one saves roughly 130 units', 1);
  const eve = useE('Most of that saving lands in the evening', 1.5);
  return (
    <>
      <Title k={k}>What it added up to</Title>
      <div style={{position: 'absolute', left: 120, top: 230}}>
        <Big size={36} color={C.muted} style={{opacity: k}}>LED BULBS HANDED OUT (2022)</Big>
        <Big size={96} color={BLUE} style={{opacity: k}}>{count(k, 36.78, 2)} crore</Big>
        <div style={{opacity: kwh, marginTop: 20}}><Big size={60}>{count(kwh, 47778)} million kWh</Big><Big size={32} color={C.muted}>saved every year</Big></div>
        <div style={{opacity: mw, marginTop: 20}}><Big size={60}>{count(mw, 9565)} MW</Big><Big size={32} color={C.muted}>of evening peak avoided</Big></div>
      </div>
      <At x={1350} y={300} k={find}><Chip size={34}>power the grid needn't find</Chip></At>
      <At x={1350} y={450} k={div}><Big size={40}>savings ÷ bulbs</Big></At>
      <At x={1350} y={560} k={each}><Big size={110} color={C.green}>≈{count(each, 130)}</Big></At>
      <At x={1350} y={660} k={each}><Chip size={32}>units per bulb a year (our calculation)</Chip></At>
      <At x={1350} y={800} k={eve}>
        <div style={{display: 'flex', gap: 10}}>
          {Array.from({length: 8}, (_, i) => (
            <div key={i} style={{width: 46, height: 46, borderRadius: 8, border: `4px solid ${C.ink}`, background: i < Math.round(8 * eve) ? '#fff3a0' : '#5b6475',
              boxShadow: i < Math.round(8 * eve) ? `0 0 ${10 + 4 * Math.sin(t * 3 + i)}px #ffe066` : 'none'}} />
          ))}
        </div>
      </At>
      <Footnote at={at('By 2022')}>PIB, 5 Jan 2022 · our calculation</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 10. recap

const Recap: React.FC = () => {
  const k = useA("So that's how the price fell");
  const steps = [
    {k: useA('A blue chip with a yellow coat'), t: 'blue chip + yellow coat'},
    {k: useA('A factory curve that makes LED light'), t: '÷10 every decade'},
    {k: useA('And a buyer big enough'), t: 'one giant buyer'},
    {k: useA("Cheap didn't have to mean flimsy"), t: 'cheap, not flimsy'},
  ];
  const next = useA('Next time');
  return (
    <>
      <Big size={56} color={C.muted} style={{position: 'absolute', left: 140, top: 180, opacity: k}}>RECAP</Big>
      {steps.map((s, i) => (
        <div key={i} style={{position: 'absolute', left: 140, top: 280 + i * 110, display: 'flex', alignItems: 'center', gap: 22,
          opacity: Math.min(1, s.k * 1.4), transform: `translateX(${(1 - s.k) * 100}px)`}}>
          <div style={{width: 58, height: 58, borderRadius: 29, background: C.green, color: '#fff', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 34}}>✓</div>
          <Big size={52}>{s.t}</Big>
        </div>
      ))}
      <At x={1150} y={420} k={k}><LedBulb size={220} on={1} /></At>
      <At x={1150} y={780} k={next}><Row gap={20}><Big size={40} color={C.muted}>NEXT</Big><Letter w={220} /></Row></At>
    </>
  );
};

export const SCENES: Scene[] = [
  {anchor: 'In February 2015', el: Riddle},
  {anchor: 'In this video we take an LED bulb apart', el: Ahead},
  {anchor: 'Start with the bulb most homes used', el: OldBulb},
  {anchor: "An LED doesn't heat anything to glowing", el: NewBulb},
  {anchor: "So what's inside", el: BlueChip},
  {anchor: 'To get white', el: Phosphor},
  {anchor: 'Around the chips sits everything else', el: Parts},
  {anchor: 'Hang on', el: TikBreak},
  {anchor: 'The first force pushing the price down', el: Haitz},
  {anchor: 'You could see it in the shops', el: Shops},
  {anchor: "But that's a steady slide", el: Cliff},
  {anchor: 'Look at India just before', el: India2011},
  {anchor: 'On the fifth of January 2015', el: Ujala},
  {anchor: 'That changes the maths for a factory', el: Tender},
  {anchor: 'purchase price had dropped 88 percent', el: Drop},
  {anchor: 'Families could then buy these bulbs', el: ShopPrice},
  {anchor: 'By 2022', el: Payoff},
  {anchor: "So that's how the price fell", el: Recap},
];

const R = {x: 1690, y: 800, s: 0.55};
const BRK = {x: 470, y: 560, s: 0.9};
export const TIK: TikMove[] = [
  {anchor: 'In February 2015', ...R, pose: 'point', look: -1},
  {anchor: 'it paid 38 rupees for the same kind of bulb', ...R, pose: 'shock', look: -1},
  {anchor: 'So what changed', ...R, pose: 'think', look: -1},
  {anchor: 'In this video we take an LED bulb apart', ...R, pose: 'cheer', look: -1},
  {anchor: 'Start with the bulb most homes used', ...R, pose: 'point', look: -1},
  {anchor: 'About 90 percent of the energy comes out as heat', ...R, pose: 'shock', look: -1},
  {anchor: "An LED doesn't heat anything to glowing", ...R, pose: 'point', look: -1},
  {anchor: "So what's inside", ...R, pose: 'think', look: -1},
  {anchor: 'To get white', ...R, pose: 'point', look: -1},
  {anchor: 'Around the chips sits everything else', ...R, pose: 'think', look: -1},
  {anchor: 'Hang on', ...BRK, pose: 'cheer', look: 1},
  {anchor: "I'm Tik", ...BRK, pose: 'point', look: 1},
  {anchor: "We've followed electricity from a power plant", ...BRK, pose: 'think', look: 1},
  {anchor: 'tap subscribe', ...BRK, pose: 'point', look: 1},
  {anchor: 'back to the price tag', ...BRK, pose: 'cheer', look: 1},
  {anchor: 'The first force pushing the price down', ...R, pose: 'point', look: -1},
  {anchor: "India's price fell eightfold", ...R, pose: 'shock', look: -1},
  {anchor: 'Look at India just before', ...R, pose: 'think', look: -1},
  {anchor: 'On the fifth of January 2015', ...R, pose: 'point', look: -1},
  {anchor: 'the winning bid was 38 rupees', ...R, pose: 'shock', look: -1},
  {anchor: 'purchase price had dropped 88 percent', ...R, pose: 'cheer', look: -1},
  {anchor: 'Families could then buy these bulbs', ...R, pose: 'point', look: -1},
  {anchor: 'By 2022', ...R, pose: 'cheer', look: -1},
  {anchor: "So that's how the price fell", ...R, pose: 'idle', look: -1},
  {anchor: 'Next time', ...R, pose: 'point', look: -1},
];

export const FX: Fx[] = [
  {anchor: 'it paid 38 rupees for the same kind of bulb', file: 'sfx/pop.mp3', vol: 0.16},
  {anchor: 'It glows blue', file: 'sfx/ding.mp3', vol: 0.14},
  {anchor: 'and your eye mixes the two into white', file: 'sfx/ding.mp3', vol: 0.14},
  {anchor: 'let me change this bulb', file: 'sfx/pop.mp3', vol: 0.16, d: 1.2},
  {anchor: 'tap subscribe', file: 'sfx/pop.mp3', vol: 0.22, d: 0.9},
  {anchor: 'the winning bid was 38 rupees', file: 'sfx/pop.mp3', vol: 0.18, d: 1.2},
  {anchor: 'and each one saves roughly 130 units', file: 'sfx/ding.mp3', vol: 0.16},
];
