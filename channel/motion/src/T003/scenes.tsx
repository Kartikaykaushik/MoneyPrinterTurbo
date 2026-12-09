// T003 "Inside a pressure cooker": every scene and reveal is keyed to the phrase that says it.
// Anchors are always inside one clause of script.md (no punctuation inside), so they survive any caption split.
// Figures follow script.md / research.md; "our calculation" marks derived numbers.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, Footnote, Tub, useEase, useSpringAt} from '../kit';
import {at} from './timing';
import {At, Big, Chip, Clock, Cutaway, Digester, Figure, Flame, Gauge, Lentil, Mango, Pot, Shield, Thermo, WATER} from './art';
import type {Fx, Scene, TikMove} from '../episode';

const useA = (p: string, d = 0, cfg: {damping?: number; stiffness?: number} = {}) => useSpringAt(at(p) + d, cfg);
const useE = (p: string, dur = 0.6, d = 0) => useEase(at(p) + d, at(p) + d + dur);
const useT = () => useCurrentFrame() / 30;
const lerp = (k: number, a: number, b: number) => a + (b - a) * k;
const Title: React.FC<{children: React.ReactNode; k?: number; x?: number}> = ({children, k = 1, x = 110}) => (
  <Big size={70} style={{position: 'absolute', left: x, top: 90, opacity: k, transform: `translateY(${(1 - k) * 30}px)`}}>{children}</Big>
);

// ------------------------------------------------------------------ 0. cold open

const Ceiling: React.FC = () => {
  const boil = useE('It boils at about 100', 2.2);
  const stop = useA('and then it stops climbing');
  const higher = useE('Turn the flame higher', 0.8);
  const lid = useA('Seal a heavy lid', 0, {damping: 11});
  const rise = useE('and the water reaches about 120', 1.8);
  const temp = lerp(boil, 24, 100) + 20 * rise;
  const t = useT();
  const shake = stop > 0.5 && rise === 0 && higher > 0 ? Math.sin(t * 40) * 3 * Math.max(0, 1 - (t - at('Nothing')) * 0.8) : 0;
  return (
    <>
      <div style={{position: 'absolute', left: 260, top: 330}}><Pot w={640} boil={Math.max(boil, higher)} lid={lid} /></div>
      <div style={{position: 'absolute', left: 400, top: 790}}><Flame w={360} k={0.45 + 0.55 * higher} /></div>
      <div style={{position: 'absolute', left: 1060, top: 150, transform: `translateY(${shake}px)`}}>
        <Thermo value={Math.min(temp, 120)} h={700} marks={[100, 120]} ceiling={rise > 0 ? undefined : stop > 0.2 ? 100 : undefined} />
      </div>
      <Big size={150} color={rise > 0 ? C.cost : C.ink} style={{position: 'absolute', left: 1340, top: 330, opacity: boil}}>
        {Math.round(Math.min(temp, 120))}°C
      </Big>
      <Big size={44} color={C.muted} style={{position: 'absolute', left: 1345, top: 500, opacity: stop * (1 - rise)}}>the ceiling</Big>
      <Big size={44} color={C.cost} style={{position: 'absolute', left: 1345, top: 500, opacity: rise}}>sealed lid</Big>
      <Footnote at={at('It boils at about 100')}>At sea level · steam tables (Engineering ToolBox) · Hawkins: 121 °C at 15 psi</Footnote>
    </>
  );
};

const Parts: React.FC = () => {
  const k = useA('Those 20 extra degrees');
  const half = useA('cook in about half the time', 0.3);
  const menu = useA('In this video');
  const items = [
    {k: useA('why water hits a ceiling'), t: 'the 100° ceiling', hi: null},
    {k: useA('how a lid and a rubber ring'), t: 'one extra atmosphere', hi: 'gasket'},
    {k: useA('what the little weight on top'), t: 'the whistle', hi: 'weight'},
    {k: useA('and the backups that take over'), t: 'the backups', hi: 'plug'},
  ] as const;
  const cur = [...items].reverse().find((x) => x.k > 0.5);
  const t = useT();
  const lift = cur?.hi === 'weight' ? Math.max(0, Math.sin(t * 9)) * 18 : 0;
  return (
    <>
      <At x={560} y={580} k={k}><Cutaway w={620} hi={cur?.hi ?? null} lift={lift} jet={cur?.hi === 'weight' ? 1 : 0} /></At>
      <At x={560} y={170} k={half}><Chip bg={C.cost} fg="#fff" size={60}>+20 °C ≈ ½ the time</Chip></At>
      <Big size={56} color={C.muted} style={{position: 'absolute', left: 1060, top: 220, opacity: menu}}>WHAT'S AHEAD</Big>
      {items.map((x, i) => (
        <div key={i} style={{position: 'absolute', left: 1060, top: 320 + i * 130, display: 'flex', alignItems: 'center', gap: 24,
          opacity: Math.min(1, x.k * 1.4), transform: `translateX(${(1 - x.k) * 120}px)`}}>
          <div style={{width: 70, height: 70, borderRadius: 35, background: [C.ticket, C.cost, C.snack, C.green][i], color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 40}}>{i + 1}</div>
          <Big size={56}>{x.t}</Big>
        </div>
      ))}
      <Footnote at={at('Those 20 extra degrees')}>Hawkins: cooking times cut "by as much as half"</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 1. the ceiling

const Surface: React.FC = () => {
  const frame = useCurrentFrame();
  const mol = useA('Water molecules are always escaping');
  const air = useA('and the air above is always pushing');
  const eq = useE('Boiling starts when the vapour', 1.2);
  const more = useE('It just makes more steam', 0.8);
  const vap = 120 + 160 * eq;
  return (
    <>
      <Title k={useA("Here's why there's a ceiling")}>Why water stops at 100°</Title>
      <div style={{position: 'absolute', left: 160, top: 560, width: 1200, height: 330, background: WATER, borderRadius: 30}} />
      {Array.from({length: 18 + Math.round(16 * more)}).map((_, i) => {
        const speed = 0.5 + (i % 4) * 0.2 + more * 0.6;
        const u = ((frame / 30) * speed + (i * 0.37) % 1) % 1;
        const x = 200 + ((i * 97) % 1100);
        return <div key={i} style={{position: 'absolute', left: x + Math.sin(u * 6 + i) * 18, top: 600 - u * 380, width: 22, height: 22,
          borderRadius: 11, background: '#fff', border: `3px solid ${C.ticket}`, opacity: mol * (1 - u)}} />;
      })}
      {/* arrows: air pushing down (blue), vapour pushing up (orange) */}
      <div style={{position: 'absolute', left: 1430, top: 230, opacity: air}}>
        <div style={{width: 60, height: 300 * air, background: C.ticket, borderRadius: 12}} />
        <div style={{width: 0, height: 0, borderLeft: '50px solid transparent', borderRight: '50px solid transparent', borderTop: `60px solid ${C.ticket}`, marginLeft: -20}} />
        <Big size={36} color={C.ticket} style={{marginTop: 10}}>air</Big>
      </div>
      <div style={{position: 'absolute', left: 1600, top: 640 - vap, opacity: mol}}>
        <div style={{width: 0, height: 0, borderLeft: '50px solid transparent', borderRight: '50px solid transparent', borderBottom: `60px solid ${C.snack}`, marginLeft: -20}} />
        <div style={{width: 60, height: vap, background: C.snack, borderRadius: 12}} />
        <Big size={36} color="#d97a00" style={{marginTop: 10}}>vapour</Big>
      </div>
      <At x={760} y={330} k={eq}><Chip bg={C.cost} fg="#fff" size={60}>BOILING</Chip></At>
      <At x={760} y={470} k={useA('extra heat')}><Big size={44} color={C.ink}>more heat → more steam, not more degrees</Big></At>
      <Footnote at={at('Boiling starts when')}>Britannica: boiling point</Footnote>
    </>
  );
};

const Altitude: React.FC = () => {
  const m = useE('So the ceiling depends on the air', 1);
  const leh = useA('In Leh');
  const t88 = useA('and water boils at about 88');
  const slow = useA('so it cooks more slowly');
  const t = useT();
  return (
    <>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M0 900 L520 ${900 - 560 * m} L700 ${900 - 420 * m} L860 ${900 - 620 * m} L1300 900 Z`} fill="#b8c4d6" stroke={C.ink} strokeWidth={6} />
        <path d={`M790 ${900 - 540 * m} L860 ${900 - 620 * m} L930 ${900 - 540 * m} Z`} fill="#fff" />
        <line x1={0} x2={1920} y1={900} y2={900} stroke={C.ink} strokeWidth={6} />
      </svg>
      <At x={300} y={640} k={m}><Chip bg={C.panel}>Sea level · 100 °C</Chip></At>
      <At x={860} y={900 - 640 - 70} k={leh}><Chip bg={C.snack} size={46}>Leh · 3,520 m</Chip></At>
      <At x={1250} y={330} k={t88}><Big size={170} color={C.ticket}>≈88°C</Big></At>
      <At x={1350} y={600} k={slow} style={{display: 'flex', gap: 30, alignItems: 'center'}}>
        <Clock size={170} p={(t * 0.12) % 1} color={C.cost} /><Big size={54}>slower cooking</Big>
      </At>
      <Footnote at={at('In Leh')}>Boiling point vs altitude: Engineering ToolBox · Leh elevation: Britannica</Footnote>
    </>
  );
};

const TrapSteam: React.FC = () => {
  const lid = useA('That\'s the whole idea of a pressure cooker', 0, {damping: 12});
  const trap = useE('trap the steam', 3.5);
  const flip = useA('Which flips the question around');
  return (
    <>
      <At x={560} y={250} k={flip}><Big size={60} style={{textAlign: 'center', width: 900}}>less pressure → lower ceiling<br /><span style={{color: C.cost}}>more pressure → higher ceiling</span></Big></At>
      <div style={{position: 'absolute', left: 300, top: 500}}><Pot w={560} boil={0.8} lid={lid} /></div>
      <div style={{position: 'absolute', left: 1100, top: 380}}>
        <Gauge v={1 * trap} max={2} size={460} unit="extra pressure" marks={[{v: 0, label: '0'}, {v: 1, label: '+1 atm', c: C.cost}, {v: 2, label: '2'}]} />
      </div>
      <At x={1330} y={310} k={useA('You let the water make its own pressure')}><Big size={46}>steam makes its own pressure</Big></At>
    </>
  );
};

// ------------------------------------------------------------------ 2. one extra atmosphere

const Kgf: React.FC = () => {
  const a = useA('built around 1 kilogram of force');
  const psi = useA('about 15 pounds per square inch'), deg = useA('and 121 degrees inside');
  const drop = useE('built around 1 kilogram of force', 0.5, 0.2);
  return (
    <>
      <Title k={useA('How much pressure')}>How much pressure?</Title>
      {/* a 1 kg weight resting on a 1 cm square */}
      <div style={{position: 'absolute', left: 340, top: 560, width: 200, height: 200, background: C.ticket, borderRadius: 12, opacity: a,
        display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Big size={46} color="#fff">1 cm²</Big></div>
      <div style={{position: 'absolute', left: 330, top: lerp(drop, 100, 330), width: 220, height: 230, opacity: a}}>
        <svg width={220} height={230} viewBox="0 0 220 230"><path d="M30 230 L190 230 L160 40 L60 40 Z" fill={C.ink} /><rect x={80} y={0} width={60} height={50} rx={16} fill="none" stroke={C.ink} strokeWidth={14} />
          <text x={110} y={170} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={60} fill="#fff">1 kg</text></svg>
      </div>
      <At x={445} y={830} k={a}><Big size={44}>≈1 kgf/cm² · India's standard (IS 2347)</Big></At>
      <At x={1240} y={420} k={psi} rot={-4}><Chip bg={C.snack} size={110}>15 psi</Chip></At>
      <At x={1300} y={680} k={deg} rot={3}><Chip bg={C.cost} fg="#fff" size={110}>121 °C</Chip></At>
      <Footnote at={at('built around 1 kilogram of force')}>IS 2347:2006 · Hawkins · TTK Prestige manual</Footnote>
    </>
  );
};

const Atmospheres: React.FC = () => {
  const out = useA("That's close to one extra atmosphere"), dbl = useA('So inside a cooker the pressure is roughly double');
  const rise = useE('water boils at about 120 degrees', 1.4);
  const col = (x: number, n: number, k: number, label: string, c: string) => (
    <>
      {Array.from({length: n}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: x, top: 820 - (i + 1) * 230 * k, width: 300, height: 210 * k, background: c, borderRadius: 24,
          opacity: k, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `5px solid ${C.ink}`}}>
          <Big size={52} color="#fff">1 atm</Big>
        </div>
      ))}
      <Big size={44} style={{position: 'absolute', left: x, width: 300, textAlign: 'center', top: 850, opacity: k}}>{label}</Big>
    </>
  );
  return (
    <>
      {col(200, 1, out, 'outside', C.ticket)}
      {col(620, 2, dbl, 'inside', C.cost)}
      <div style={{position: 'absolute', left: 1180, top: 120}}><Thermo value={100 + 20 * rise} h={760} /></div>
      <Big size={150} color={C.cost} style={{position: 'absolute', left: 1450, top: 380, opacity: rise}}>≈120°</Big>
      <Footnote at={at('and by our calculation')}>Our calculation: 1 kgf/cm² ≈ 0.98 bar extra · water boils at 120.2 °C at 2.0 bar (steam tables)</Footnote>
    </>
  );
};

const LidForce: React.FC = () => {
  const frame = useCurrentFrame();
  const grid = useA('One kilogram on a square centimetre');
  const merge = useE('and the steam is pushing on it', 1.2);
  const four = useA("That's about four adults");
  const flip = useE('from the inside', 0.6);
  return (
    <>
      {/* lid seen side-on, with arrows pushing up */}
      <div style={{position: 'absolute', left: 300, top: 560, width: 760, height: 46, background: '#8c94a6', border: `6px solid ${C.ink}`, borderRadius: 23, opacity: grid}} />
      {Array.from({length: 11}).map((_, i) => {
        const x = 330 + i * 68 + (680 / 2 - i * 68 + 20) * merge;
        const h = 80 + Math.sin(frame / 6 + i) * 6;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: 630, opacity: grid * (1 - merge * 0.9)}}>
            <div style={{width: 0, height: 0, borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderBottom: `28px solid ${C.cost}`, marginLeft: -8}} />
            <div style={{width: 20, height: h, background: C.cost, borderRadius: 6}} />
            <Big size={22} color={C.cost} style={{marginLeft: -10}}>1 kg</Big>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 620, top: 630, opacity: merge, transform: `scale(${0.5 + 0.5 * merge})`, transformOrigin: 'top center'}}>
        <div style={{width: 0, height: 0, borderLeft: '70px solid transparent', borderRight: '70px solid transparent', borderBottom: `90px solid ${C.cost}`}} />
        <div style={{width: 70, height: 200, background: C.cost, marginLeft: 35, borderRadius: 10}} />
      </div>
      <At x={680} y={420} k={merge}><Big size={80} color={C.cost}>≈314 kgf on a 20 cm lid</Big></At>
      <div style={{position: 'absolute', left: 1180, top: 200, display: 'flex', gap: 14, transform: `rotate(${180 * flip}deg)`, transformOrigin: '300px 330px'}}>
        {[C.ticket, C.green, C.snack, '#9b5de5'].map((c, i) => (
          <div key={i} style={{opacity: Math.min(1, four * 3 - i * 0.6), transform: `translateY(${(1 - four) * -200}px)`}}><Figure h={300} color={c} /></div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 1160, top: 520, width: 620, height: 30, background: '#8c94a6', border: `5px solid ${C.ink}`, borderRadius: 15, opacity: four}} />
      <At x={1470} y={140} k={four}><Big size={50}>≈ 4 adults, from the inside</Big></At>
      <Footnote at={at('But add it up across a lid')}>Our calculation: 20 cm lid ≈ 314 cm² × 1 kgf/cm² · 4 × 75 kg</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 3. the ring

const Gasket: React.FC = () => {
  const ring = useA('Holding all that in');
  const gaps = useE('Steam is very good at finding gaps', 0.8);
  const worn = useA('and a worn or damaged ring');
  const frame = useCurrentFrame();
  return (
    <>
      <Title k={ring}>The ring that holds it</Title>
      <At x={560} y={580} k={ring}><Cutaway w={620} hi="gasket" gap={gaps} /></At>
      {/* big gasket ring */}
      <div style={{position: 'absolute', left: 1180, top: 300, width: 520, height: 520, borderRadius: 260, border: `56px solid #3b3f4a`, boxSizing: 'border-box',
        opacity: ring, transform: `rotate(${frame * 0.3}deg)`}} />
      {worn > 0 && <div style={{position: 'absolute', left: 1610, top: 520, width: 60, height: 22, background: C.bg2, transform: `scale(${worn})`, borderRadius: 4}} />}
      <At x={1440} y={830} k={worn}><Chip bg={C.cost} fg="#fff">worn ring = steam leaks</Chip></At>
      <Footnote at={at('Steam is very good')}>TTK Prestige: a damaged gasket affects sealing</Footnote>
    </>
  );
};

const LidLock: React.FC = () => {
  const k = useA('The lid is also built');
  const tug = useA('a pull of 12 kilograms of force');
  const fall = useE('dropped below 0.18', 2.5);
  const open = useE('That\'s why the lid fights you', 0.8, 0.6);
  const t = useT();
  const wiggle = tug > 0.5 && open === 0 ? Math.sin(t * 30) * 4 : 0;
  return (
    <>
      <div style={{position: 'absolute', left: 200, top: 330, transform: `translate(${wiggle}px, ${-120 * open}px) rotate(${-8 * open}deg)`, opacity: k}}>
        <svg width={700} height={160} viewBox="0 0 700 160"><path d="M20 130 Q350 10 680 130 Z" fill="#8c94a6" stroke={C.ink} strokeWidth={8} /><rect x={600} y={100} width={100} height={30} rx={15} fill={C.ink} /></svg>
      </div>
      <div style={{position: 'absolute', left: 220, top: 480, width: 660, height: 330, background: '#c9ced8', border: `8px solid ${C.ink}`, borderRadius: '0 0 50px 50px', opacity: k}} />
      <At x={820} y={250} k={tug} rot={-10}><Chip bg={C.ticket} fg="#fff" size={52}>pull: 12 kgf</Chip></At>
      <div style={{position: 'absolute', left: 1130, top: 260}}>
        <Gauge v={k > 0 ? 1 - 0.82 * fall : 0} max={1.2} size={500} unit="kgf/cm²"
          marks={[{v: 0.18, label: '0.18', c: C.green}, {v: 1, label: '1.0', c: C.cost}]} />
      </div>
      <At x={1380} y={860} k={open}><Chip bg={C.green} fg="#fff">opens only below 0.18</Chip></At>
      <Footnote at={at('India\'s standard tests exactly that')}>IS 2347:2006, lid-opening test</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ Tik's break (kk's rule: every video, 25–50%)

const TikBreak: React.FC = () => {
  const k = useA('Quick pause before the whistle');
  const made = useA("how they're made"), moved = useA('how they move'), priced = useA('and why they cost');
  const card = useA("If you've ever wondered");
  const sub = useA('tap subscribe'), press = useE('tap subscribe', 0.25, 0.9);
  return (
    <>
      <div style={{position: 'absolute', left: 900, top: 120, width: 900, opacity: k, transform: `translateY(${(1 - k) * 40}px)`}}>
        <Big size={40} color={C.muted}>THIS CHANNEL</Big>
        <Big size={78}>Everyday things, explained</Big>
        <div style={{display: 'flex', gap: 20, marginTop: 20}}>
          {[{k: made, t: 'Made', c: C.ticket}, {k: moved, t: 'Moved', c: C.green}, {k: priced, t: 'Priced', c: C.snack}].map((x) => (
            <div key={x.t} style={{opacity: x.k, transform: `scale(${0.6 + 0.4 * x.k})`}}><Chip bg={x.c} fg="#fff" size={46}>{x.t}</Chip></div>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', left: 900, top: 470, width: 600, height: 300, background: C.panel, borderRadius: 26, overflow: 'hidden',
        boxShadow: '0 24px 60px rgba(29,43,83,.16)', opacity: card, transform: `scale(${0.7 + 0.3 * card})`, transformOrigin: 'left center'}}>
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 230, background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Tub size={150} />
        </div>
        <Big size={26} color={C.muted} style={{position: 'absolute', left: 260, top: 36}}>WATCH NEXT</Big>
        <Big size={42} style={{position: 'absolute', left: 260, top: 80, width: 330}}>Why cinema popcorn costs more than your ticket</Big>
      </div>
      <div style={{position: 'absolute', left: 900, top: 810, opacity: sub, transform: `scale(${(0.6 + 0.4 * sub) * (1 - 0.08 * Math.sin(press * Math.PI))})`, transformOrigin: 'left center'}}>
        <div style={{background: press > 0.5 ? C.muted : C.cost, color: '#fff', borderRadius: 16, padding: '18px 30px', fontFamily: 'Inter', fontWeight: 800,
          fontSize: 40, boxShadow: '0 10px 0 rgba(29,43,83,.85)'}}>{press > 0.5 ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'}</div>
      </div>
    </>
  );
};

// ------------------------------------------------------------------ 4. a weight on a hole

const Regulator: React.FC = () => {
  const k = useA('Now the part everyone knows');
  const pipe = useA('On top of the lid is a narrow vent pipe'), wt = useA('and sitting on that pipe is a small weight');
  const none = useA('No springs');
  return (
    <>
      <Title k={k}>A weight on a hole</Title>
      <At x={720} y={600} k={k}><Cutaway w={720} hi={wt > 0.5 ? 'weight' : pipe > 0.5 ? 'vent' : null} /></At>
      <At x={1380} y={420} k={pipe}><Chip>vent pipe</Chip></At>
      <At x={1380} y={540} k={wt}><Chip bg={C.cost} fg="#fff">weight</Chip></At>
      <At x={1420} y={720} k={none} rot={-3}><Big size={56} color={C.muted} style={{textDecoration: 'line-through'}}>springs · electronics</Big></At>
    </>
  );
};

const Whistle: React.FC = () => {
  const t = useT();
  const k = useA('While the pressure is low');
  const build = useE('As the pressure builds', 3);
  const pop = at('it lifts');
  const cyc = t >= pop ? ((t - pop) % 2.4) / 2.4 : -1;
  const lift = cyc < 0 ? 0 : cyc < 0.25 ? cyc * 4 * 60 : cyc < 0.6 ? 60 : Math.max(0, 60 - (cyc - 0.6) * 300);
  const push = cyc < 0 ? 0.3 + 0.75 * build : cyc < 0.6 ? 1.05 - cyc * 0.4 : 0.85 + (cyc - 0.6) * 0.5;
  const shriek = useA('That rattle and shriek');
  return (
    <>
      <At x={560} y={600} k={k}><Cutaway w={760} lift={lift} jet={lift > 20 ? 1 : 0} /></At>
      {/* force arrows: weight (down) vs steam push (up) */}
      <div style={{position: 'absolute', left: 1130, top: 240, opacity: k}}>
        <Big size={40} color={C.ink}>weight</Big>
        <div style={{width: 70, height: 220, background: C.ink, borderRadius: 12, marginTop: 10}} />
      </div>
      <div style={{position: 'absolute', left: 1330, top: 480 - 260 * push, opacity: k}}>
        <Big size={40} color={C.cost}>steam push</Big>
        <div style={{width: 70, height: 260 * push, background: C.cost, borderRadius: 12, marginTop: 10}} />
      </div>
      <div style={{position: 'absolute', left: 1100, top: 490, width: 360, height: 8, background: C.ink, opacity: k}} />
      <At x={1520} y={760} k={shriek} rot={-6}><Chip bg={C.snack} size={72}>= the whistle</Chip></At>
    </>
  );
};

const Balance: React.FC = () => {
  const hole = useA('For a hole 3 millimetres across'), g70 = useA('about 70 grams');
  const same = useA('Same pressure'), diff = useA('very different areas');
  return (
    <>
      <Title k={useA('And because the hole is tiny')}>Tiny hole, light weight</Title>
      <div style={{position: 'absolute', left: 200, top: 330, width: 640, height: 500, background: C.panel, borderRadius: 30, opacity: hole,
        boxShadow: '0 24px 60px rgba(29,43,83,.14)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20}}>
        <div style={{width: 30, height: 30, borderRadius: 15, background: C.ink}} />
        <Big size={46}>3 mm hole</Big>
        <Big size={110} color={C.cost} style={{opacity: g70}}>≈70 g</Big>
      </div>
      <div style={{position: 'absolute', left: 1060, top: 330, width: 640, height: 500, background: C.panel, borderRadius: 30, opacity: g70,
        boxShadow: '0 24px 60px rgba(29,43,83,.14)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20}}>
        <div style={{width: 200, height: 200, borderRadius: 100, background: '#8c94a6', border: `6px solid ${C.ink}`}} />
        <Big size={46}>20 cm lid</Big>
        <Big size={110} color={C.cost}>≈314 kgf</Big>
      </div>
      <At x={950} y={580} k={same}><Chip bg={C.ticket} fg="#fff" size={44}>both 1 kgf/cm²</Chip></At>
      <At x={950} y={900} k={diff}><Big size={50}>same pressure · very different areas</Big></At>
      <Footnote at={at('For a hole 3 millimetres')}>Our calculation for an illustrative 3 mm vent, not a specific model</Footnote>
    </>
  );
};

const NotATimer: React.FC = () => {
  const t = useT();
  const k = useA('So the whistle isn\'t a timer');
  const maker = useA('says that counting whistles');
  const start = at('start timing when');
  const sw = useA('start timing when');
  const fast = useA('If it whistles more than 4');
  const rate = fast > 0 ? Math.min(6, 2 + (t - at('If it whistles more than 4')) * 2) : 2;
  return (
    <>
      <At x={960} y={200} k={k}><Big size={84}>whistle = pressure relief<span style={{color: C.cost}}>, not a timer</span></Big></At>
      <At x={560} y={420} k={maker} rot={-3}><Chip size={40}>"counting whistles may give you the wrong time"</Chip></At>
      <At x={520} y={700} k={sw} style={{display: 'flex', gap: 24, alignItems: 'center'}}>
        <Clock size={220} p={t > start ? ((t - start) * 0.08) % 1 : 0} color={C.green} />
        <Big size={46} style={{width: 330}}>time from full pressure, then lower the flame</Big>
      </At>
      <At x={1380} y={700} k={fast} style={{textAlign: 'center'}}>
        <Big size={150} color={rate > 4 ? C.cost : C.green}>{rate.toFixed(0)}</Big>
        <Big size={40}>whistles a minute</Big>
        <Big size={40} color={C.cost} style={{opacity: rate > 4 ? 1 : 0}}>more than 4 = flame too high</Big>
      </At>
      <Footnote at={at('The maker of one of')}>Hawkins FAQ 5 and 15</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 5. twenty degrees, half the time

const Chemistry: React.FC = () => {
  const k = useA('So why do 20 degrees');
  const dal = useE('When dal or rajma softens', 4);
  const fast = useA('hotter means faster');
  return (
    <>
      <Title k={k}>Cooking is chemistry</Title>
      <div style={{position: 'absolute', left: 260, top: 330, display: 'flex', flexWrap: 'wrap', width: 700, gap: 30}}>
        {Array.from({length: 12}).map((_, i) => <Lentil key={i} size={140} k={Math.min(1, Math.max(0, dal * 1.4 - i * 0.04))} />)}
      </div>
      <At x={1420} y={420} k={useA("that's a chemical change")}><Chip bg={C.snack} size={52}>softening = a chemical change</Chip></At>
      <At x={1420} y={640} k={fast}><Big size={110} color={C.cost}>hotter → faster</Big></At>
      <Footnote at={at('and food scientists model it')}>Koriyama et al., Food Sci. Technol. Res. 24(5), 2018</Footnote>
    </>
  );
};

const Doubling: React.FC = () => {
  const rule = useA('A rough rule of thumb');
  const s1 = useA('a reaction runs about twice as fast'), s2 = useA('From 100 to 120'), s3 = useA('some of that softening could run');
  const steps = [
    {k: rule, x: 260, h: 140, label: '100 °C', mult: '×1', c: C.ticket},
    {k: s1, x: 760, h: 280, label: '110 °C', mult: '×2', c: C.snack},
    {k: s3, x: 1260, h: 500, label: '120 °C', mult: 'up to ×4', c: C.cost},
  ];
  return (
    <>
      <Title k={rule}>Rule of thumb: +10 °C ≈ ×2 speed</Title>
      {steps.map((s, i) => (
        <React.Fragment key={i}>
          <div style={{position: 'absolute', left: s.x, top: 820 - s.h * s.k, width: 360, height: s.h * s.k, background: s.c, borderRadius: '22px 22px 6px 6px'}} />
          <Big size={64} color={s.c} style={{position: 'absolute', left: s.x, width: 360, textAlign: 'center', top: 820 - s.h * s.k - 90, opacity: s.k}}>{s.mult}</Big>
          <Big size={40} style={{position: 'absolute', left: s.x, width: 360, textAlign: 'center', top: 835, opacity: s.k}}>{s.label}</Big>
        </React.Fragment>
      ))}
      <At x={940} y={330} k={s2} rot={4}><Chip size={36}>two 10° steps · our calculation</Chip></At>
      <Footnote at={at('A rough rule of thumb')}>Chemguide: "a rough and ready guide"; not true for every reaction</Footnote>
    </>
  );
};

const RealKitchen: React.FC = () => {
  const k = useA('In a real kitchen');
  const steps = useA('because the cooker still has to heat up');
  const bars = useE("In the maker's own tests", 1.2);
  const half = useA('Roughly half');
  return (
    <>
      <Title k={k}>What kitchens actually get</Title>
      <At x={1450} y={300} k={steps}><Big size={42} style={{textAlign: 'center', width: 600}}>heat up → build pressure → cook → cool down</Big></At>
      {[{label: 'open pot', v: 100, c: C.ticket, y: 470}, {label: 'pressure cooker', v: 47, c: C.cost, y: 680}].map((b, i) => (
        <React.Fragment key={i}>
          <Big size={44} style={{position: 'absolute', left: 140, top: b.y + 40, width: 400}}>{b.label}</Big>
          <div style={{position: 'absolute', left: 540, top: b.y, width: 1100 * (b.v / 100) * bars, height: 140, background: b.c, borderRadius: 22}} />
          <Big size={60} color={b.c} style={{position: 'absolute', left: 560 + 1100 * (b.v / 100) * bars, top: b.y + 32, opacity: bars}}>{b.v}%</Big>
        </React.Fragment>
      ))}
      <At x={1380} y={940} k={half} rot={-4}><Chip bg={C.snack} size={60}>53% less time ≈ half</Chip></At>
      <Footnote at={at("In the maker's own tests")}>Hawkins company tests, FAQ 32 (average of basic foods, 5-litre cooker)</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 6. backups

const Blocked: React.FC = () => {
  const k = useA('what if the vent pipe gets blocked');
  const rise = useE('and the pressure keeps rising', 3);
  return (
    <>
      <At x={620} y={600} k={k}><Cutaway w={720} blocked={1} hi="vent" /></At>
      <div style={{position: 'absolute', left: 1160, top: 260}}>
        <Gauge v={1 + 1.2 * rise} max={3} size={520} unit="kgf/cm²" marks={[{v: 1, label: 'normal', c: C.green}, {v: 3, label: '3', c: C.cost}]} />
      </div>
      <At x={1420} y={880} k={useA('People have worried about this')}><Big size={46}>a worry since the first cooker</Big></At>
    </>
  );
};

const Papin: React.FC = () => {
  const k = useA('When Denis Papin built');
  const v = useA('he fitted it with a safety valve');
  const t = useT();
  return (
    <>
      <At x={560} y={560} k={k}><Digester w={640} lever={v > 0.5 ? Math.max(0, Math.sin(t * 4)) : 0} /></At>
      <At x={1330} y={330} k={k}><Big size={200} color={C.cost}>1679</Big></At>
      <At x={1330} y={540} k={k}><Big size={52}>Denis Papin's steam digester</Big></At>
      <At x={1330} y={700} k={v}><Chip bg={C.green} fg="#fff" size={52}>+ his own safety valve</Chip></At>
      <Footnote at={at('When Denis Papin built')}>Britannica: Denis Papin · drawing is our own illustration</Footnote>
    </>
  );
};

const Layers: React.FC = () => {
  const k = useA('A modern cooker has more than one backup');
  const plug = useA('Many have a safety plug'), melt = useE('and the steam escapes through the hole it leaves', 0.8);
  const grs = useA('Some cookers add one more layer'), out = useE('part of the rubber gasket is pushed out', 0.8);
  const layers = [
    {n: 1, label: 'weight valve', sub: 'blocked', k, off: true, c: C.muted},
    {n: 2, label: 'melting safety plug', sub: 'gives way below 3 kgf/cm²', k: plug, c: C.cost},
    {n: 3, label: 'gasket pushes out', sub: 'on some cookers', k: grs, c: C.ticket},
  ];
  return (
    <>
      <Title k={k}>Backups for the backup</Title>
      <At x={520} y={620} k={k}><Cutaway w={640} blocked={1} hi={grs > 0.5 ? 'gasket' : plug > 0.5 ? 'plug' : null} plugGone={melt} gasketOut={out} /></At>
      {layers.map((l, i) => (
        <div key={i} style={{position: 'absolute', left: 1020, top: 250 + i * 230, display: 'flex', alignItems: 'center', gap: 28, opacity: l.k,
          transform: `translateX(${(1 - l.k) * 200}px)`}}>
          <Shield n={l.n} size={150} color={l.c} off={l.off} />
          <div>
            <Big size={54} color={l.off ? C.muted : C.ink} style={{textDecoration: l.off ? 'line-through' : 'none'}}>{l.label}</Big>
            <Big size={34} color={C.muted} style={{fontWeight: 700}}>{l.sub}</Big>
          </div>
        </div>
      ))}
      <Footnote at={at('Many have a safety plug')}>IS 2347:2006 (plug melts before 3 kgf/cm²) · TTK Prestige manual (gasket release)</Footnote>
    </>
  );
};

const Burst: React.FC = () => {
  const k = useA('And the body itself is tested');
  const six = useE('a cooker has to survive a bursting test', 2);
  return (
    <>
      <Title k={k}>Tested far past normal</Title>
      <div style={{position: 'absolute', left: 260, top: 250}}>
        <Gauge v={6 * six} max={6.5} size={620} marks={[{v: 1, label: '1×', c: C.green}, {v: 2, label: '2×'}, {v: 6, label: '6×', c: C.cost}]} />
      </div>
      <At x={1360} y={520} k={six}><Big size={260} color={C.cost}>6×</Big></At>
      <At x={1360} y={740} k={six}><Big size={44} style={{textAlign: 'center', width: 640}}>1× cooking · 2× proof test<br />6× bursting test</Big></At>
      <Footnote at={at('Under India\'s standard')}>IS 2347:2006: proof test ≥ 2×, bursting test ≥ 6× the cooking pressure</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 7. the mark on the box

const Mark: React.FC = () => {
  const k = useA('Those tests only help');
  const qco = useA('Since August 2020'), isi = useA('the ISI mark');
  return (
    <>
      <div style={{position: 'absolute', left: 300, top: 260, width: 560, height: 560, background: '#e9c46a', border: `8px solid ${C.ink}`, borderRadius: 24, opacity: k,
        transform: `rotate(${-4 * k}deg)`}}>
        <Big size={46} color={C.ink} style={{position: 'absolute', left: 40, top: 40}}>PRESSURE COOKER</Big>
        <div style={{position: 'absolute', left: 140, top: 150, transform: `scale(${isi}) rotate(-8deg)`, border: `10px solid ${C.ink}`, borderRadius: 40,
          padding: '20px 30px', background: '#fff'}}>
          <Big size={64} color={C.ink}>IS 2347</Big>
        </div>
      </div>
      <At x={1380} y={380} k={qco}><Chip bg={C.ticket} fg="#fff" size={56}>Required since 1 Aug 2020</Chip></At>
      <At x={1380} y={540} k={qco}><Big size={44} style={{textAlign: 'center', width: 700}}>Indian Standard + BIS (ISI) mark on every domestic cooker</Big></At>
      <Footnote at={at('Since August 2020')}>Domestic Pressure Cooker (Quality Control) Order, 2020 · PIB</Footnote>
    </>
  );
};

const Order: React.FC = () => {
  const k = useA("India's consumer protection authority");
  const n = useE("India's consumer protection authority", 1.6, 0.4);
  const r = useA('recall them'), f2 = useA('refund the buyers'), p = useA('and pay a penalty');
  const ch = useA('Amazon challenged the order');
  return (
    <>
      <At x={560} y={420} k={k}><Big size={200} color={C.cost}>{Math.round(2265 * n).toLocaleString('en-IN')}</Big></At>
      <At x={560} y={570} k={k}><Big size={48}>cookers below the mandatory standard</Big></At>
      <div style={{position: 'absolute', left: 1180, top: 280, display: 'flex', flexDirection: 'column', gap: 26}}>
        {[{k: r, t: 'recall'}, {k: f2, t: 'refund buyers'}, {k: p, t: '₹1,00,000 penalty'}].map((x, i) => (
          <div key={i} style={{opacity: x.k, transform: `translateX(${(1 - x.k) * 160}px)`}}><Chip bg={i === 2 ? C.snack : C.panel} size={56}>{x.t}</Chip></div>
        ))}
      </div>
      <At x={1400} y={820} k={ch}><Big size={42} color={C.muted}>Amazon challenged the order in court</Big></At>
      <Footnote at={at("India's consumer protection authority")}>CCPA order, 4 Aug 2022 (PIB) · Business Standard, Sep 2022</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 8. recap and end

const Recap: React.FC = () => {
  const k = useA("So that's the whole machine");
  const ring = useA('a rubber ring'), wt = useA('and a small weight on a hole');
  const atm = useA('holding back one extra atmosphere');
  const tag = useA('That pushes water from 100');
  const t = useT();
  const lift = atm > 0.5 ? Math.max(0, Math.sin(t * 5)) * 22 : 0;
  return (
    <>
      <At x={620} y={580} k={k}><Cutaway w={720} hi={wt > 0.5 ? 'weight' : ring > 0.5 ? 'gasket' : null} lift={lift} jet={atm > 0.5 ? 0.8 : 0} /></At>
      <div style={{position: 'absolute', left: 1120, top: 260, display: 'flex', flexDirection: 'column', gap: 30}}>
        {[{k: atm, t: '+1 atmosphere'}, {k: tag, t: '+20 °C (100 → 120)'}, {k: tag, t: '≈ ½ the cooking time'}].map((x, i) => (
          <div key={i} style={{opacity: Math.min(1, x.k * 2 - i * 0.3), transform: `translateX(${(1 - x.k) * 160}px)`}}>
            <Chip bg={[C.ticket, C.cost, C.snack][i]} fg={i === 2 ? C.ink : '#fff'} size={64}>{x.t}</Chip>
          </div>
        ))}
      </div>
    </>
  );
};

const Outro: React.FC = () => {
  const k = useA('If you like knowing');
  const next = useA('the long trip an Indian mango');
  const t = useT();
  return (
    <>
      <At x={620} y={300} k={k}><Big size={64} style={{textAlign: 'center', width: 1000}}>How everyday things really work</Big></At>
      <div style={{position: 'absolute', left: 980, top: 420, width: 760, height: 430, background: C.panel, borderRadius: 30, opacity: next,
        boxShadow: '0 24px 60px rgba(29,43,83,.16)', transform: `scale(${0.7 + 0.3 * next})`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 16, background: C.snack}} />
        <Big size={40} color={C.muted} style={{position: 'absolute', left: 40, top: 46}}>NEXT</Big>
        <div style={{position: 'absolute', left: 60 + interpolate(t % 6, [0, 6], [0, 420]), top: 150}}><Mango size={180} /></div>
        <Big size={48} style={{position: 'absolute', left: 40, top: 330}}>A mango's trip to America</Big>
      </div>
    </>
  );
};

// ------------------------------------------------------------------ schedule

export const SCENES: Scene[] = [
  {anchor: 'Put a pot of water', el: Ceiling},
  {anchor: 'Those 20 extra degrees', el: Parts},
  {anchor: "Here's why there's a ceiling", el: Surface},
  {anchor: 'So the ceiling depends on the air', el: Altitude},
  {anchor: 'Which flips the question around', el: TrapSteam},
  {anchor: 'How much pressure', el: Kgf},
  {anchor: "That's close to one extra atmosphere", el: Atmospheres},
  {anchor: 'One kilogram on a square centimetre', el: LidForce},
  {anchor: 'Holding all that in', el: Gasket},
  {anchor: 'The lid is also built', el: LidLock},
  {anchor: 'Quick pause before the whistle', el: TikBreak},
  {anchor: 'Now the part everyone knows', el: Regulator},
  {anchor: 'While the pressure is low', el: Whistle},
  {anchor: 'And because the hole is tiny', el: Balance},
  {anchor: "So the whistle isn't a timer", el: NotATimer},
  {anchor: 'So why do 20 degrees', el: Chemistry},
  {anchor: 'A rough rule of thumb', el: Doubling},
  {anchor: 'In a real kitchen', el: RealKitchen},
  {anchor: 'what if the vent pipe gets blocked', el: Blocked},
  {anchor: 'When Denis Papin built', el: Papin},
  {anchor: 'A modern cooker has more than one backup', el: Layers},
  {anchor: 'And the body itself is tested', el: Burst},
  {anchor: 'Those tests only help', el: Mark},
  {anchor: "India's consumer protection authority", el: Order},
  {anchor: "So that's the whole machine", el: Recap},
  {anchor: 'If you like knowing', el: Outro},
];

// Tik moves around the frame with the action (bottom-right by default, left when the diagram is on the right).
const R = {x: 1690, y: 800, s: 0.55};
const L = {x: 210, y: 820, s: 0.5};
const T = {x: 1720, y: 330, s: 0.42};
export const TIK: TikMove[] = [
  {anchor: 'Put a pot of water', ...R, pose: 'idle', look: -1},
  {anchor: 'and then it stops climbing', ...R, pose: 'think', look: -1},
  {anchor: 'Nothing', ...R, pose: 'shock', look: -1},
  {anchor: 'and the water reaches about 120', ...R, pose: 'cheer', look: -1},
  {anchor: 'Those 20 extra degrees', ...R, pose: 'point', look: -1},
  {anchor: 'In this video', x: 1700, y: 860, s: 0.42, pose: 'cheer', look: -1},
  {anchor: "Here's why there's a ceiling", x: 1700, y: 860, s: 0.42, pose: 'think', look: -1},
  {anchor: 'So the ceiling depends on the air', ...L, pose: 'point', look: 1},
  {anchor: 'and water boils at about 88', ...L, pose: 'shock', look: 1},
  {anchor: 'Which flips the question around', ...R, pose: 'think', look: -1},
  {anchor: "That's the whole idea of a pressure cooker", ...R, pose: 'cheer', look: -1},
  {anchor: 'How much pressure', ...R, pose: 'think', look: -1},
  {anchor: "That's close to one extra atmosphere", ...R, pose: 'point', look: -1},
  {anchor: 'One kilogram on a square centimetre', ...R, pose: 'idle', look: -1},
  {anchor: 'and the steam is pushing on it', ...R, pose: 'shock', look: -1},
  {anchor: "That's about four adults", x: 1000, y: 640, s: 0.4, pose: 'point', look: 1},
  {anchor: 'Holding all that in', ...L, pose: 'point', look: 1},
  {anchor: 'The lid is also built', ...R, pose: 'think', look: -1},
  {anchor: "That's why the lid fights you", ...R, pose: 'cheer', look: -1},
  {anchor: 'Quick pause before the whistle', x: 470, y: 560, s: 1.0, pose: 'cheer', look: 1},
  {anchor: 'this channel takes apart', x: 470, y: 560, s: 1.0, pose: 'point', look: 1},
  {anchor: "If you've ever wondered", x: 470, y: 560, s: 1.0, pose: 'think', look: 1},
  {anchor: 'tap subscribe', x: 470, y: 560, s: 1.0, pose: 'point', look: 1},
  {anchor: 'back to the cooker', x: 470, y: 560, s: 1.0, pose: 'cheer', look: 1},
  {anchor: 'Now the part everyone knows', ...R, pose: 'cheer', look: -1},
  {anchor: 'While the pressure is low', ...R, pose: 'think', look: -1},
  {anchor: 'it lifts', ...R, pose: 'shock', look: -1},
  {anchor: 'And because the hole is tiny', ...L, pose: 'point', look: 1},
  {anchor: "So the whistle isn't a timer", ...R, pose: 'point', look: -1},
  {anchor: 'If it whistles more than 4', ...R, pose: 'shock', look: -1},
  {anchor: 'So why do 20 degrees', ...R, pose: 'think', look: -1},
  {anchor: 'hotter means faster', ...R, pose: 'cheer', look: -1},
  {anchor: 'A rough rule of thumb', ...T, pose: 'point', look: -1},
  {anchor: 'In a real kitchen', ...R, pose: 'think', look: -1},
  {anchor: 'Roughly half', ...R, pose: 'cheer', look: -1},
  {anchor: 'what if the vent pipe gets blocked', ...R, pose: 'shock', look: -1},
  {anchor: 'When Denis Papin built', ...L, pose: 'point', look: 1},
  {anchor: 'A modern cooker has more than one backup', ...R, pose: 'point', look: -1},
  {anchor: 'And the body itself is tested', ...R, pose: 'cheer', look: -1},
  {anchor: 'Those tests only help', ...R, pose: 'point', look: -1},
  {anchor: "India's consumer protection authority", ...L, pose: 'think', look: 1},
  {anchor: "So that's the whole machine", ...R, pose: 'idle', look: -1},
  {anchor: 'If you like knowing', x: 400, y: 760, s: 0.75, pose: 'cheer', look: 1},
  {anchor: 'Next time', x: 400, y: 760, s: 0.75, pose: 'point', look: 1},
  {anchor: 'Subscribe', x: 400, y: 760, s: 0.75, pose: 'cheer', look: 1},
];

// Accents besides the whoosh on every scene change: Tik's reactions, the lid, the whistle.
export const FX: Fx[] = [
  {anchor: 'Seal a heavy lid', file: 'sfx/thud.mp3', vol: 0.3},
  {anchor: 'and the water reaches about 120', file: 'sfx/ding.mp3', vol: 0.18},
  {anchor: 'Nothing', file: 'sfx/pop.mp3', vol: 0.2},
  {anchor: "That's the whole idea of a pressure cooker", file: 'sfx/thud.mp3', vol: 0.22},
  {anchor: 'and the steam is pushing on it', file: 'sfx/pop.mp3', vol: 0.2},
  {anchor: "That's why the lid fights you", file: 'sfx/pop.mp3', vol: 0.2, d: 0.6},
  {anchor: 'it lifts', file: 'sfx/pop.mp3', vol: 0.22},
  {anchor: 'tap subscribe', file: 'sfx/pop.mp3', vol: 0.22, d: 0.9},
  {anchor: 'That rattle and shriek', file: 'sfx/ding.mp3', vol: 0.16},
  {anchor: 'hotter means faster', file: 'sfx/ding.mp3', vol: 0.16},
  {anchor: 'Roughly half', file: 'sfx/ding.mp3', vol: 0.16},
  {anchor: 'he fitted it with a safety valve', file: 'sfx/pop.mp3', vol: 0.2},
  {anchor: 'the ISI mark', file: 'sfx/stamp.mp3', vol: 0.22},
  {anchor: 'and pay a penalty', file: 'sfx/stamp.mp3', vol: 0.2},
  {anchor: 'Subscribe', file: 'sfx/ding.mp3', vol: 0.18},
];
