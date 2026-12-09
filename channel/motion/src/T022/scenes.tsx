// T022 "How electricity gets from a power plant to your plug": every scene and reveal is keyed to the phrase that says it.
// Anchors sit inside one clause of script.md (no punctuation inside), so they survive any caption split.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, Footnote, useEase, useSpringAt} from '../kit';
import {at} from './timing';
import {
  At, Big, Bulb, Chip, Clock, Dial, Fan, Flywheel, Gen, Globe, HEAT, Houses, Ladder, Pencil, Pipe, PoleTx, Regions, Scale,
  Socket, Solar, SPARK, Substation, Tower, Transformer, VOLT, Wave, Wire,
} from './art';
import type {Fx, Scene, TikMove} from '../episode';

const useA = (p: string, d = 0, cfg: {damping?: number; stiffness?: number} = {}) => useSpringAt(at(p) + d, cfg);
const useE = (p: string, dur = 0.6, d = 0) => useEase(at(p) + d, at(p) + d + dur);
const useT = () => useCurrentFrame() / 30;
const Title: React.FC<{children: React.ReactNode; k?: number; x?: number}> = ({children, k = 1, x = 110}) => (
  <Big size={70} style={{position: 'absolute', left: x, top: 90, opacity: k, transform: `translateY(${(1 - k) * 30}px)`}}>{children}</Big>
);
const count = (k: number, n: number) => Math.round(n * Math.min(1, Math.max(0, k))).toLocaleString('en-IN');
const Row: React.FC<{children: React.ReactNode; gap?: number}> = ({children, gap = 24}) => (
  <div style={{display: 'flex', alignItems: 'center', gap}}>{children}</div>
);

// ------------------------------------------------------------------ 0. the night of 31 July 2012

const Night: React.FC = () => {
  const t = useT();
  const k = useA('On the thirty-first of July 2012');
  const dark = useE('more than 600 million people', 2.2);
  const stop = useA('Trains and lifts stopped');
  const quiet = useE('Fans went quiet', 1.5);
  const line = useA('It started with one overloaded line');
  const follow = useA('follow the electricity itself');
  const n = 10;
  return (
    <>
      <div style={{position: 'absolute', left: 120, top: 520, display: 'flex', gap: 14, opacity: k}}>
        {Array.from({length: n}, (_, i) => {
          const off = dark * (n + 3) > i;
          return (
            <svg key={i} width={90} height={150} viewBox="0 0 90 150">
              <rect x={5} y={20 + (i % 3) * 14} width={80} height={130 - (i % 3) * 14} fill={off ? '#5b6475' : C.panel} stroke={C.ink} strokeWidth={4} />
              {[0, 1].map((r) => [0, 1].map((c) => (
                <rect key={`${r}${c}`} x={18 + c * 32} y={44 + (i % 3) * 14 + r * 36} width={22} height={22} fill={off ? '#2b3242' : SPARK} stroke={C.ink} strokeWidth={2} />
              )))}
            </svg>
          );
        })}
      </div>
      <At x={1100} y={300} k={k}><Fan size={260} spin={t * 360 * Math.max(0.02, 1 - quiet)} /></At>
      <At x={420} y={330} k={k}><Chip bg={C.ink} fg="#fff" size={48}>31 July 2012</Chip></At>
      <At x={420} y={430} k={dark}><Chip bg={C.cost} fg="#fff" size={44}>600 million+ without power</Chip></At>
      <At x={1500} y={300} k={stop}><Big size={44} color={C.muted}>trains · lifts · fans</Big></At>
      <At x={1480} y={560} k={line}>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 0, filter: `drop-shadow(0 0 ${20 * line}px ${HEAT})`}}><Tower h={220} /><div style={{width: 120, height: 8, background: C.cost, marginBottom: 190}} /><Tower h={220} /></div>
      </At>
      <At x={960} y={820} k={follow}><Chip bg={SPARK} size={44}>follow the electricity →</Chip></At>
      <Footnote at={at('On the thirty-first of July 2012')}>Wikipedia: 2012 India blackouts (31 July: over 600 million people, 22 of 28 states)</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 1. intro: the route

const STOPS = ['plant', 'step up', 'highway', 'step down', 'plug'];
const Route: React.FC = () => {
  const k = useA('In this video we follow one unit');
  const ks = [
    useA('from a power plant to the plug'),
    useA("We'll see why it's pushed up"),
    useA('how one grid ties the whole country together'),
    useA('why everything on it has to spin in step'),
    useA('and how much of it never reaches'),
  ];
  const draw = useE('from a power plant to the plug', 4);
  return (
    <>
      <Big size={56} color={C.muted} style={{position: 'absolute', left: 140, top: 200, opacity: k}}>WHAT'S AHEAD</Big>
      <div style={{position: 'absolute', left: 200, top: 470, width: 1300 * draw, height: 10, background: C.ink, borderRadius: 5}} />
      {STOPS.map((s, i) => (
        <div key={s} style={{position: 'absolute', left: 200 + i * 320 - 60, top: 410, width: 120, textAlign: 'center',
          opacity: Math.min(1, ks[Math.min(i, 4)] * 1.4), transform: `scale(${0.6 + 0.4 * ks[Math.min(i, 4)]})`}}>
          <div style={{width: 120, height: 120, borderRadius: 60, background: [C.ticket, C.snack, C.green, C.snack, C.cost][i], border: `6px solid ${C.ink}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 50, color: '#fff'}}>{i + 1}</div>
          <Big size={44} style={{marginTop: 16, whiteSpace: 'nowrap', marginLeft: -60, width: 240}}>{s}</Big>
        </div>
      ))}
      <At x={1000} y={720} k={ks[3]}><Chip size={40}>+ why it all spins in step</Chip></At>
      <At x={1000} y={810} k={ks[4]}><Chip bg={C.cost} fg="#fff" size={40}>+ the leaks</Chip></At>
    </>
  );
};

// ------------------------------------------------------------------ 2. the generator

const Generator: React.FC = () => {
  const t = useT();
  const k = useA('Start at a power plant');
  const fuel = useA('coal or water or wind');
  const spin = useA('spin a magnet inside coils');
  const push = useA('The spinning magnet pushes electricity');
  const wave = useE('The spinning magnet pushes electricity', 3);
  const hz = useA('In India it swings back and forth 50 times');
  const label = useA("That's the 50 hertz");
  const slow = useE('so a generator that slows down', 1.2);
  const cycles = 3 - 1.2 * slow;
  return (
    <>
      <Title k={k}>Stop 1: the generator</Title>
      <At x={480} y={560} k={k}><Gen size={520} spin={t * 360 * (spin > 0 ? 1 - 0.4 * slow : 0)} glow={push} /></At>
      <div style={{position: 'absolute', left: 140, top: 220, display: 'flex', gap: 16, opacity: fuel}}>
        {['coal', 'water', 'wind'].map((f) => <Chip key={f} size={36}>{f}</Chip>)}
        <Big size={40} color={C.muted} style={{alignSelf: 'center'}}>→ spin</Big>
      </div>
      <div style={{position: 'absolute', left: 860, top: 380, opacity: push}}>
        <Wave w={760} h={220} cycles={cycles} k={wave} phase={-t * 6} />
      </div>
      <At x={1240} y={700} k={hz}><Big size={110} color={VOLT}>50 Hz</Big></At>
      <At x={1240} y={800} k={label}><Chip size={36}>50 swings every second</Chip></At>
      <At x={1240} y={300} k={slow}><Chip bg={C.cost} fg="#fff" size={38}>slower spin → slower beat</Chip></At>
      <Footnote at={at('Start at a power plant')}>CSTEP, Jul 2020 · CERC: national frequency 50 Hz</Footnote>
    </>
  );
};

const PlantVolts: React.FC = () => {
  const k = useA('A big generator makes its electricity');
  const lot = useA('That sounds like a lot');
  const low = useA("it's far too low");
  const lv = interpolate(k, [0, 1], [230, 15000]);
  return (
    <>
      <Title k={k}>Made at 6.6–33 kV</Title>
      <div style={{position: 'absolute', left: 220, top: 200, opacity: k}}><Ladder h={640} level={lv} /></div>
      <div style={{position: 'absolute', left: 230, top: 0, opacity: k}} />
      <At x={1000} y={420} k={lot}><Big size={64}>6,600 – 33,000 volts</Big></At>
      <At x={1000} y={560} k={low}><Chip bg={C.cost} fg="#fff" size={48}>too low for a long trip</Chip></At>
      <At x={1000} y={700} k={low}><Big size={40} color={C.muted}>the biggest lines run at 765 kV</Big></At>
      <Footnote at={at('A big generator makes its electricity')}>CSTEP, Jul 2020: generators make 6.6–33 kV depending on size</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 3. why the voltage goes up

const Heat: React.FC = () => {
  const t = useT();
  const k = useA("Here's the problem with sending power");
  const res = useA('Every wire resists the current');
  const hot = useE('turns some of the electricity into heat', 1.5);
  const sq = useA('The loss grows with the square');
  const dbl = useA('Double the current');
  return (
    <>
      <Title k={k}>Wires waste power as heat</Title>
      <div style={{position: 'absolute', left: 140, top: 300, opacity: k}}><Wire w={1300} t={t} fat heat={hot} /></div>
      <At x={790} y={470} k={res}><Chip size={40}>every wire resists a little</Chip></At>
      <At x={560} y={650} k={sq}><Chip bg={C.ink} fg="#fff" size={52}>loss ∝ current²</Chip></At>
      <At x={1150} y={650} k={dbl}>
        <Row gap={30}>
          <div style={{textAlign: 'center'}}><Big size={44}>2× current</Big></div>
          <Big size={60}>→</Big>
          <div style={{display: 'grid', gridTemplateColumns: '60px 60px', gap: 8}}>
            {[0, 1, 2, 3].map((i) => <div key={i} style={{width: 60, height: 60, background: HEAT, border: `4px solid ${C.ink}`, borderRadius: 8}} />)}
          </div>
          <Big size={44} color={HEAT}>4× heat</Big>
        </Row>
      </At>
      <Footnote at={at("Here's the problem with sending power")}>Wikipedia: Electric power transmission (losses ∝ current²)</Footnote>
    </>
  );
};

const Cheat: React.FC = () => {
  const t = useT();
  const k = useA('So engineers cheat');
  const big = useA('as a big current at low voltage');
  const small = useA('or a small current at high voltage');
  const ten = useA('Raise the voltage ten times');
  const hundred = useA('the heat drops a hundred times');
  return (
    <>
      <Title k={k}>Same power, two ways</Title>
      <div style={{position: 'absolute', left: 140, top: 250, opacity: big}}>
        <Big size={36} color={C.muted}>low voltage · big current</Big>
        <Wire w={1100} t={t} fat heat={big} />
      </div>
      <div style={{position: 'absolute', left: 140, top: 460, opacity: small}}>
        <Big size={36} color={C.muted}>high voltage · small current</Big>
        <Wire w={1100} t={t} speed={1.6} />
      </div>
      <div style={{position: 'absolute', left: 140, top: 680, display: 'flex', gap: 18, alignItems: 'center'}}>
        <div style={{opacity: ten}}><Chip bg={VOLT} fg="#fff" size={40}>10× voltage</Chip></div>
        <div style={{opacity: ten}}><Big size={44}>→</Big></div>
        <div style={{opacity: ten}}><Chip size={40}>⅒ current</Chip></div>
        <div style={{opacity: hundred}}><Big size={44}>→</Big></div>
        <div style={{opacity: hundred}}><Chip bg={C.green} fg="#fff" size={40}>1/100 heat (our calculation)</Chip></div>
      </div>
      <Footnote at={at('So engineers cheat')}>From losses ∝ current² (Wikipedia: Electric power transmission) · our calculation</Footnote>
    </>
  );
};

const StepUp: React.FC = () => {
  const t = useT();
  const k = useA("That's what the giant transformer");
  const a = useA('It steps the voltage up');
  const b = useA('or on the biggest lines', -1.2);
  const c = useA('or on the biggest lines', 1.2);
  const go = useA('Now the power is ready to travel');
  const lv = c > 0.5 ? 765000 : b > 0.5 ? 400000 : a > 0.5 ? 220000 : 15000;
  return (
    <>
      <Title k={k}>Stop 2: the step up</Title>
      <At x={560} y={540} k={k}><Transformer size={480} hum={t * 20} /></At>
      <div style={{position: 'absolute', left: 1000, top: 200, opacity: k}}><Ladder h={620} level={lv} /></div>
      <At x={1480} y={760} k={go}><Tower h={160} /></At>
      <div style={{position: 'absolute', left: 260, top: 830, display: 'flex', gap: 16}}>
        {[{k: a, t: '220 kV'}, {k: b, t: '400 kV'}, {k: c, t: '765 kV'}].map((x) => <div key={x.t} style={{opacity: x.k}}><Chip bg={VOLT} fg="#fff" size={40}>{x.t}</Chip></div>)}
      </div>
      <Footnote at={at("That's what the giant transformer")}>CSTEP, Jul 2020 · Tata Power: 220, 400 and 765 kV transmission</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 4. Tik's break

const TikBreak: React.FC = () => {
  const k = useA('Quick stop at the substation');
  const made = useA("how they're made"), moved = useA('how they move'), priced = useA('and what they really cost');
  const c1 = useA("We've opened up a ceiling fan"), c2 = useA('and worked out why a pencil');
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
      <div style={{position: 'absolute', left: 300, top: 640, opacity: k}}><Transformer size={340} /></div>
      <div style={{position: 'absolute', left: 900, top: 90, width: 900, opacity: k, transform: `translateY(${(1 - k) * 40}px)`}}>
        <Big size={40} color={C.muted}>THIS CHANNEL</Big>
        <div style={{display: 'flex', gap: 20, marginTop: 14}}>
          {[{k: made, t: 'Made', c: C.ticket}, {k: moved, t: 'Moved', c: C.green}, {k: priced, t: 'Priced', c: C.snack}].map((x) => (
            <div key={x.t} style={{opacity: x.k, transform: `scale(${0.6 + 0.4 * x.k})`}}><Chip bg={x.c} fg="#fff" size={46}>{x.t}</Chip></div>
          ))}
        </div>
      </div>
      <VCard k={c1} top={300} title="Why BLDC fans use far less power" art={<Fan size={150} spin={20} />} />
      <VCard k={c2} top={520} title="Why a pencil costs less than ₹5" art={<div style={{transform: 'rotate(-30deg)'}}><Pencil w={170} /></div>} />
      <div style={{position: 'absolute', left: 900, top: 760, opacity: sub, transform: `scale(${(0.6 + 0.4 * sub) * (1 - 0.08 * Math.sin(press * Math.PI))})`, transformOrigin: 'left center'}}>
        <div style={{background: press > 0.5 ? C.muted : C.cost, color: '#fff', borderRadius: 16, padding: '18px 30px', fontFamily: 'Inter', fontWeight: 800,
          fontSize: 40, boxShadow: '0 10px 0 rgba(29,43,83,.85)'}}>{press > 0.5 ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'}</div>
      </div>
    </>
  );
};

// ------------------------------------------------------------------ 5. the highway

const Highway: React.FC = () => {
  const t = useT();
  const k = useA('The high-voltage lines are the highways');
  const km = useE('passed five lakh circuit kilometres', 1.6);
  const lay = useA('Laid end to end');
  const wraps = useE('wrap around the Earth about twelve times', 2);
  const march = (t * 120) % 300;
  return (
    <>
      <Title k={k}>Stop 3: the highway</Title>
      <div style={{position: 'absolute', left: 0, top: 220, width: 1200, height: 260, overflow: 'hidden', opacity: k}}>
        {Array.from({length: 6}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: i * 300 - march, top: 20}}><Tower h={220} /></div>
        ))}
        <div style={{position: 'absolute', left: 0, right: 0, top: 46, height: 5, background: C.ink}} />
      </div>
      <At x={560} y={620} k={km}><Big size={110} color={VOLT}>{count(km, 500000)}</Big></At>
      <At x={560} y={730} k={km}><Big size={44}>circuit km at 220 kV and above (Jan 2026)</Big></At>
      <At x={1400} y={440} k={lay}><Globe size={440} wraps={12 * wraps} spin={t * 30} /></At>
      <At x={1440} y={720} k={wraps}><Chip bg={SPARK} size={40}>≈12× around Earth (our calculation)</Chip></At>
      <Footnote at={at('The high-voltage lines are the highways')}>Ministry of Power via PIB, Jan 2026 · NASA Earth fact sheet · our calculation</Footnote>
    </>
  );
};

const OneGrid: React.FC = () => {
  const t = useT();
  const k = useA("For a long time India didn't have one grid");
  const five = useA('It had five regional grids');
  const links = useE('It had five regional grids', 3, 0.8);
  const last = useE('The last link that tied the south', 1.2);
  const rs = useA('between Raichur and Sholapur');
  const sync = useA('Since then every generator in the country');
  const giant = useA('the fan above you and a turbine');
  return (
    <>
      <Title k={k}>Five grids become one</Title>
      <div style={{position: 'absolute', left: 120, top: 230, opacity: five}}>
        <Regions links={3 * links + last} sync={sync} pulse={t * 2 * Math.PI} />
      </div>
      <At x={1300} y={330} k={rs}><Chip bg={C.cost} fg="#fff" size={40}>765 kV Raichur–Sholapur</Chip></At>
      <At x={1300} y={420} k={rs}><Big size={48}>31 Dec 2013</Big></At>
      <At x={1300} y={560} k={sync}><Chip bg={C.green} fg="#fff" size={44}>one grid · one beat · 50 Hz</Chip></At>
      <At x={1220} y={740} k={giant}>
        <Row gap={20}><Fan size={150} spin={t * 300} /><Big size={50}>⟷</Big><Gen size={150} spin={t * 300} /></Row>
      </At>
      <Footnote at={at("For a long time India didn't have one grid")}>Ministry of Power: creation of the national grid</Footnote>
    </>
  );
};

const Flow: React.FC = () => {
  const t = useT();
  const k = useA("That lets power flow from where it's made");
  const cap = useE('The links between regions can now carry', 1.6);
  const best = useA('And on the best lines the loss is small');
  const half = useE('can lose as little as half a percent', 1);
  return (
    <>
      <Title k={k}>Power flows where it's needed</Title>
      <div style={{position: 'absolute', left: 140, top: 230, opacity: k}}><Wire w={1100} t={t} speed={1.6} /></div>
      <At x={620} y={450} k={cap}><Big size={90} color={VOLT}>{count(cap, 120340)} MW</Big></At>
      <At x={620} y={540} k={cap}><Big size={40}>can move between regions</Big></At>
      <div style={{position: 'absolute', left: 140, top: 640, opacity: best}}>
        <Row gap={16}>
          <Chip size={36}>765 kV</Chip><Chip size={36}>1,000 MW</Chip><Chip size={36}>160 km</Chip>
          <Big size={44}>→ loss</Big>
          <div style={{width: 300, height: 50, background: '#e6e9ef', border: `4px solid ${C.ink}`, borderRadius: 10, overflow: 'hidden'}}>
            <div style={{width: 300 * 0.011 * 10 * half, height: '100%', background: HEAT}} />
          </div>
          <Big size={44} color={HEAT}>0.5–1.1%</Big>
        </Row>
      </div>
      <Footnote at={at("That lets power flow from where it's made")}>Ministry of Power via PIB, Jan 2026 · Wikipedia: Electric power transmission (loss bar ×10 for visibility)</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 6. the step down

const StepDown: React.FC = () => {
  const k = useA('Near your city');
  const sub = useA('the highway ends at a substation');
  const s33 = useA('Transformers there bring the voltage down');
  const s11 = useA('for the feeder lines that run along your streets');
  const pole = useA('Then comes the grey box on a pole');
  const s230 = useA('down to the 230 volts at your socket');
  const rev = useA('Each step is the same trick as before');
  const ratio = useA('the voltage has dropped more than three thousand times');
  const lv = s230 > 0.5 ? 230 : s11 > 0.5 ? 11000 : s33 > 0.5 ? 33000 : 765000;
  return (
    <>
      <Title k={k}>Stop 4: the step down</Title>
      <div style={{position: 'absolute', left: 110, top: 200, opacity: k}}><Ladder h={620} level={lv} /></div>
      <At x={640} y={400} k={sub}><Substation w={420} /></At>
      <At x={1000} y={500} k={pole}><PoleTx h={340} /></At>
      <At x={1330} y={420} k={s230}><Socket size={260} k={s230} on /></At>
      <At x={820} y={720} k={rev}><Chip size={36}>fewer volts · more current · short trip</Chip></At>
      <At x={1330} y={640} k={ratio}><Chip bg={C.cost} fg="#fff" size={38}>765 kV ÷ 230 V ≈ 3,300× (our calc.)</Chip></At>
      <Footnote at={at('Near your city')}>CSTEP, Jul 2020 · Tata Power: 33 kV → 11 kV → 415/230 V · our calculation</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 7. the balancing act

const Balance: React.FC = () => {
  const t = useT();
  const k = useA('Now the strange part');
  const store = useA("The wires don't store electricity");
  const sec = useA('Every unit you use this second');
  const knows = useA("The grid knows it's out of balance");
  const more = useE('Switch on more fans and air conditioners', 1.2);
  const dip = useE('and the frequency dips', 1);
  const rise = useE('Make too much and it rises', 1);
  const hz = 50 - 0.12 * dip * (1 - rise) + 0.12 * rise;
  const tilt = 0.6 * more * (1 - rise) - 0.6 * rise;
  const fans = Math.round(1 + 3 * more);
  return (
    <>
      <Title k={k}>The balancing act</Title>
      <At x={420} y={300} k={store}><Chip bg={C.cost} fg="#fff" size={40}>wires store nothing</Chip></At>
      <At x={420} y={420} k={sec}><Row gap={14}><Clock size={110} p={(t * 0.5) % 1} color={C.ticket} /><Big size={40}>made = used,<br />every second</Big></Row></At>
      <div style={{position: 'absolute', left: 760, top: 220, opacity: knows}}>
        <Scale w={760} tilt={tilt}
          left={<Gen size={130} spin={t * 360 * (1 - 0.3 * dip * (1 - rise))} />}
          right={<div style={{display: 'flex', flexWrap: 'wrap', width: 180, justifyContent: 'center'}}>{Array.from({length: fans}, (_, i) => <Fan key={i} size={80} spin={t * 300 + i * 20} />)}</div>} />
      </div>
      <At x={420} y={640} k={knows}><Dial size={330} hz={hz} /></At>
      <At x={1140} y={800} k={knows}><Row gap={40}><Big size={36} color={C.muted}>generators</Big><Big size={36} color={C.muted}>fans, ACs, homes</Big></Row></At>
      <Footnote at={at('Now the strange part')}>Wikipedia: Utility frequency (load slows generators, frequency dips)</Footnote>
    </>
  );
};

const Inertia: React.FC = () => {
  const t = useT();
  const k = useA('Big spinning generators help here');
  const heavy = useA('Their sheer weight resists sudden change');
  const solar = useA('Solar panels have nothing spinning');
  const prog = useA('which can be programmed to follow');
  return (
    <>
      <Title k={k}>Spinning weight helps</Title>
      <At x={520} y={520} k={k}><Flywheel size={420} spin={t * 120} /></At>
      <At x={520} y={790} k={heavy}><Chip size={40}>heavy = steady</Chip></At>
      <At x={1220} y={470} k={solar}><Solar w={380} /></At>
      <At x={1220} y={700} k={prog}><Chip bg={C.green} fg="#fff" size={38}>electronics follow 50 Hz</Chip></At>
      <Footnote at={at('Big spinning generators help here')}>Wikipedia: Utility frequency (inertia; inverter-connected sources)</Footnote>
    </>
  );
};

const Record: React.FC = () => {
  const t = useT();
  const k = useA('So control rooms watch the frequency');
  const resp = useA('and generators are expected to respond');
  const hair = useA('keeping it within a hair of 50');
  const rec = useE("India's demand hit a record", 1.5);
  const held = useA('and the grid held');
  return (
    <>
      <Title k={k}>Watching the beat</Title>
      <At x={480} y={460} k={k}><Dial size={520} hz={50 + 0.02 * Math.sin(t * 3)} /></At>
      <At x={480} y={720} k={resp}><Chip size={36}>generators respond on their own</Chip></At>
      <At x={480} y={810} k={hair}><Chip bg={C.green} fg="#fff" size={36}>a hair either side of 50 Hz</Chip></At>
      <div style={{position: 'absolute', left: 1020, top: 260, opacity: rec}}>
        <Big size={36} color={C.muted}>ALL-TIME PEAK DEMAND</Big>
        {[{t: 'May 2024', v: 250, c: C.ticket}, {t: 'Apr 2026', v: 256, c: C.cost}].map((b) => (
          <div key={b.t} style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 24}}>
            <Big size={34} style={{width: 170}}>{b.t}</Big>
            <div style={{width: (b.v / 260) * 460 * rec, height: 64, background: b.c, border: `5px solid ${C.ink}`, borderRadius: 12}} />
            <Big size={40}>{b.v} GW</Big>
          </div>
        ))}
      </div>
      <At x={1300} y={620} k={held}><Chip bg={C.green} fg="#fff" size={44}>and the grid held ✓</Chip></At>
      <Footnote at={at('So control rooms watch the frequency')}>CERC draft grid code, Oct 2022 · News On Air (Ministry of Power), Apr 2026</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 8. 2012

const Collapse: React.FC = () => {
  const k = useA('Back to 2012');
  const line = useA('One line between Bina and Gwalior');
  const flow = useE('It was carrying about', 1.2);
  const trip = useA('Its breakers tripped');
  const rush = useA('Power rushed onto the few links');
  const fall = useE('the northern grid started losing frequency', 2);
  const fail = useA('and the system meant to switch off some load');
  const out = useA('The grid collapsed');
  const back = useE('It took about fifteen hours', 2.5);
  const again = useE('The next day the grid failed again', 2);
  return (
    <>
      <Title k={k}>Back to 30 July 2012</Title>
      <div style={{position: 'absolute', left: 120, top: 230, opacity: line}}>
        <Big size={40}>Bina – Gwalior line</Big>
        <Pipe w={760} cap={700} flow={700 + 750 * flow} cut={trip} />
        <Row gap={16}><Chip size={34}>built ≈700 MW</Chip><div style={{opacity: flow}}><Chip bg={C.cost} fg="#fff" size={34}>carrying ≈1,450 MW</Chip></div></Row>
      </div>
      <At x={1160} y={300} k={rush}><Chip bg={HEAT} fg="#fff" size={36}>load jumps to other lines</Chip></At>
      <At x={1160} y={480} k={fall}><Dial size={300} hz={50 - 0.45 * fall} /></At>
      <At x={1160} y={650} k={fail}><Chip size={34}>load shedding didn't work as designed</Chip></At>
      <div style={{position: 'absolute', left: 120, top: 640, opacity: out}}>
        <Row gap={14}>
          <Clock size={110} p={back * 0.625} color={C.cost} />
          <div>
            <Big size={36}>80% back in ~15 h</Big>
            <div style={{width: 420, height: 34, background: '#e6e9ef', border: `4px solid ${C.ink}`, borderRadius: 8, marginTop: 8, overflow: 'hidden'}}>
              <div style={{width: 420 * 0.8 * back, height: '100%', background: C.green}} />
            </div>
          </div>
        </Row>
      </div>
      <div style={{position: 'absolute', left: 1440, top: 200, opacity: again}}>
        <Big size={34}>31 July: 22 of 28 states</Big>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 40px)', gap: 6, marginTop: 10}}>
          {Array.from({length: 28}, (_, i) => <div key={i} style={{width: 40, height: 40, borderRadius: 6, border: `3px solid ${C.ink}`, background: i < Math.round(22 * again) ? '#2b3242' : SPARK}} />)}
        </div>
      </div>
      <Footnote at={at('Back to 2012')}>Wikipedia: 2012 India blackouts (enquiry report, 16 Aug 2012)</Footnote>
    </>
  );
};

const Enquiry: React.FC = () => {
  const k = useA('The enquiry that followed found weak monitoring tools');
  const items = [
    {k, t: 'weak monitoring tools'},
    {k: useA('control rooms leaning on mobile phones'), t: 'control rooms on mobile phones'},
    {k: useA("and generators that weren't responding"), t: "generators not responding to frequency"},
  ];
  return (
    <>
      <Title k={k}>What the enquiry found</Title>
      {items.map((x, i) => (
        <div key={i} style={{position: 'absolute', left: 160, top: 280 + i * 150, display: 'flex', alignItems: 'center', gap: 26,
          opacity: Math.min(1, x.k * 1.4), transform: `translateX(${(1 - x.k) * 120}px)`}}>
          <div style={{width: 74, height: 74, borderRadius: 37, background: C.cost, color: '#fff', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 44}}>!</div>
          <Big size={58}>{x.t}</Big>
        </div>
      ))}
      <Footnote at={at('The enquiry that followed found weak monitoring tools')}>Wikipedia: 2012 India blackouts (enquiry committee report, 16 Aug 2012)</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 9. the leaks

const Leaks: React.FC = () => {
  const t = useT();
  const k = useA('Even on a normal day');
  const heat = useA('Some becomes heat in wires');
  const stolen = useA('Some is stolen or never billed');
  const unpaid = useA('and some bills are never paid');
  const name = useA('Together these are called aggregate');
  const pct = useA('they were about 16 percent');
  const six = useA('roughly one unit in every six');
  const chart = useE("That's down from 22 percent", 2);
  const pts = [{y: '20-21', v: 22.32}, {y: '21-22', v: 16.44}, {y: '22-23', v: 15.11}, {y: '23-24', v: 16.12}];
  const X = (i: number) => 60 + i * 150, Y = (v: number) => 280 - (v - 12) * 18;
  const shown = Math.max(1, Math.ceil(pts.length * chart));
  return (
    <>
      <Title k={k}>The leaks</Title>
      <div style={{position: 'absolute', left: 120, top: 220, display: 'flex', gap: 14, opacity: k}}>
        {Array.from({length: 12}, (_, i) => {
          const off = i % 6 === 5;
          const drop = off ? Math.min(1, heat) * 80 : 0;
          return <div key={i} style={{width: 60, height: 60, borderRadius: 30, border: `4px solid ${C.ink}`, background: off ? HEAT : SPARK,
            transform: `translateY(${drop + Math.sin(t * 3 + i) * 4}px)`, opacity: off ? 1 - 0.4 * heat : 1}} />;
        })}
      </div>
      <div style={{position: 'absolute', left: 120, top: 420, display: 'flex', gap: 16}}>
        <div style={{opacity: heat}}><Chip bg={HEAT} fg="#fff" size={34}>heat in wires</Chip></div>
        <div style={{opacity: stolen}}><Chip size={34}>stolen / not billed</Chip></div>
        <div style={{opacity: unpaid}}><Chip size={34}>bills not paid</Chip></div>
      </div>
      <At x={480} y={590} k={name}><Big size={44}>AT&amp;C losses</Big></At>
      <At x={480} y={690} k={pct}><Big size={100} color={C.cost}>16.12%</Big></At>
      <At x={480} y={800} k={six}><Chip bg={C.ink} fg="#fff" size={36}>≈ 1 unit in 6 (our calculation)</Chip></At>
      <div style={{position: 'absolute', left: 980, top: 520, opacity: chart}}>
        <svg width={620} height={350}>
          <line x1={30} x2={600} y1={300} y2={300} stroke={C.ink} strokeWidth={3} />
          <path d={pts.slice(0, shown).map((p, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(p.v)}`).join(' ')} fill="none" stroke={C.cost} strokeWidth={7} />
          {pts.slice(0, shown).map((p, i) => (
            <g key={p.y}>
              <circle cx={X(i)} cy={Y(p.v)} r={11} fill={C.cost} stroke={C.ink} strokeWidth={3} />
              <text x={X(i)} y={Y(p.v) - 22} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={28} fill={C.ink}>{p.v}%</text>
              <text x={X(i)} y={332} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={24} fill={C.muted}>{p.y}</text>
            </g>
          ))}
        </svg>
      </div>
      <Footnote at={at('Even on a normal day')}>PFC report via Powerline, Jul 2025 · PIB, Aug 2023 · our calculation</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 10. recap

const Recap: React.FC = () => {
  const t = useT();
  const k = useA("So that's the journey");
  const steps = [
    {k: useA('A magnet spinning inside copper'), t: 'spin'},
    {k: useA('A transformer that pushes the voltage up'), t: 'step up'},
    {k: useA('A national highway where every generator'), t: 'one highway'},
    {k: useA('Two steps back down to your socket'), t: 'step down'},
    {k: useA('And a balance that has to hold'), t: 'balance'},
  ];
  const next = useA('Next time');
  const led = useA('and why LED bulbs got so much cheaper');
  return (
    <>
      <Big size={56} color={C.muted} style={{position: 'absolute', left: 140, top: 160, opacity: k}}>RECAP</Big>
      {steps.map((s, i) => (
        <div key={i} style={{position: 'absolute', left: 140, top: 250 + i * 104, display: 'flex', alignItems: 'center', gap: 22,
          opacity: Math.min(1, s.k * 1.4), transform: `translateX(${(1 - s.k) * 100}px)`}}>
          <div style={{width: 58, height: 58, borderRadius: 29, background: C.green, color: '#fff', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 34}}>✓</div>
          <Big size={52}>{s.t}</Big>
        </div>
      ))}
      <At x={1150} y={420} k={k}><Fan size={340} spin={t * 300} /></At>
      <At x={1150} y={760} k={next}><Row gap={20}><Big size={40} color={C.muted}>NEXT</Big><Bulb size={150} on={led} /></Row></At>
    </>
  );
};

export const SCENES: Scene[] = [
  {anchor: 'On the thirty-first of July 2012', el: Night},
  {anchor: 'In this video we follow one unit', el: Route},
  {anchor: 'Start at a power plant', el: Generator},
  {anchor: 'A big generator makes its electricity', el: PlantVolts},
  {anchor: "Here's the problem with sending power", el: Heat},
  {anchor: 'So engineers cheat', el: Cheat},
  {anchor: "That's what the giant transformer", el: StepUp},
  {anchor: 'Quick stop at the substation', el: TikBreak},
  {anchor: 'The high-voltage lines are the highways', el: Highway},
  {anchor: "For a long time India didn't have one grid", el: OneGrid},
  {anchor: "That lets power flow from where it's made", el: Flow},
  {anchor: 'Near your city', el: StepDown},
  {anchor: 'Now the strange part', el: Balance},
  {anchor: 'Big spinning generators help here', el: Inertia},
  {anchor: 'So control rooms watch the frequency', el: Record},
  {anchor: 'Back to 2012', el: Collapse},
  {anchor: 'The enquiry that followed found weak monitoring tools', el: Enquiry},
  {anchor: 'Even on a normal day', el: Leaks},
  {anchor: "So that's the journey", el: Recap},
];

const R = {x: 1690, y: 800, s: 0.55};
const BRK = {x: 470, y: 520, s: 0.9};
export const TIK: TikMove[] = [
  {anchor: 'On the thirty-first of July 2012', ...R, pose: 'shock', look: -1},
  {anchor: 'follow the electricity itself', ...R, pose: 'point', look: -1},
  {anchor: 'In this video we follow one unit', ...R, pose: 'cheer', look: -1},
  {anchor: 'Start at a power plant', ...R, pose: 'point', look: -1},
  {anchor: "it's far too low", ...R, pose: 'think', look: -1},
  {anchor: "Here's the problem with sending power", ...R, pose: 'think', look: -1},
  {anchor: 'So engineers cheat', ...R, pose: 'cheer', look: -1},
  {anchor: "That's what the giant transformer", ...R, pose: 'point', look: -1},
  {anchor: 'Quick stop at the substation', ...BRK, pose: 'cheer', look: 1},
  {anchor: "I'm Tik", ...BRK, pose: 'point', look: 1},
  {anchor: "We've opened up a ceiling fan", ...BRK, pose: 'think', look: 1},
  {anchor: 'tap subscribe', ...BRK, pose: 'point', look: 1},
  {anchor: 'back on the wire', ...BRK, pose: 'cheer', look: 1},
  {anchor: 'The high-voltage lines are the highways', ...R, pose: 'point', look: -1},
  {anchor: 'wrap around the Earth about twelve times', ...R, pose: 'shock', look: -1},
  {anchor: "For a long time India didn't have one grid", ...R, pose: 'think', look: -1},
  {anchor: 'Since then every generator in the country', ...R, pose: 'cheer', look: -1},
  {anchor: 'Near your city', ...R, pose: 'point', look: -1},
  {anchor: 'Now the strange part', ...R, pose: 'think', look: -1},
  {anchor: 'and the frequency dips', ...R, pose: 'shock', look: -1},
  {anchor: 'Big spinning generators help here', ...R, pose: 'point', look: -1},
  {anchor: "India's demand hit a record", ...R, pose: 'cheer', look: -1},
  {anchor: 'Back to 2012', ...R, pose: 'think', look: -1},
  {anchor: 'The grid collapsed', ...R, pose: 'shock', look: -1},
  {anchor: 'Even on a normal day', ...R, pose: 'point', look: -1},
  {anchor: "So that's the journey", ...R, pose: 'idle', look: -1},
  {anchor: 'Next time', ...R, pose: 'point', look: -1},
];

export const FX: Fx[] = [
  {anchor: 'Fans went quiet', file: 'sfx/pop.mp3', vol: 0.14},
  {anchor: 'In India it swings back and forth 50 times', file: 'sfx/ding.mp3', vol: 0.14},
  {anchor: 'the heat drops a hundred times', file: 'sfx/ding.mp3', vol: 0.16},
  {anchor: 'tap subscribe', file: 'sfx/pop.mp3', vol: 0.22, d: 0.9},
  {anchor: 'between Raichur and Sholapur', file: 'sfx/ding.mp3', vol: 0.16},
  {anchor: 'Its breakers tripped', file: 'sfx/pop.mp3', vol: 0.18},
  {anchor: 'and the grid held', file: 'sfx/ding.mp3', vol: 0.16},
  {anchor: 'roughly one unit in every six', file: 'sfx/pop.mp3', vol: 0.16},
];
