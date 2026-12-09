// T001 "Why a pencil costs less than ₹5": every scene and reveal is keyed to the phrase that says it.
// Anchors sit inside one clause of script.md (no punctuation inside), so they survive any caption split.
// Figures follow script.md / research.md; "our calculation" marks derived numbers.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, Footnote, useEase, useSpringAt} from '../kit';
import {Cutaway} from '../T003/art';
import {Mango, Plane} from '../T004/art';
import {at} from './timing';
import {At, Bag, Big, BigPencil, Chip, Clock, Element, Eraser, Fan, GRAPHITE, Hexes, Pack, Pencil, Poplar, Receipt, Sharpener, Slat, Tag} from './art';
import type {Fx, Scene, TikMove} from '../episode';

const useA = (p: string, d = 0, cfg: {damping?: number; stiffness?: number} = {}) => useSpringAt(at(p) + d, cfg);
const useE = (p: string, dur = 0.6, d = 0) => useEase(at(p) + d, at(p) + d + dur);
const useT = () => useCurrentFrame() / 30;
const Title: React.FC<{children: React.ReactNode; k?: number; x?: number}> = ({children, k = 1, x = 110}) => (
  <Big size={70} style={{position: 'absolute', left: x, top: 90, opacity: k, transform: `translateY(${(1 - k) * 30}px)`}}>{children}</Big>
);
const count = (k: number, n: number) => Math.round(n * Math.min(1, Math.max(0, k))).toLocaleString('en-US');

// ------------------------------------------------------------------ 0. cold open

const Parts: React.FC = () => {
  const k = useA('Four rupees');
  const split = useE('For that', 0.8);
  const parts = [
    {k: useA('you get wood grown in a Kashmir valley'), t: 'Kashmir wood', x: 360, y: 250},
    {k: useA('a rod of baked graphite and clay'), t: 'graphite + clay', x: 960, y: 760},
    {k: useA('glue'), t: 'glue', x: 360, y: 760},
    {k: useA('paint'), t: 'paint', x: 960, y: 250},
  ];
  const fac = useE('and a factory that makes about a hundred', 1.5);
  return (
    <>
      <At x={660} y={500} k={k}><BigPencil w={820} split={split} /></At>
      <At x={1260} y={300} k={k} rot={-8}><Tag text="₹4" /></At>
      {parts.map((p) => <At key={p.t} x={p.x} y={p.y} k={p.k}><Chip>{p.t}</Chip></At>)}
      <div style={{position: 'absolute', left: 1300, top: 520, opacity: fac}}>
        <Big size={120} color={C.cost}>{count(fac, 98)}</Big>
        <Big size={40}>pencils a second</Big>
      </div>
      <Footnote at={at('Four rupees')}>≈₹4 a pencil: pack of 10 at ₹40, online stationer, Dec 2026 (our calculation)</Footnote>
    </>
  );
};

const Ahead: React.FC = () => {
  const k = useA('In this video we build the receipt');
  const lines = [
    {t: 'wood', k: useA('Where the wood comes from')},
    {t: 'core', k: useA('what the lead really is')},
    {t: 'sandwich', k: useA('how a machine makes pencils')},
    {t: 'tax', k: useA('how much of the price used to be tax')},
    {t: 'margin', k: useA('and how little the makers')},
  ];
  return (
    <>
      <Big size={56} color={C.muted} style={{position: 'absolute', left: 160, top: 160, opacity: k}}>WHAT'S AHEAD</Big>
      <div style={{position: 'absolute', left: 160, top: 250, opacity: k}}><Receipt lines={lines.map((l) => ({...l, v: '?'}))} /></div>
      <At x={1200} y={520} k={k} rot={-20}><Pencil w={520} /></At>
    </>
  );
};

// ------------------------------------------------------------------ 2. price

const Price: React.FC = () => {
  const k = useA('Start with the price');
  const pack = useA('A pack of ten');
  const div = useE('By our calculation', 0.8);
  const shops = useA('Shops differ by a rupee');
  return (
    <>
      <Title k={k}>The price tag</Title>
      <At x={520} y={540} k={pack}><Pack w={520} /></At>
      <At x={520} y={850} k={pack}><Chip bg={C.snack}>₹40 for 10</Chip></At>
      <div style={{position: 'absolute', left: 1000, top: 360, opacity: div}}>
        <Big size={70} color={C.muted}>₹40 ÷ 10 =</Big>
        <Big size={220} color={C.cost}>₹4</Big>
        <Big size={36} color={C.muted}>per pencil (our calculation)</Big>
      </div>
      <At x={1220} y={820} k={shops}><Chip>under ₹5 almost anywhere</Chip></At>
      <Footnote at={at('Start with the price')}>Online stationer listing, Dec 2026; prices vary by shop</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 3. the valley

const Valley: React.FC = () => {
  const k = useA('The wood comes from far away');
  const pop = useE('Almost all of it is poplar', 1);
  const slat = useA('those thin wooden boards');
  const pct = useE('is about ninety percent met', 1.2);
  const pin = useA('around a village called Ookhu');
  return (
    <>
      <div style={{position: 'absolute', left: 120, top: 300, display: 'flex', alignItems: 'flex-end', gap: 10, opacity: k}}>
        {[0, 1, 2, 3, 4].map((i) => <Poplar key={i} size={360 - (i % 2) * 60} h={Math.min(1, pop * 1.5 - i * 0.1)} />)}
      </div>
      <At x={560} y={820} k={slat}><Slat w={420} /></At>
      <div style={{position: 'absolute', left: 1020, top: 260, opacity: Math.min(1, pct * 3)}}>
        <Big size={200} color={C.green}>{Math.round(90 * pct)}%</Big>
        <Big size={42}>of India's pencil slats</Big>
        <Big size={42} color={C.muted}>come from Kashmir</Big>
      </div>
      <At x={1280} y={760} k={pin}><Chip bg={C.cost} fg="#fff">📍 Ookhu, Pulwama</Chip></At>
      <Footnote at={at('The wood comes from far away')}>The Week, Feb 2024 · Tribune India, Mar 2022</Footnote>
    </>
  );
};

const Slats: React.FC = () => {
  const k = useA('The slats are just over five millimetres');
  const units = useA('Around fourteen big units');
  const crore = useA('and the business turns over');
  const bags = useE('One unit alone fills 7,000 bags', 1.4);
  const per = useA('with 800 slats in each bag');
  const buy = useA('Their buyers include');
  return (
    <>
      <At x={520} y={260} k={k}><div style={{display: 'flex', alignItems: 'center', gap: 20}}><Slat w={380} /><Chip>5.2 mm</Chip></div></At>
      <div style={{position: 'absolute', left: 130, top: 420, display: 'flex', flexDirection: 'column', gap: 18}}>
        <div style={{opacity: units}}><Chip size={44}>≈14 big units · ≈3,000 people</Chip></div>
        <div style={{opacity: crore}}><Chip size={44} bg={C.snack}>≈₹150 crore a year</Chip></div>
        <div style={{opacity: buy}}><Chip size={44} bg={C.ticket} fg="#fff">buyers: India's biggest pencil brands</Chip></div>
      </div>
      <div style={{position: 'absolute', left: 1050, top: 300, display: 'flex', flexWrap: 'wrap', width: 520, gap: 6, opacity: Math.min(1, bags * 3)}}>
        {Array.from({length: 12}, (_, i) => <div key={i} style={{opacity: bags * 12 > i ? 1 : 0}}><Bag size={120} label={i === 0 && per > 0.5 ? '800' : undefined} /></div>)}
      </div>
      <At x={1310} y={800} k={bags}><Big size={70} color={C.cost} style={{whiteSpace: 'nowrap'}}>{count(bags, 7000)} bags a month</Big></At>
      <Footnote at={at('The slats are just over five millimetres')}>The Week, Feb 2024 (one unit's output)</Footnote>
    </>
  );
};

const Apples: React.FC = () => {
  const k = useA('It started almost by accident');
  const trees = useA('somewhere between 10 and 20 million trees');
  const box = useA('making poplar boxes to ship apples');
  const logs = useA('It moved on to supplying logs');
  const sold = useA("began selling slats to India's biggest pencil maker");
  const south = useE('The slats travel south', 1.4);
  const steps = [{t: 'apple boxes', k: box}, {t: 'logs', k: logs}, {t: 'slats', k: useA('then slats')}, {t: '2012: pencil maker', k: sold}];
  return (
    <>
      <At x={500} y={240} k={trees}><Chip bg={C.green} fg="#fff" size={46}>10–20 million poplars</Chip></At>
      <div style={{position: 'absolute', left: 140, top: 360, display: 'flex', flexDirection: 'column', gap: 26, opacity: k}}>
        {steps.map((s, i) => (
          <div key={s.t} style={{display: 'flex', alignItems: 'center', gap: 20, opacity: Math.min(1, s.k * 1.4), transform: `translateX(${(1 - s.k) * 80}px)`}}>
            <div style={{width: 60, height: 60, borderRadius: 30, background: [C.cost, C.snack, C.green, C.ticket][i], color: '#fff', display: 'flex',
              alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 34}}>{i + 1}</div>
            <Big size={52}>{s.t}</Big>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 1000, top: 380, opacity: Math.min(1, south * 3)}}>
        <Big size={40} color={C.muted}>KASHMIR</Big>
        <div style={{width: 12, height: 300 * south, background: `repeating-linear-gradient(${C.cost} 0 20px, transparent 20px 32px)`, margin: '10px 0 10px 40px'}} />
        <Big size={40} color={C.muted}>pencil factories elsewhere</Big>
      </div>
      <Footnote at={at('It started almost by accident')}>The Week, Feb 2024</Footnote>
    </>
  );
};

const Poplars: React.FC = () => {
  const t = useT();
  const k = useA('Poplar is the secret');
  const fast = useE('The fast-growing kind', 2.5);
  const slow = useE('while the local poplar takes', 2.5);
  const first = useA('cheap wood is the first reason');
  const catchK = useA("But there's a catch");
  const fluff = useE('because their spring fluff', 4);
  return (
    <>
      <Title k={k}>Poplar is the secret</Title>
      <div style={{position: 'absolute', left: 200, top: 280, display: 'flex', gap: 140, alignItems: 'flex-end'}}>
        <div style={{textAlign: 'center', opacity: fast > 0 ? 1 : 0}}><Poplar size={460} h={fast} color={C.green} /><Big size={44}>≈15 years</Big><Big size={30} color={C.muted}>fast-growing (from 1982)</Big></div>
        <div style={{textAlign: 'center', opacity: slow > 0 ? 1 : 0}}><Poplar size={460} h={Math.max(0.05, slow * 0.4)} color="#6a994e" /><Big size={44}>≈40 years</Big><Big size={30} color={C.muted}>local poplar</Big></div>
      </div>
      <At x={1350} y={300} k={first}><Chip bg={C.snack} size={44}>reason 1: cheap wood</Chip></At>
      <At x={1350} y={460} k={catchK} rot={-3}><Chip bg={C.cost} fg="#fff" size={40}>order to cut poplars (pollen)</Chip></At>
      {fluff > 0 && Array.from({length: 14}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: 1050 + ((i * 97) % 600), top: 560 + ((i * 53 + t * 40) % 260), width: 16, height: 16, borderRadius: 8,
          background: '#fff', border: `2px solid ${C.edge}`, opacity: fluff}} />
      ))}
      <Footnote at={at('Poplar is the secret')}>The Week, Feb 2024</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 4. Tik's break

const TikBreak: React.FC = () => {
  const k = useA('Quick sharpen before we go on');
  const made = useA("how they're made"), moved = useA('how they move'), priced = useA('and why they cost what they do');
  const c1 = useA("We've followed a mango"), c2 = useA('and opened up a pressure cooker');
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
      <VCard k={c1} top={300} title="How an Indian mango gets to America" art={<div style={{position: 'relative'}}><Mango size={110} /><div style={{position: 'absolute', left: 40, top: -30}}><Plane w={110} /></div></div>} />
      <VCard k={c2} top={520} title="Why your pressure cooker whistles" art={<Cutaway w={150} lift={10} jet={1} />} />
      <div style={{position: 'absolute', left: 900, top: 760, opacity: sub, transform: `scale(${(0.6 + 0.4 * sub) * (1 - 0.08 * Math.sin(press * Math.PI))})`, transformOrigin: 'left center'}}>
        <div style={{background: press > 0.5 ? C.muted : C.cost, color: '#fff', borderRadius: 16, padding: '18px 30px', fontFamily: 'Inter', fontWeight: 800,
          fontSize: 40, boxShadow: '0 10px 0 rgba(29,43,83,.85)'}}>{press > 0.5 ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'}</div>
      </div>
    </>
  );
};

// ------------------------------------------------------------------ 5. the core

const NoLead: React.FC = () => {
  const k = useA('Now the core');
  const cross = useE("There's no lead in a pencil", 0.6);
  const gr = useA("It's graphite");
  const y1779 = useA('which was proven in 1779');
  const black = useA('so people called it black lead');
  return (
    <>
      <At x={480} y={480} k={k}><Element sym="Pb" name="lead" crossed={cross} /></At>
      <At x={900} y={480} k={gr}><Element sym="C" name="carbon" color="#e8f5e9" /></At>
      <At x={690} y={780} k={gr}><Chip bg={GRAPHITE} fg="#fff" size={46}>graphite = pure carbon</Chip></At>
      <At x={1380} y={380} k={y1779}><Chip bg={C.snack}>proven in 1779</Chip></At>
      <At x={1380} y={520} k={black}><Chip>"black lead"</Chip></At>
      <Footnote at={at('Now the core')}>NPR, Oct 2016: the origin of pencil lead</Footnote>
    </>
  );
};

const Legend: React.FC = () => {
  const t = useT();
  const k = useA('The legend goes that');
  const storm = useE('a storm in England', 1.2);
  const g1565 = useA('a Swiss naturalist had published');
  const two = useA('For two centuries');
  return (
    <>
      <Title k={k}>A storm and a tree</Title>
      <svg width={700} height={560} viewBox="-200 -200 400 320" style={{position: 'absolute', left: 260, top: 260, opacity: k}}>
        <g transform={`rotate(${-50 * storm} 0 60)`}>
          <rect x={-12} y={-80} width={24} height={140} fill="#8d6e63" stroke={C.ink} strokeWidth={4} />
          <circle cx={0} cy={-110} r={70} fill="#6a994e" stroke={C.ink} strokeWidth={5} />
        </g>
        {storm > 0.6 && [[-30, 70], [0, 80], [26, 66]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={14} ry={9} fill={GRAPHITE} opacity={storm} />)}
        {[0, 1, 2].map((i) => <path key={i} d={`M${120 + i * 20} -160 l-20 50 l20 0 l-20 50`} stroke={C.snack} strokeWidth={5} fill="none" opacity={storm > 0 && Math.sin(t * 10 + i) > 0 ? 1 : 0} />)}
        <rect x={-200} y={60} width={400} height={20} fill="#c7e59b" />
      </svg>
      <At x={1300} y={360} k={g1565}><div style={{display: 'flex', alignItems: 'center', gap: 20}}><Chip bg={C.snack}>1565</Chip><Big size={40}>first drawing of a wood pencil</Big></div></At>
      <At x={1300} y={540} k={two}><Chip>~200 years of pure English graphite</Chip></At>
      <Footnote at={at('The legend goes that')}>NPR, Oct 2016 (legend, mid-16th century)</Footnote>
    </>
  );
};

const Conte: React.FC = () => {
  const t = useT();
  const k = useA('The trick that made pencils cheap');
  const name = useA('Nicolas-Jacques Conté');
  const mix = useE('mixed it with wet clay', 1);
  const bake = useE('shaped it and baked it', 1.2);
  const powder = useA('You could make a core out of powder');
  return (
    <>
      <At x={960} y={170} k={k}><Big size={64}>1794: <span style={{color: C.cost}}>graphite + clay, baked</span></Big></At>
      <At x={360} y={480} k={name}><Chip size={40}>Nicolas-Jacques Conté</Chip></At>
      <svg width={420} height={300} viewBox="-120 -80 240 170" style={{position: 'absolute', left: 140, top: 560, opacity: Math.min(1, mix * 2)}}>
        <path d="M-100 -20 Q0 120 100 -20 Z" fill="#fff" stroke={C.ink} strokeWidth={6} />
        <ellipse cx={-20} cy={-10} rx={40 * mix} ry={14} fill={GRAPHITE} />
        <ellipse cx={30} cy={-12} rx={36 * mix} ry={12} fill="#b08968" />
      </svg>
      <div style={{position: 'absolute', left: 760, top: 470, width: 700 * bake, height: 60, borderRadius: 30, background: GRAPHITE,
        boxShadow: `0 0 ${30 + 10 * Math.sin(t * 6)}px rgba(255,159,28,${0.6 * bake})`}} />
      <At x={1140} y={700} k={powder}><Chip bg={C.green} fg="#fff" size={44}>a core from powder</Chip></At>
      <Footnote at={at('The trick that made pencils cheap')}>NPR, Oct 2016</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 6. the sandwich

const Sandwich: React.FC = () => {
  const k = useA("Here's how the pencil gets built");
  const grooves = useE('A machine cuts grooves', 1.5);
  const cores = useE('A rod of core drops', 1.5);
  const top = useE('A second grooved slat', 1);
  const cut = useE('the whole sandwich is cut', 1.6);
  const eight = useA('eight at a time');
  const paint = useA('get several coats of paint');
  return (
    <>
      <Title k={k}>The pencil sandwich</Title>
      <At x={660} y={460} k={k} style={{opacity: 1 - Math.min(1, cut * 1.5)}}><Slat w={900} grooves={grooves} cores={cores} top={top} /></At>
      {cut > 0 && <At x={660} y={460} k={1}><div style={{transform: 'scale(1.8)'}}><Hexes n={8} k={cut} paint={paint > 0.5 ? 1 : 0} /></div></At>}
      <At x={660} y={760} k={eight}><Chip bg={C.cost} fg="#fff" size={52}>1 sandwich → 8 pencils</Chip></At>
      <Footnote at={at("Here's how the pencil gets built")}>Process: HowStuffWorks (generic wood-pencil line)</Footnote>
    </>
  );
};

const Many: React.FC = () => {
  const t = useT();
  const k = useA("That's the second reason");
  const none = useA('Nobody makes one pencil');
  const slow = useA('and the only slow part');
  return (
    <>
      <At x={960} y={220} k={k}><Chip bg={C.snack} size={50}>reason 2: many at once</Chip></At>
      <div style={{position: 'absolute', left: 300, top: 380, display: 'flex', flexDirection: 'column', gap: 30, opacity: none}}>
        {[0, 1, 2].map((r) => <div key={r} style={{transform: `translateX(${((t * 120 + r * 200) % 400) - 200}px)`}}><Hexes n={8} k={1} paint={1} /></div>)}
      </div>
      <At x={1450} y={520} k={slow}><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}><Clock size={200} p={(t * 0.1) % 1} /><Chip>glue + paint drying</Chip></div></At>
    </>
  );
};

// ------------------------------------------------------------------ 7. scale

const Scale: React.FC = () => {
  const t = useT();
  const k = useA('Third reason');
  const n = useE('says its units make 8.5 million', 1.6);
  const c50 = useA('and sells in more than 50 countries');
  const sec = useE('that\'s about 98 pencils every second', 1);
  const paisa = useA('a fraction of a paisa saved');
  return (
    <>
      <At x={960} y={170} k={k}><Chip bg={C.snack} size={50}>reason 3: scale</Chip></At>
      <div style={{position: 'absolute', left: 140, top: 280, opacity: Math.min(1, n * 3)}}>
        <Big size={150}>{count(n, 8500000)}</Big>
        <Big size={46}>pencils a day (India's biggest maker)</Big>
        <div style={{marginTop: 20, opacity: c50}}><Chip>50+ countries · since 1958</Chip></div>
      </div>
      <div style={{position: 'absolute', left: 1200, top: 300, opacity: sec}}>
        <Clock size={220} p={sec * 0.0167} color={C.cost} />
        <Big size={110} color={C.cost}>≈{Math.round(98 * sec)}</Big>
        <Big size={36}>a second (our calculation)</Big>
      </div>
      {sec > 0 && Array.from({length: 16}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: 1560 + (i % 4) * 60, top: ((t * 400 + i * 97) % 700) + 150, transform: 'rotate(80deg)'}}><Pencil w={120} /></div>
      ))}
      <At x={560} y={800} k={paisa}><Chip bg={C.green} fg="#fff" size={40}>tiny savings × millions</Chip></At>
      <Footnote at={at('Third reason')}>Hindustan Pencils (company site) · Wikipedia (founded 1958)</Footnote>
    </>
  );
};

const Giant: React.FC = () => {
  const k = useA("And it isn't the only giant");
  const ppl = useE('has more than 14,500 people', 1.2);
  return (
    <>
      <At x={960} y={260} k={k}><Big size={70}>The other giant: DOMS</Big></At>
      <div style={{position: 'absolute', left: 300, top: 400, opacity: Math.min(1, ppl * 3)}}>
        <Big size={140} color={C.ticket}>{count(ppl, 14500)}+</Big><Big size={40}>people</Big>
      </div>
      <div style={{position: 'absolute', left: 1050, top: 400, opacity: ppl}}>
        <Big size={140} color={C.green}>55+</Big><Big size={40}>export countries</Big>
      </div>
      <Footnote at={at("And it isn't the only giant")}>DOMS Industries annual report 2025-26</Footnote>
    </>
  );
};

// ------------------------------------------------------------------ 8. tax

const Tax: React.FC = () => {
  const k = useA('Fourth reason');
  const p12 = useA('pencils carried 12 percent GST');
  const sh = useA('Sharpeners did too');
  const er = useA('and erasers carried five');
  const zero = useA('all of them went to zero', 0, {damping: 10});
  const items = [
    {el: <Pencil w={260} />, k: p12, r: '12%'}, {el: <Sharpener size={130} />, k: sh, r: '12%'}, {el: <Eraser size={130} />, k: er, r: '5%'},
  ];
  return (
    <>
      <At x={960} y={170} k={k}><Chip bg={C.snack} size={50}>reason 4: no GST</Chip></At>
      {items.map((it, i) => (
        <div key={i} style={{position: 'absolute', left: 200 + i * 480, top: 360, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, opacity: it.k}}>
          <div style={{height: 160, display: 'flex', alignItems: 'center'}}>{it.el}</div>
          <Big size={110} color={zero > 0.5 ? C.green : C.cost}>{zero > 0.5 ? '0%' : it.r}</Big>
        </div>
      ))}
      <At x={960} y={800} k={zero}><Chip bg={C.green} fg="#fff" size={46}>from 22 Sep 2025</Chip></At>
      <Footnote at={at('Fourth reason')}>Free Press Journal, 4 Sep 2025 (GST Council rate changes)</Footnote>
    </>
  );
};

const TaxSlice: React.FC = () => {
  const k = useA('If a 4 rupee pencil');
  const slice = useE('about 43 paise of it', 1);
  const gone = useE('Today that slice is gone', 1);
  const fam = useA("For a family buying a year's worth");
  return (
    <>
      <div style={{position: 'absolute', left: 200, top: 260, width: 900, opacity: k}}>
        <Big size={40} color={C.muted}>A ₹4 PENCIL WITH 12% GST INSIDE</Big>
        <div style={{display: 'flex', height: 120, marginTop: 20, border: `6px solid ${C.ink}`, borderRadius: 16, overflow: 'hidden'}}>
          <div style={{flex: 357, background: C.ticket}} />
          <div style={{flex: 43 * (1 - gone), background: C.cost, opacity: slice}} />
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 16}}>
          <Big size={46}>₹3.57 pencil</Big>
          <Big size={46} color={C.cost} style={{opacity: slice * (1 - gone)}}>≈43 paise tax</Big>
        </div>
        <Big size={32} color={C.muted}>our calculation</Big>
      </div>
      <At x={1450} y={420} k={gone}><Chip bg={C.green} fg="#fff" size={50}>slice gone</Chip></At>
      <At x={1350} y={640} k={fam}><div style={{display: 'flex', gap: 10, alignItems: 'center', transform: 'scale(1.6)'}}><Pencil w={160} /><Sharpener size={90} /><Eraser size={90} /></div></At>
    </>
  );
};

// ------------------------------------------------------------------ 9. margin

const Books: React.FC = () => {
  const k = useA('So who earns what');
  const guess = useA("so we won't guess");
  const listed = useA('is listed on the stock market');
  const sales = useE('it sold about 2,326 crore rupees', 1.4);
  const ten = useA('and kept about 10 rupees as profit');
  const third = useE('School stationery like pencils', 1);
  return (
    <>
      <At x={560} y={200} k={k}><Big size={64}>Who earns what?</Big></At>
      <At x={560} y={320} k={guess}><Chip>no per-pencil cost sheet: no guessing</Chip></At>
      <div style={{position: 'absolute', left: 160, top: 420, opacity: listed}}>
        <Big size={36} color={C.muted}>DOMS · FY2025-26 SALES</Big>
        <Big size={120} color={C.ticket}>₹{count(sales, 2326)} cr</Big>
      </div>
      <div style={{position: 'absolute', left: 160, top: 720, width: 760, opacity: ten}}>
        <div style={{display: 'flex', height: 80, border: `5px solid ${C.ink}`, borderRadius: 14, overflow: 'hidden'}}>
          <div style={{flex: 90, background: '#d6dbe4'}} /><div style={{flex: 10, background: C.green}} />
        </div>
        <Big size={36}>₹10 profit of every ₹100 sold</Big>
      </div>
      <At x={1360} y={500} k={third}>
        <svg width={400} height={400} viewBox="-120 -120 240 240">
          <circle r={110} fill="#e6e9ef" stroke={C.ink} strokeWidth={5} />
          <path d={`M0 0 L0 -110 A110 110 0 0 1 ${Math.sin(2 * Math.PI * 0.315 * third) * 110} ${-Math.cos(2 * Math.PI * 0.315 * third) * 110} Z`} fill={C.snack} stroke={C.ink} strokeWidth={5} />
        </svg>
      </At>
      <At x={1250} y={730} k={third}><Chip size={34}>school stationery ≈ ⅓ (our calculation)</Chip></At>
      <Footnote at={at('So who earns what')}>DOMS Industries annual report 2025-26 · company-wide, not per pencil</Footnote>
    </>
  );
};

const Margin: React.FC = () => {
  const k = useA('The rest of every 100 rupees');
  const ebitda = useE('its margin was about 17 percent', 1);
  const after = useA('After everything');
  const vol = useA('which is why the whole game is volume');
  const costs = ['wood', 'graphite', 'plastic + paper', 'wages', 'factories', 'trucks + shops'];
  return (
    <>
      <div style={{position: 'absolute', left: 140, top: 200, display: 'flex', flexWrap: 'wrap', width: 760, gap: 16, opacity: k}}>
        {costs.map((c) => <Chip key={c} size={40}>{c}</Chip>)}
      </div>
      <div style={{position: 'absolute', left: 1050, top: 240, display: 'flex', alignItems: 'flex-end', gap: 60}}>
        <div style={{textAlign: 'center', opacity: ebitda}}><Big size={60}>17%</Big><div style={{width: 150, height: 340 * ebitda, background: C.ticket, border: `5px solid ${C.ink}`, borderRadius: 12}} /><Big size={28}>before interest, depreciation, tax</Big></div>
        <div style={{textAlign: 'center', opacity: after}}><Big size={60} color={C.green}>10%</Big><div style={{width: 150, height: 200 * after, background: C.green, border: `5px solid ${C.ink}`, borderRadius: 12}} /><Big size={28}>after everything</Big></div>
      </div>
      <At x={520} y={720} k={vol}><Big size={80} color={C.cost}>the game is volume</Big></At>
    </>
  );
};

// ------------------------------------------------------------------ 10. receipt

const Final: React.FC = () => {
  const t = useT();
  const k = useA("So here's the receipt");
  const lines = [
    {t: 'cheap poplar', k: useA('Cheap poplar from one valley')},
    {t: 'core from powder', k: useA('A core made from powder')},
    {t: '8 at a time', k: useA('A machine that makes pencils')},
    {t: 'millions a day', k: useA('Millions a day')},
    {t: 'no GST', v: '₹0', k: useA('No GST')},
    {t: 'thin margin', k: useA('And a maker that keeps')},
  ];
  const stamp = useA('And a maker that keeps', 1.2, {damping: 10});
  const next = useA('Next time');
  return (
    <>
      <div style={{position: 'absolute', left: 140, top: 110, opacity: k, transform: 'scale(1.25)', transformOrigin: 'top left'}}><Receipt lines={lines} stamp={stamp} /></div>
      <At x={1280} y={560} k={next}><div style={{display: 'flex', alignItems: 'center', gap: 24}}><Big size={40} color={C.muted}>NEXT</Big><Fan size={280} spin={t * 200} /></div></At>
    </>
  );
};

export const SCENES: Scene[] = [
  {anchor: 'Four rupees', el: Parts},
  {anchor: 'In this video we build the receipt', el: Ahead},
  {anchor: 'Start with the price', el: Price},
  {anchor: 'The wood comes from far away', el: Valley},
  {anchor: 'The slats are just over five millimetres', el: Slats},
  {anchor: 'It started almost by accident', el: Apples},
  {anchor: 'Poplar is the secret', el: Poplars},
  {anchor: 'Quick sharpen before we go on', el: TikBreak},
  {anchor: 'Now the core', el: NoLead},
  {anchor: 'The legend goes that', el: Legend},
  {anchor: 'The trick that made pencils cheap', el: Conte},
  {anchor: "Here's how the pencil gets built", el: Sandwich},
  {anchor: "That's the second reason", el: Many},
  {anchor: 'Third reason', el: Scale},
  {anchor: "And it isn't the only giant", el: Giant},
  {anchor: 'Fourth reason', el: Tax},
  {anchor: 'If a 4 rupee pencil', el: TaxSlice},
  {anchor: 'So who earns what', el: Books},
  {anchor: 'The rest of every 100 rupees', el: Margin},
  {anchor: "So here's the receipt", el: Final},
];

const R = {x: 1690, y: 800, s: 0.55};
const L = {x: 210, y: 820, s: 0.5};
const BRK = {x: 470, y: 560, s: 1.0};
export const TIK: TikMove[] = [
  {anchor: 'Four rupees', ...R, pose: 'shock', look: -1},
  {anchor: 'So how can a pencil possibly', ...R, pose: 'think', look: -1},
  {anchor: 'In this video we build the receipt', ...R, pose: 'cheer', look: -1},
  {anchor: 'Start with the price', ...R, pose: 'point', look: -1},
  {anchor: 'The wood comes from far away', ...R, pose: 'idle', look: -1},
  {anchor: 'is about ninety percent met', ...R, pose: 'shock', look: -1},
  {anchor: 'The slats are just over five millimetres', ...R, pose: 'point', look: -1},
  {anchor: 'It started almost by accident', ...R, pose: 'think', look: -1},
  {anchor: 'Poplar is the secret', ...R, pose: 'cheer', look: -1},
  {anchor: "But there's a catch", ...R, pose: 'shock', look: -1},
  {anchor: 'Quick sharpen before we go on', ...BRK, pose: 'cheer', look: 1},
  {anchor: "I'm Tik", ...BRK, pose: 'point', look: 1},
  {anchor: "We've followed a mango", ...BRK, pose: 'think', look: 1},
  {anchor: 'tap subscribe', ...BRK, pose: 'point', look: 1},
  {anchor: 'back to the pencil', ...BRK, pose: 'cheer', look: 1},
  {anchor: 'Now the core', ...R, pose: 'point', look: -1},
  {anchor: "There's no lead in a pencil", ...R, pose: 'shock', look: -1},
  {anchor: 'The legend goes that', ...R, pose: 'think', look: -1},
  {anchor: 'The trick that made pencils cheap', ...R, pose: 'cheer', look: -1},
  {anchor: "Here's how the pencil gets built", ...R, pose: 'point', look: -1},
  {anchor: 'eight at a time', ...R, pose: 'cheer', look: -1},
  {anchor: "That's the second reason", ...R, pose: 'idle', look: -1},
  {anchor: 'Third reason', ...L, pose: 'point', look: 1},
  {anchor: "And it isn't the only giant", ...R, pose: 'think', look: -1},
  {anchor: 'Fourth reason', ...R, pose: 'point', look: -1},
  {anchor: 'all of them went to zero', ...R, pose: 'cheer', look: -1},
  {anchor: 'If a 4 rupee pencil', ...R, pose: 'think', look: -1},
  {anchor: 'So who earns what', ...R, pose: 'think', look: -1},
  {anchor: 'The rest of every 100 rupees', ...R, pose: 'idle', look: -1},
  {anchor: 'which is why the whole game is volume', ...R, pose: 'point', look: -1},
  {anchor: "So here's the receipt", ...R, pose: 'cheer', look: -1},
  {anchor: 'Next time', ...R, pose: 'point', look: -1},
];

export const FX: Fx[] = [
  {anchor: 'Four rupees', file: 'sfx/ding.mp3', vol: 0.16, d: 0.3},
  {anchor: 'is about ninety percent met', file: 'sfx/pop.mp3', vol: 0.2},
  {anchor: "There's no lead in a pencil", file: 'sfx/pop.mp3', vol: 0.2, d: 0.4},
  {anchor: 'tap subscribe', file: 'sfx/pop.mp3', vol: 0.22, d: 0.9},
  {anchor: 'the whole sandwich is cut', file: 'sfx/whoosh.mp3', vol: 0.18, d: 0.2},
  {anchor: 'all of them went to zero', file: 'sfx/ding.mp3', vol: 0.18},
  {anchor: 'and kept about 10 rupees as profit', file: 'sfx/pop.mp3', vol: 0.18},
  {anchor: 'And a maker that keeps', file: 'sfx/stamp.mp3', vol: 0.22, d: 1.2},
];
