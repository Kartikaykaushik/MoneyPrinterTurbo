// T002 sections 1b–7 (0:39 → end). Every reveal is keyed to the phrase that says it (see timing.ts).
// Figures and footnotes follow script.md / research.md; "our calculation" marks derived numbers.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, CountUp, Footnote, Kernel, Ticket, Tub, useEase, useSpringAt} from './kit';
import {at} from './timing';
import {BabyBottle, Bottle, Building, Bulb, Clapper, Coin, Cooker, Court, Person, Phone, Projector, Reel, Seat} from './icons';
import type {Pose} from './Tik';

const useA = (p: string, d = 0, cfg: {damping?: number; stiffness?: number} = {}) => useSpringAt(at(p) + d, cfg);
const useE = (p: string, dur = 0.6, d = 0) => useEase(at(p) + d, at(p) + d + dur);

export const Big: React.FC<{children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties}> = ({children, color = C.fg, size = 120, style}) => (
  <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: size, color, letterSpacing: -2, lineHeight: 1.05, ...style}}>{children}</div>
);

const Title: React.FC<{children: React.ReactNode; k?: number}> = ({children, k = 1}) => (
  <Big size={72} style={{position: 'absolute', left: 120, top: 90, opacity: k, transform: `translateY(${(1 - k) * 30}px)`}}>{children}</Big>
);

/** White card with a coloured top band; pops in with k (0→1). */
const Card: React.FC<{x: number; y: number; w: number; h: number; k: number; color: string; big: React.ReactNode; sub: React.ReactNode; bigSize?: number}> = ({
  x, y, w, h, k, color, big, sub, bigSize = 110,
}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: C.panel, borderRadius: 30, boxShadow: '0 24px 60px rgba(29,43,83,.14)',
    transform: `scale(${0.6 + 0.4 * k})`, opacity: k, overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 16, background: color}} />
    <Big size={bigSize} color={color}>{big}</Big>
    <Big size={40} color={C.ink} style={{fontWeight: 700, textAlign: 'center', padding: '0 30px'}}>{sub}</Big>
  </div>
);

/** Horizontal bar split into parts; `k` grows it from the left. */
const SplitBar: React.FC<{x: number; y: number; w: number; h: number; k: number; parts: {v: number; c: string; label: string; sub: string; dark?: boolean}[]}> = ({x, y, w, h, k, parts}) => {
  let acc = 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 24, background: 'rgba(29,43,83,.08)', overflow: 'hidden'}}>
      {parts.map((p, i) => {
        const left = acc; acc += p.v;
        const ww = (w * p.v) / 100;
        return (
          <div key={i} style={{position: 'absolute', left: (w * left) / 100 * k, top: 0, width: ww * k, height: h, background: p.c,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
            <Big size={80} color={p.dark ? C.ink : '#fff'} style={{opacity: Math.max(0, k * 2 - 1)}}>{p.label}</Big>
            <Big size={32} color={p.dark ? C.ink : '#fff'} style={{fontWeight: 700, opacity: Math.max(0, k * 2 - 1), whiteSpace: 'nowrap'}}>{p.sub}</Big>
          </div>
        );
      })}
    </div>
  );
};

/** Vertical bar growing from a baseline. */
const VBar: React.FC<{x: number; base: number; w: number; h: number; k: number; c: string; top?: React.ReactNode; label?: React.ReactNode}> = ({x, base, w, h, k, c, top, label}) => (
  <>
    <div style={{position: 'absolute', left: x, top: base - h * k, width: w, height: h * k, background: c, borderRadius: '18px 18px 6px 6px'}} />
    {top && <Big size={60} color={c} style={{position: 'absolute', left: x - 60, width: w + 120, textAlign: 'center', top: base - h * k - 80, opacity: k}}>{top}</Big>}
    {label && <Big size={38} color={C.ink} style={{position: 'absolute', left: x - 80, width: w + 160, textAlign: 'center', top: base + 20, fontWeight: 700}}>{label}</Big>}
  </>
);

const Pop: React.FC<{x: number; y: number; k: number; children: React.ReactNode}> = ({x, y, k, children}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, opacity: Math.min(1, k * 1.5)}}>{children}</div>
);

// ---------------- scenes ----------------

const PriceLadder: React.FC = () => {
  const top = useA('To be fair'), mid = useA("The company's managing director"), low = useA('In 2023');
  const refills = useA('with unlimited refills');
  const steps = [
    {k: low, y: 700, w: 860, c: C.green, big: '₹70–250', sub: 'smaller multiplexes & single screens (2023)'},
    {k: mid, y: 470, w: 960, c: C.ticket, big: 'from ₹159', sub: "the chain's popcorn starts here"},
    {k: top, y: 240, w: 1080, c: C.snack, big: '₹400', sub: 'premium tub, high-end cinemas'},
  ];
  return (
    <>
      {steps.map((s, i) => (
        <div key={i} style={{position: 'absolute', left: 200, top: s.y, width: s.w * s.k, height: 190, background: s.c, borderRadius: 26, overflow: 'hidden',
          display: 'flex', alignItems: 'center', gap: 30, paddingLeft: 40, boxShadow: '0 16px 40px rgba(29,43,83,.12)'}}>
          <Big size={96} color={i === 2 ? C.ink : '#fff'} style={{whiteSpace: 'nowrap'}}>{s.big}</Big>
          <Big size={32} color={i === 2 ? C.ink : '#fff'} style={{fontWeight: 700, maxWidth: 380}}>{s.sub}</Big>
        </div>
      ))}
      <div style={{position: 'absolute', left: 1310, top: 250, transform: `scale(${refills}) rotate(${(1 - refills) * 90}deg)`}}>
        <svg width={170} height={170} viewBox="-50 -50 100 100"><path d="M-30 -10 A32 32 0 1 1 -20 24" stroke={C.cost} strokeWidth={10} fill="none" strokeLinecap="round" /><polygon points="-42,-14 -18,-14 -30,6" fill={C.cost} /></svg>
        <Big size={36} color={C.cost} style={{textAlign: 'center'}}>refills</Big>
      </div>
      <Footnote at={at('To be fair')}>PVR INOX MD (Business Today, Dec 2025) · Bengaluru prices: The News Minute, Jul 2023</Footnote>
    </>
  );
};

const FollowMoney: React.FC = () => {
  const frame = useCurrentFrame();
  const q = useA('But even 159');
  const split = useE('you have to follow the money', 0.7);
  const t1 = useA('the ticket counter'), t2 = useA('and the snack counter');
  return (
    <>
      <div style={{position: 'absolute', left: 960 - 960 * split, top: 0, width: 960 * split, height: 1080, background: 'rgba(47,128,237,.14)'}} />
      <div style={{position: 'absolute', left: 960, top: 0, width: 960 * split, height: 1080, background: 'rgba(255,159,28,.16)'}} />
      <div style={{position: 'absolute', left: 760 - 560 * split, top: 300, transform: `scale(${1 - 0.25 * split})`}}><Tub size={360} wobble={frame / 8} /></div>
      <Big size={130} color={C.cost} style={{position: 'absolute', left: 1180, top: 330, opacity: q * (1 - split), transform: `rotate(-8deg) scale(${q})`}}>₹159?</Big>
      <Pop x={480} y={330} k={t1}><Ticket w={420} /></Pop>
      <Big size={90} color={C.ticket} style={{position: 'absolute', left: 230, top: 520, opacity: t1}}>TICKETS</Big>
      <Big size={90} color="#d97a00" style={{position: 'absolute', left: 1250, top: 760, opacity: t2}}>SNACKS</Big>
      {split > 0.9 && Array.from({length: 6}).map((_, i) => {
        const u = ((frame / 30) * 0.6 + i / 6) % 1;
        const side = i % 2 ? 1 : -1;
        return <div key={i} style={{position: 'absolute', left: 920 + side * 420 * u, top: 120 + 200 * u * u}}><Coin size={70} /></div>;
      })}
    </>
  );
};

const GstTickets: React.FC = () => {
  const tk = useA('Start with a ticket'), gov = useA('the government takes its share');
  const c18 = useA('Tickets above 100'), c5 = useA('Tickets of 100 rupees or less');
  return (
    <>
      <Pop x={480} y={330} k={tk}><Ticket w={520} /></Pop>
      {/* a slice cut off the ticket */}
      <div style={{position: 'absolute', left: 640, top: 210, width: 130, height: 260, background: C.cost, borderRadius: '0 22px 22px 0', opacity: gov,
        transform: `translateX(${gov * 120}px) rotate(${gov * 12}deg)`}}>
        <Big size={40} color="#fff" style={{textAlign: 'center', marginTop: 100}}>GST</Big>
      </div>
      <Card x={150} y={580} w={620} h={330} k={c18} color={C.cost} big="18%" sub="tickets above ₹100" />
      <Card x={830} y={580} w={620} h={330} k={c5} color={C.green} big="5%" sub="tickets of ₹100 or less" />
      <Big size={62} style={{position: 'absolute', left: 1060, top: 250, width: 560, opacity: gov}}>First, the government's share</Big>
      <Footnote at={at('Tickets of 100 rupees or less')}>GST on cinema tickets since 22 Sep 2025</Footnote>
    </>
  );
};

const FlowToDistributor: React.FC = () => {
  const a = useA("What's left is ticket revenue"), share = useA('A big share goes'), prod = useA('who pays the producers');
  const frame = useCurrentFrame();
  return (
    <>
      <Title k={a}>Who gets the ticket money?</Title>
      <Pop x={330} y={520} k={a}><Ticket w={360} /></Pop>
      <Big size={44} color={C.ink} style={{position: 'absolute', left: 150, top: 660, width: 360, textAlign: 'center', opacity: a}}>Ticket revenue</Big>
      <Pop x={850} y={520} k={share}><Reel size={240} /></Pop>
      <Big size={44} color={C.ink} style={{position: 'absolute', left: 670, top: 670, width: 360, textAlign: 'center', opacity: share}}>Distributor</Big>
      <Pop x={1340} y={520} k={prod}><Clapper size={240} /></Pop>
      <Big size={44} color={C.ink} style={{position: 'absolute', left: 1160, top: 670, width: 360, textAlign: 'center', opacity: prod}}>Producers</Big>
      {[{k: share, x0: 520, x1: 720}, {k: prod, x0: 990, x1: 1210}].map((s, i) => s.k > 0.6 && Array.from({length: 3}).map((_, j) => {
        const u = ((frame / 30) * 0.8 + j / 3) % 1;
        return <div key={`${i}${j}`} style={{position: 'absolute', left: s.x0 + (s.x1 - s.x0) * u, top: 480}}><Coin size={56} /></div>;
      }))}
    </>
  );
};

const WeeklyShare: React.FC = () => {
  const w1 = useA('the typical deal'), w2 = useA('45 percent in the second'), w3 = useA('and 37.5 percent in the third');
  const keeps = useA('the more the cinema keeps'), crowd = useA('But most tickets are sold');
  const vals = [52.5, 45, 37.5];
  const ks = [w1, w2, w3];
  return (
    <>
      <Title>The distributor's share, week by week</Title>
      {vals.map((v, i) => (
        <VBar key={i} x={260 + i * 380} base={860} w={220} h={v * 9} k={ks[i]} c={C.ticket} top={`${v}%`} label={`Week ${i + 1}`} />
      ))}
      {vals.map((v, i) => (
        <div key={`c${i}`} style={{position: 'absolute', left: 260 + i * 380, top: 860 - v * 9 * ks[i] - (100 - v) * 2.2 * keeps, width: 220, height: (100 - v) * 2.2 * keeps,
          background: C.snack, borderRadius: 14, opacity: keeps}} />
      ))}
      <Big size={40} color="#d97a00" style={{position: 'absolute', left: 1400, top: 300, width: 400, opacity: keeps}}>cinema keeps more as weeks pass</Big>
      {[6, 3, 1].map((n, i) => Array.from({length: n}).map((_, j) => (
        <div key={`${i}-${j}`} style={{position: 'absolute', left: 250 + i * 380 + (j % 3) * 80, top: 920 - Math.floor(j / 3) * 0 + 0, opacity: crowd,
          transform: `translateY(${(1 - crowd) * 40}px)`}}><Person size={70} color={C.green} /></div>
      )))}
      <Footnote at={at('For big Hindi releases')}>Typical for big Hindi releases (trade reports, Oct 2026)</Footnote>
    </>
  );
};

const FilmHire: React.FC = () => {
  const a = useA("PVR INOX's film hire cost"), split = useE('of every 100 rupees of ticket revenue', 1.1);
  return (
    <>
      <Title>What film hire really costs</Title>
      <Big size={200} color={C.ticket} style={{position: 'absolute', left: 120, top: 230, opacity: a}}>
        <CountUp to={43.9} a={at("PVR INOX's film hire cost") + 1.5} b={at("PVR INOX's film hire cost") + 3} decimals={1} suffix="%" />
      </Big>
      <Big size={44} color={C.ink} style={{position: 'absolute', left: 130, top: 460, opacity: a, fontWeight: 700}}>of ticket revenue paid as film hire, Apr–Jun 2026</Big>
      <SplitBar x={120} y={580} w={1350} h={250} k={split} parts={[
        {v: 44, c: C.ink, label: '~₹44', sub: 'to the film makers'},
        {v: 56, c: C.ticket, label: '~₹56', sub: 'stays with the cinema'},
      ]} />
      <Footnote at={at('Across all its films')}>PVR INOX Q1 FY27 investor presentation · split of every ₹100 of ticket revenue</Footnote>
    </>
  );
};

const America70: React.FC = () => {
  const k = useE('Distributors there take', 1.2);
  return (
    <>
      <Title>In America it's steeper</Title>
      <SplitBar x={120} y={380} w={1350} h={300} k={k} parts={[
        {v: 70, c: C.ink, label: '~70%', sub: 'to distributors'},
        {v: 30, c: C.ticket, label: '~30%', sub: 'cinema'},
      ]} />
      <Footnote at={at('In America')}>US average share of ticket revenue (The Hustle, from company reports)</Footnote>
    </>
  );
};

const Overheads: React.FC = () => {
  const items: {p: string; l: string; el: React.ReactNode}[] = [
    {p: 'the rent', l: 'Rent', el: <Building size={210} />},
    {p: 'the electricity', l: 'Electricity', el: <Bulb size={210} />},
    {p: 'the staff', l: 'Staff', el: <Person size={210} />},
    {p: 'the projectors', l: 'Projectors', el: <Projector size={210} />},
    {p: 'the reclining seats', l: 'Recliners', el: <Seat size={190} />},
  ];
  const t = useA('And out of whatever is left');
  return (
    <>
      <Title k={t}>…and the cinema still pays for</Title>
      {items.map((it, i) => <Item key={i} i={i} {...it} />)}
    </>
  );
};
const Item: React.FC<{i: number; p: string; l: string; el: React.ReactNode}> = ({i, p, l, el}) => {
  const k = useA(p, 0, {damping: 9});
  return (
    <>
      <Pop x={230 + i * 300} y={500} k={k}>{el}</Pop>
      <Big size={44} color={C.ink} style={{position: 'absolute', left: 230 + i * 300 - 140, width: 280, textAlign: 'center', top: 650, opacity: k}}>{l}</Big>
    </>
  );
};

const GstFood: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useA('Now the snack counter'), g = useA('Food sold inside'), was = useA('It was 18 percent'), strike = useE('It was 18 percent', 0.5, 0.6);
  return (
    <>
      <Pop x={420} y={560} k={a}><Tub size={380} wobble={frame / 8} /></Pop>
      <Card x={800} y={250} w={760} h={330} k={g} color={C.green} big="5% GST" sub="on cinema food, same as a restaurant" />
      <div style={{position: 'absolute', left: 900, top: 650, opacity: was}}>
        <Big size={110} color={C.muted}>was 18%</Big>
        <div style={{position: 'absolute', left: -10, top: 60, width: 520 * strike, height: 14, background: C.cost, borderRadius: 7, transform: 'rotate(-4deg)'}} />
      </div>
      <Footnote at={at('It was 18 percent')}>Cut by the GST Council, July 2023</Footnote>
    </>
  );
};

const NoCut: React.FC = () => {
  const frame = useCurrentFrame();
  const x = useA('no distributor takes a cut'), keeps = useA('The cinema keeps all of it'), prod = useA("The film's producers get nothing");
  return (
    <>
      <Title>After tax: no one takes a cut</Title>
      <Pop x={330} y={560} k={1}><Tub size={300} wobble={frame / 8} /></Pop>
      <Pop x={860} y={470} k={x}><Reel size={200} /></Pop>
      <Pop x={860} y={470} k={x}>
        <svg width={260} height={260} viewBox="-50 -50 100 100"><path d="M-38 -38 L38 38 M38 -38 L-38 38" stroke={C.cost} strokeWidth={12} strokeLinecap="round" /></svg>
      </Pop>
      <Big size={38} color={C.ink} style={{position: 'absolute', left: 660, top: 610, width: 400, textAlign: 'center', opacity: prod, fontWeight: 700}}>distributors & producers: ₹0</Big>
      <div style={{position: 'absolute', left: 520, top: 790, width: 820 * keeps, height: 18, borderRadius: 9, background: C.snack}} />
      <Pop x={1400} y={560} k={keeps}><Building size={260} /></Pop>
      <Big size={50} color="#d97a00" style={{position: 'absolute', left: 1210, top: 720, width: 400, textAlign: 'center', opacity: keeps}}>Cinema keeps it all</Big>
    </>
  );
};

const Ingredients: React.FC = () => {
  const items: {p: string; l: string; el: React.ReactNode}[] = [
    {p: 'corn kernels', l: 'Kernels', el: <div style={{display: 'flex', flexWrap: 'wrap', width: 200, gap: 6}}>{Array.from({length: 12}).map((_, i) => <div key={i} style={{width: 40, height: 50, borderRadius: '50% 50% 45% 45%', background: C.snack}} />)}</div>},
    {p: 'oil', l: 'Oil', el: <svg width={150} height={230} viewBox="0 0 150 230"><rect x={50} y={0} width={50} height={40} rx={8} fill={C.ink} /><rect x={20} y={36} width={110} height={190} rx={30} fill="#f6c443" stroke={C.ink} strokeWidth={5} /></svg>},
    {p: 'salt', l: 'Salt', el: <svg width={150} height={230} viewBox="0 0 150 230"><rect x={30} y={0} width={90} height={60} rx={20} fill={C.muted} /><rect x={20} y={50} width={110} height={175} rx={26} fill={C.paper} stroke={C.ink} strokeWidth={5} />{[0, 1, 2].map((i) => <circle key={i} cx={52 + i * 23} cy={22} r={5} fill={C.ink} />)}</svg>},
    {p: 'a paper tub', l: 'Paper tub', el: <Tub size={200} />},
  ];
  const t = useA('And popcorn is cheap');
  return (
    <>
      <Title k={t}>Popcorn is cheap to make</Title>
      {items.map((it, i) => <Item key={i} i={i} {...it} />)}
    </>
  );
};

const Cogs: React.FC = () => {
  const a = useA('PVR INOX reported a cost'), b = useA('Analysts on its earnings call', 1.5);
  return (
    <>
      <Title>What the snacks cost to supply</Title>
      <Card x={130} y={280} w={640} h={420} k={a} color={C.cost} big="21.2%" bigSize={150} sub="cost of goods, Apr–Jun 2026" />
      <Card x={850} y={280} w={640} h={420} k={b} color={C.green} big="~77–78%" bigSize={130} sub="food & drink gross margin (analysts)" />
      <Footnote at={at('In its April-to-June')}>PVR INOX results presentation (Apr–Jun 2026) · margin: analysts on the earnings call</Footnote>
    </>
  );
};

const CoinGrid: React.FC = () => {
  const frame = useCurrentFrame();
  const k = useE('So roughly 21 rupees', 1.5), left = useA('The other 79');
  return (
    <>
      <Title>Every ₹100 of snack sales</Title>
      {Array.from({length: 100}).map((_, i) => {
        const shown = i / 100 < k;
        const grey = i < 21;
        const x = 160 + (i % 20) * 62, y = 260 + Math.floor(i / 20) * 72;
        const bounce = !grey && left > 0.5 ? Math.sin(frame / 5 + i) * 4 : 0;
        return shown ? <div key={i} style={{position: 'absolute', left: x, top: y + bounce, opacity: grey ? 0.35 : 1, filter: grey ? 'grayscale(1)' : 'none'}}><Coin size={56} /></div> : null;
      })}
      <Big size={48} color={C.muted} style={{position: 'absolute', left: 160, top: 640, opacity: k}}>~₹21 ingredients & packaging</Big>
      <Big size={96} color="#d97a00" style={{position: 'absolute', left: 160, top: 720, opacity: left}}>~₹79 left to run the cinema</Big>
    </>
  );
};

const Donut85: React.FC = () => {
  const d = useE('Popcorn and Pepsi alone', 1.3), p = useA('close to 85');
  const r = 170, circ = 2 * Math.PI * r;
  return (
    <>
      <svg width={460} height={460} viewBox="-230 -230 460 460" style={{position: 'absolute', left: 120, top: 220}}>
        <circle r={r} fill="none" stroke="rgba(29,43,83,.1)" strokeWidth={70} />
        <circle r={r} fill="none" stroke={C.snack} strokeWidth={70} strokeDasharray={`${circ * 0.6 * d} ${circ}`} transform="rotate(-90)" strokeLinecap="round" />
        <text y={30} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={100} fill={C.ink}>{Math.round(60 * d)}%</text>
      </svg>
      <Big size={40} color={C.ink} style={{position: 'absolute', left: 120, top: 700, width: 460, textAlign: 'center', fontWeight: 700}}>of food sales: popcorn & Pepsi</Big>
      {Array.from({length: 20}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: 700 + (i % 10) * 90, top: 300 + Math.floor(i / 10) * 150, opacity: p}}>
          <Person size={110} color={i < 17 && p > 0.5 ? C.snack : 'rgba(29,43,83,.25)'} />
        </div>
      ))}
      <Big size={130} color="#d97a00" style={{position: 'absolute', left: 700, top: 610, opacity: p}}>~85%</Big>
      <Big size={40} color={C.ink} style={{position: 'absolute', left: 704, top: 760, width: 800, opacity: p, fontWeight: 700}}>of visitors buy something to eat or drink</Big>
      <Footnote at={at('Popcorn and Pepsi alone')}>PVR INOX management, Q2 FY27 earnings call (Oct 2026)</Footnote>
    </>
  );
};

const Spend: React.FC = () => {
  const a = useA('the average guest spent'), up = useA('14 percent more'), g = useA('That quarter brought in'), calc = useA("that's roughly 700");
  return (
    <>
      <Title>Snack spending is growing</Title>
      <Big size={190} color="#d97a00" style={{position: 'absolute', left: 120, top: 230, opacity: a}}>
        <CountUp to={153} a={at('the average guest spent') + 1.5} b={at('the average guest spent') + 2.8} prefix="₹" />
      </Big>
      <Big size={40} color={C.ink} style={{position: 'absolute', left: 130, top: 440, opacity: a, fontWeight: 700}}>per guest on food & drink, Jul–Sep 2026</Big>
      <div style={{position: 'absolute', left: 620, top: 250, opacity: up, transform: `translateY(${(1 - up) * 60}px)`}}>
        <svg width={140} height={160} viewBox="0 0 140 160"><polygon points="70,0 140,80 95,80 95,160 45,160 45,80 0,80" fill={C.green} /></svg>
        <Big size={70} color={C.green} style={{position: 'absolute', left: 160, top: 40, whiteSpace: 'nowrap'}}>+14%</Big>
      </div>
      <div style={{position: 'absolute', left: 120, top: 600, display: 'flex', alignItems: 'center', gap: 40, opacity: g}}>
        <div><Big size={100} color={C.ticket}>46.3 mn</Big><Big size={36} color={C.ink} style={{fontWeight: 700}}>guests</Big></div>
        <Big size={100} color={C.muted}>×</Big>
        <div><Big size={100} color="#d97a00">₹153</Big><Big size={36} color={C.ink} style={{fontWeight: 700}}>each</Big></div>
        <Big size={100} color={C.muted} style={{opacity: calc}}>≈</Big>
        <div style={{opacity: calc, transform: `scale(${0.7 + 0.3 * calc})`}}><Big size={120} color={C.cost}>₹700 cr</Big><Big size={36} color={C.ink} style={{fontWeight: 700}}>in 3 months (our calculation)</Big></div>
      </div>
    </>
  );
};

const SideBySide: React.FC = () => {
  const r = useA('PVR INOX earned 837', 1.0), t = useA('Tickets look like'), pct = useA('about 51 percent'), food = useA('against 34');
  const off = useA('film hire from the tickets'), off2 = useA('and ingredients from the snacks'), calc = useA('tickets leave about 470'), calc2 = useA('Food leaves about 440');
  const s = 0.55;
  return (
    <>
      <Title>Two counters, April–June 2026</Title>
      <VBar x={300} base={820} w={300} h={837 * s} k={r} c={C.ticket} label="Tickets" top={<span style={{opacity: 1 - off}}>₹837 cr</span>} />
      <VBar x={800} base={820} w={300} h={558 * s} k={r} c={C.snack} label="Food & drink" top={<span style={{opacity: 1 - off2}}>₹558 cr</span>} />
      {/* slices removed: film hire 43.9%, food costs 21.2% */}
      <div style={{position: 'absolute', left: 300, top: 820 - 837 * s, width: 300, height: 837 * s * 0.439 * off, background: 'rgba(29,43,83,.75)', borderRadius: 18,
        transform: `translateX(${off * 40}px)`}}><Big size={34} color="#fff" style={{textAlign: 'center', marginTop: 20, opacity: off}}>film hire</Big></div>
      <div style={{position: 'absolute', left: 800, top: 820 - 558 * s, width: 300, height: 558 * s * 0.212 * off2, background: 'rgba(29,43,83,.75)', borderRadius: 18,
        transform: `translateX(${off2 * 40}px)`}}><Big size={30} color="#fff" style={{textAlign: 'center', marginTop: 10, opacity: off2}}>ingredients</Big></div>
      <Big size={70} color={C.ticket} style={{position: 'absolute', left: 300, top: 820 - 837 * s - 80, width: 300, textAlign: 'center', opacity: calc}}>~₹470 cr</Big>
      <Big size={70} color="#d97a00" style={{position: 'absolute', left: 800, top: 820 - 558 * s - 80, width: 300, textAlign: 'center', opacity: calc2}}>~₹440 cr</Big>
      <div style={{position: 'absolute', left: 1240, top: 320, opacity: t}}>
        <Big size={100} color={C.ticket} style={{opacity: pct}}>51%</Big>
        <Big size={36} color={C.ink} style={{fontWeight: 700, opacity: pct}}>of income from tickets</Big>
        <Big size={100} color="#d97a00" style={{marginTop: 30, opacity: food}}>34%</Big>
        <Big size={36} color={C.ink} style={{fontWeight: 700, opacity: food}}>from food & drink</Big>
      </div>
      <Footnote at={at('Put the two counters')}>PVR INOX Q1 FY27 investor presentation · amounts left after film hire and food costs: our calculation</Footnote>
    </>
  );
};

const ThirdHalf: React.FC = () => {
  const a = useA('So food is a third'), b = useA('but nearly half'), c = useA('The popcorn counter is almost');
  return (
    <>
      <div style={{position: 'absolute', left: 120, top: 230}}><Card x={0} y={0} w={640} h={380} k={a} color={C.snack} big="⅓" bigSize={200} sub="of revenue is food" /></div>
      <div style={{position: 'absolute', left: 840, top: 230}}><Card x={0} y={0} w={640} h={380} k={b} color={C.cost} big="~½" bigSize={200} sub="of the money left over" /></div>
      <Big size={64} style={{position: 'absolute', left: 120, top: 700, width: 1400, opacity: c}}>The popcorn counter is almost as important as the box office.</Big>
    </>
  );
};

const UsConcessions: React.FC = () => {
  const b1 = useA('concessions were about 30', 0.4), b2 = useA('but 45 to 50', 0), c = useA('1.1 billion dollars'), d = useA('cost about 181', 0), m = useA("That's a margin of roughly 84");
  return (
    <>
      <Title>The same story in America</Title>
      <VBar x={200} base={760} w={240} h={30 * 9} k={b1} c={C.snack} top="~30%" label="of revenue" />
      <VBar x={560} base={760} w={240} h={47.5 * 9} k={b2} c={C.cost} top="45–50%" label="of gross profit" />
      <Card x={960} y={230} w={560} h={240} k={c} color={C.snack} big="$1.1 bn" bigSize={96} sub="Cinemark concession sales, 2018" />
      <Card x={960} y={500} w={560} h={240} k={d} color={C.cost} big="~$181 mn" bigSize={96} sub="cost to supply them" />
      <Big size={110} color={C.green} style={{position: 'absolute', left: 960, top: 770, opacity: m, transform: `scale(${0.6 + 0.4 * m})`}}>≈ 84% margin</Big>
      <Footnote at={at("It's the same story in America")}>AMC & Cinemark 2015–18; Cinemark 2018 (The Hustle, from annual reports)</Footnote>
    </>
  );
};

const WhyNot: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useA('So why not raise'), two = useA('There are two reasons');
  return (
    <>
      <Pop x={360} y={560} k={a}><Ticket w={400} /></Pop>
      <Pop x={1300} y={560} k={a}><Tub size={300} wobble={frame / 8} /></Pop>
      <Big size={96} style={{position: 'absolute', left: 160, top: 130, width: 1600, textAlign: 'center', opacity: a}}>Pricier tickets, cheaper popcorn?</Big>
      {[0, 1].map((i) => (
        <div key={i} style={{position: 'absolute', left: 700 + i * 230, top: 470, width: 180, height: 180, borderRadius: 90, background: i ? C.snack : C.ticket,
          transform: `scale(${two})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Big size={110} color={i ? C.ink : '#fff'}>{i + 1}</Big>
        </div>
      ))}
    </>
  );
};

const EmptySeats: React.FC = () => {
  const a = useA('The first is empty seats'), fill = useE("PVR INOX's occupancy was 30.4", 1.2), seven = useA('Roughly seven of every ten');
  return (
    <>
      <Title k={a}>Reason 1: empty seats</Title>
      <div style={{position: 'absolute', left: 300, top: 220, width: 1100, height: 26, borderRadius: 13, background: C.ink, opacity: 0.85}} />
      {Array.from({length: 50}).map((_, i) => {
        const on = (i * 37) % 50 < 15 * fill;
        return <div key={i} style={{position: 'absolute', left: 260 + (i % 10) * 115, top: 300 + Math.floor(i / 10) * 112, transform: `scale(${a})`}}>
          <Seat size={100} color={on ? C.snack : 'rgba(29,43,83,.22)'} />
        </div>;
      })}
      <Big size={110} color="#d97a00" style={{position: 'absolute', left: 1440, top: 330, opacity: fill}}>30.4%</Big>
      <Big size={36} color={C.ink} style={{position: 'absolute', left: 1440, top: 460, width: 360, opacity: fill, fontWeight: 700}}>occupancy, Jul–Sep 2026</Big>
      <Big size={60} color={C.cost} style={{position: 'absolute', left: 1440, top: 560, width: 360, opacity: seven}}>7 in 10 seats empty</Big>
    </>
  );
};

const Rent: React.FC = () => {
  const a = useA('rent alone took'), b = useA("Those costs don't shrink");
  return (
    <>
      <Title>Meanwhile, the rent</Title>
      <Pop x={420} y={540} k={a}><Building size={420} /></Pop>
      <Big size={220} color={C.cost} style={{position: 'absolute', left: 760, top: 300, opacity: a}}>
        ~<CountUp to={21} a={at('rent alone took') + 0.5} b={at('rent alone took') + 1.8} suffix="%" />
      </Big>
      <Big size={44} color={C.ink} style={{position: 'absolute', left: 770, top: 540, width: 700, opacity: a, fontWeight: 700}}>of income went on rent alone (Apr–Jun 2026, our calculation)</Big>
      <Big size={56} style={{position: 'absolute', left: 770, top: 680, width: 760, opacity: b}}>…and it's the same when the hall is half empty.</Big>
    </>
  );
};

const Offers: React.FC = () => {
  const t = useA('so it fights to keep the entry price low');
  const a = useA('99-rupee weekday'), b = useA('149-rupee Friday'), c = useA('front-row seats from 79');
  return (
    <>
      <Title k={t}>So the entry price stays low</Title>
      <Card x={120} y={300} w={440} h={380} k={a} color={C.ticket} big="₹99" sub="weekday morning shows" />
      <Card x={600} y={300} w={440} h={380} k={b} color={C.green} big="₹149" sub="Friday first shows" />
      <Card x={1080} y={300} w={440} h={380} k={c} color={C.snack} big="from ₹79" bigSize={96} sub="front-row seats" />
      <Footnote at={at('A cinema needs people')}>PVR INOX management, Q2 FY27 earnings call</Footnote>
    </>
  );
};

const Economists: React.FC = () => {
  const a = useA('The economists Ricard'), found = useA('They found that'), m = useA('Economists call this metering', 0, {damping: 9});
  const frame = useCurrentFrame();
  return (
    <>
      <Big size={64} style={{position: 'absolute', left: 120, top: 100, opacity: a}}>Reason 2 is subtler</Big>
      <div style={{position: 'absolute', left: 120, top: 220, width: 520, height: 600, background: C.panel, borderRadius: 24, boxShadow: '0 24px 60px rgba(29,43,83,.14)',
        opacity: a * (1 - m), padding: 40}}>
        <div style={{height: 26, width: 300, background: C.ink, borderRadius: 13, marginBottom: 28}} />
        {Array.from({length: 9}).map((_, i) => <div key={i} style={{height: 14, width: 420 - (i * 61) % 150, background: C.muted, borderRadius: 7, marginBottom: 22, opacity: 0.6}} />)}
      </div>
      <div style={{position: 'absolute', left: 720, top: 260, opacity: a * (1 - m)}}>
        <Big size={64}>Ricard Gil &</Big><Big size={64}>Wesley Hartmann</Big>
        <Big size={40} color={C.muted} style={{marginTop: 20, fontWeight: 700}}>studied a Spanish cinema chain</Big>
      </div>
      {/* who spends more */}
      {[60, 110, 180, 270].map((h, i) => {
        const k = useSpringAt(at('They found that') + 0.6 + i * 0.5);
        return <div key={i} style={{position: 'absolute', left: 760 + i * 200, top: 800 - h * k, width: 140, height: h * k, background: C.snack, borderRadius: 14, opacity: found * (1 - m)}} />;
      })}
      <Big size={34} color={C.ink} style={{position: 'absolute', left: 760, top: 820, width: 800, opacity: found * (1 - m), fontWeight: 700}}>keener customers spend more on snacks</Big>
      <div style={{position: 'absolute', left: 0, right: 0, top: 340, textAlign: 'center', transform: `scale(${m})`, opacity: m}}>
        <Big size={220} color="#d97a00">Metering</Big>
        <Big size={52} color={C.ink} style={{marginTop: 20, fontWeight: 700}}>low price to get in · heavy users pay more</Big>
        {Array.from({length: 8}).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: 300 + i * 170, top: -120 + Math.sin(frame / 10 + i) * 20, opacity: 0.5}}><Kernel size={60} /></div>
        ))}
      </div>
    </>
  );
};

const PhonePlan: React.FC = () => {
  const a = useA('Think of a phone plan'), low = useA('everyone pays a low price'), heavy = useA('and heavy users pay more');
  return (
    <>
      <Title k={a}>Think of a phone plan</Title>
      <div style={{position: 'absolute', left: 200, top: 230, transform: `scale(${a})`}}>
        <Phone size={260}>
          {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 30 + i * 46, bottom: 40, width: 34, height: (30 + i * 50) * (0.3 + 0.7 * heavy), background: C.snack, borderRadius: 8}} />)}
        </Phone>
      </div>
      <Card x={680} y={260} w={820} h={260} k={low} color={C.ticket} big="Low price" bigSize={96} sub="everyone pays to get in" />
      <Card x={680} y={560} w={820} h={260} k={heavy} color={C.snack} big="Pay more" bigSize={96} sub="heavy users" />
    </>
  );
};

const TwoBills: React.FC = () => {
  const s = useA('A student who'), f = useA('A family on'), one = useA('One price list');
  return (
    <>
      <Title k={one}>One price list, two very different bills</Title>
      {[{k: s, x: 140, label: 'Student', lines: [['Ticket', '₹149']], total: '₹149', c: C.ticket},
        {k: f, x: 860, label: 'Family', lines: [['4 tickets', '₹596'], ['Popcorn combo', '₹600']], total: '₹1,196', c: C.snack}].map((b, i) => (
        <div key={i} style={{position: 'absolute', left: b.x, top: 240, width: 620, height: 600, background: C.panel, borderRadius: 26, padding: 44,
          boxShadow: '0 24px 60px rgba(29,43,83,.14)', opacity: b.k, transform: `translateY(${(1 - b.k) * 60}px)`}}>
          <Big size={64} color={b.c}>{b.label}</Big>
          <div style={{borderTop: `4px dashed ${C.muted}`, margin: '28px 0'}} />
          {b.lines.map(([l, v], j) => <div key={j} style={{display: 'flex', justifyContent: 'space-between'}}><Big size={40} color={C.ink} style={{fontWeight: 700}}>{l}</Big><Big size={40} color={C.ink}>{v}</Big></div>)}
          <div style={{borderTop: `4px dashed ${C.muted}`, margin: '28px 0'}} />
          <div style={{display: 'flex', justifyContent: 'space-between'}}><Big size={56} color={C.ink}>Total</Big><Big size={56} color={C.cost}>{b.total}</Big></div>
        </div>
      ))}
      <Footnote at={at('A student who')}>Illustration with example prices, not a real bill</Footnote>
    </>
  );
};

const AtpUp: React.FC = () => {
  const a = useA('tickets aren\'t standing still'), up = useA('the average ticket price also rose'), both = useA('Cinemas are leaning on both');
  return (
    <>
      <Title k={a}>Tickets aren't standing still either</Title>
      <Pop x={480} y={520} k={a}><Ticket w={520} /></Pop>
      <div style={{position: 'absolute', left: 860, top: 360, opacity: up, transform: `translateY(${(1 - up) * 60}px)`}}>
        <svg width={140} height={160} viewBox="0 0 140 160"><polygon points="70,0 140,80 95,80 95,160 45,160 45,80 0,80" fill={C.green} /></svg>
        <Big size={110} color={C.green} style={{position: 'absolute', left: 170, top: 20, whiteSpace: 'nowrap'}}>+14%</Big>
        <Big size={36} color={C.ink} style={{position: 'absolute', left: 175, top: 140, whiteSpace: 'nowrap', fontWeight: 700}}>average ticket price, Jul–Sep 2026</Big>
      </div>
      <Big size={60} color="#d97a00" style={{position: 'absolute', left: 860, top: 660, width: 700, opacity: both}}>Cinemas lean on both counters.</Big>
    </>
  );
};

const OneExplanation: React.FC = () => {
  const a = useA('Metering is one explanation'), b = useA('not the only one'), c = useA('But it fits the numbers');
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center'}}>
      <Big size={150} color="#d97a00" style={{opacity: a}}>Metering</Big>
      <Big size={60} color={C.ink} style={{opacity: b, marginTop: 30}}>is one explanation, not the only one</Big>
      <Big size={60} color={C.ticket} style={{opacity: c, marginTop: 20}}>but it fits the numbers</Big>
    </div>
  );
};

const IndiaWest: React.FC = () => {
  const i = useE('people spend about 60', 1.1), w = useE('they spend about as much', 1.1);
  return (
    <>
      <Title>Food spend vs ticket price</Title>
      {[{k: i, y: 330, v: 60, l: 'India', lab: '~60%'}, {k: w, y: 600, v: 100, l: 'Mature Western markets', lab: '~100%'}].map((b, j) => (
        <div key={j}>
          <Big size={44} color={C.ink} style={{position: 'absolute', left: 120, top: b.y - 70, fontWeight: 700}}>{b.l}</Big>
          <div style={{position: 'absolute', left: 120, top: b.y, width: 1200, height: 140, background: 'rgba(29,43,83,.08)', borderRadius: 20}} />
          <div style={{position: 'absolute', left: 120, top: b.y, width: 1200 * (b.v / 100) * b.k, height: 140, background: C.snack, borderRadius: 20}} />
          <Big size={80} color="#d97a00" style={{position: 'absolute', left: 1350, top: b.y + 25, opacity: b.k}}>{b.lab}</Big>
        </div>
      ))}
      <Footnote at={at('In India')}>PVR INOX management, Q2 FY27 earnings call</Footnote>
    </>
  );
};

const OwnFood: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useA('So can you just bring'), sc = useA('the Supreme Court of India'), own = useA('The owner has the right'), terms = useA('and can set its terms'), ban = useA('including a ban');
  const also = useA('But the court also recorded'), water = useA('hygienic drinking water'), free = useA('free of charge'), baby = useA('and a reasonable amount');
  const rules = [{k: sc, t: 'Cinemas may stop you'}, {k: own, t: 'Right of admission'}, {k: terms, t: 'They can set their terms'}, {k: ban, t: 'including a ban on outside food'}];
  return (
    <>
      <Big size={80} style={{position: 'absolute', left: 120, top: 90, opacity: a * (1 - also)}}>Can you bring your own food?</Big>
      <div style={{opacity: 1 - also}}>
        <Pop x={430} y={520} k={sc}><Court size={520} /></Pop>
        <Big size={40} color={C.muted} style={{position: 'absolute', left: 190, top: 780, width: 480, textAlign: 'center', opacity: sc, fontWeight: 700}}>Supreme Court of India, 3 Jan 2023</Big>
        {rules.map((r, i) => (
          <Big key={i} size={52} color={i === 3 ? C.cost : C.ink} style={{position: 'absolute', left: 860, top: 300 + i * 110, opacity: r.k, transform: `translateX(${(1 - r.k) * 40}px)`}}>
            {i === 3 ? '✗ ' : '• '}{r.t}
          </Big>
        ))}
        {a > 0 && sc < 0.2 && <Pop x={960} y={540} k={a}><svg width={300} height={300} viewBox="0 0 300 300"><rect x={40} y={90} width={220} height={190} rx={26} fill={C.snack} /><path d="M100 90 Q150 10 200 90" stroke={C.ink} strokeWidth={14} fill="none" /></svg></Pop>}
      </div>
      <div style={{opacity: also}}>
        <Big size={72} style={{position: 'absolute', left: 120, top: 90}}>Two things you are entitled to</Big>
        <div style={{position: 'absolute', left: 160, top: 230, width: 640, height: 620, background: C.panel, borderRadius: 26, boxShadow: '0 24px 60px rgba(29,43,83,.14)'}} />
        <div style={{position: 'absolute', left: 880, top: 230, width: 640, height: 620, background: C.panel, borderRadius: 26, boxShadow: '0 24px 60px rgba(29,43,83,.14)'}} />
        <Pop x={480} y={470} k={water}><Bottle size={300} /></Pop>
        <Big size={48} color={C.ink} style={{position: 'absolute', left: 160, top: 680, width: 640, textAlign: 'center', opacity: water}}>Hygienic drinking water</Big>
        <Big size={56} color={C.green} style={{position: 'absolute', left: 160, top: 750, width: 640, textAlign: 'center', opacity: free, transform: `scale(${0.8 + 0.2 * free + Math.sin(frame / 6) * 0.01})`}}>FREE</Big>
        <Pop x={1200} y={470} k={baby}><BabyBottle size={300} /></Pop>
        <Big size={48} color={C.ink} style={{position: 'absolute', left: 880, top: 700, width: 640, textAlign: 'center', opacity: baby}}>Reasonable food for infants</Big>
      </div>
      <Footnote at={at('So can you just bring')}>Supreme Court of India, K.C. Cinema v. State of J&K, 3 Jan 2023</Footnote>
    </>
  );
};

const Recap: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useA('So the next time'), q = useA("you know what you're really paying");
  const items: {p: string; l: string; el: React.ReactNode}[] = [
    {p: 'A little of it is corn', l: 'A little corn', el: <Kernel size={170} />},
    {p: 'Most of it is the empty seat', l: 'The empty seat', el: <Seat size={180} color="rgba(29,43,83,.35)" />},
    {p: 'the rent on a mall', l: 'Mall rent', el: <Building size={200} />},
    {p: 'and a ticket price kept low', l: 'A low ticket price', el: <Ticket w={260} />},
  ];
  const showItems = useA('A little of it is corn');
  return (
    <>
      <div style={{opacity: 1 - showItems}}>
        <Pop x={520} y={520} k={a}><Tub size={380} wobble={frame / 8} /></Pop>
        <Big size={200} color={C.muted} style={{position: 'absolute', left: 880, top: 410, opacity: a}}>&gt;</Big>
        <Pop x={1320} y={520} k={a}><Ticket w={420} /></Pop>
        <Big size={72} style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', opacity: q}}>What are you really paying for?</Big>
      </div>
      {showItems > 0 && <>
        <Title k={showItems}>What you're paying for</Title>
        {items.map((it, i) => <Item key={i} i={i} {...it} />)}
      </>}
    </>
  );
};

const Outro: React.FC = () => {
  const a = useA('This channel explains'), next = useA('Next up'), sub = useA('Subscribe so you', 0, {damping: 8});
  const frame = useCurrentFrame();
  const click = Math.max(0, Math.min(1, (frame / 30 - at('Subscribe so you') - 0.8) * 3));
  return (
    <>
      <div style={{opacity: 1 - next}}>
        <Big size={86} style={{position: 'absolute', left: 120, top: 330, width: 1300, opacity: a}}>The hidden engineering and economics of <span style={{color: '#d97a00'}}>everyday things</span></Big>
      </div>
      <div style={{opacity: next}}>
        <Big size={50} color={C.muted} style={{position: 'absolute', left: 120, top: 120}}>Next up</Big>
        <Big size={86} style={{position: 'absolute', left: 120, top: 190, width: 900}}>Inside a pressure cooker</Big>
        <Pop x={430} y={640} k={next}><Cooker size={340} /></Pop>
        <div style={{position: 'absolute', left: 900, top: 420, width: 640, height: 360, borderRadius: 24, background: 'rgba(29,43,83,.1)', border: `4px dashed ${C.muted}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <svg width={120} height={120} viewBox="0 0 100 100"><circle cx={50} cy={50} r={48} fill={C.cost} /><polygon points="40,30 72,50 40,70" fill="#fff" /></svg>
        </div>
        <div style={{position: 'absolute', left: 1000, top: 820, padding: '22px 50px', borderRadius: 18, background: click > 0.5 ? C.muted : C.cost,
          transform: `scale(${sub * (1 - 0.08 * Math.sin(click * Math.PI))})`}}>
          <Big size={54} color="#fff">{click > 0.5 ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'}</Big>
        </div>
      </div>
    </>
  );
};

// ---------------- schedule ----------------
export type TikCue = {anchor: string; x: number; y: number; s: number; pose: Pose; look: number};
export const BODY: {anchor: string; el: React.FC}[] = [
  {anchor: 'To be fair', el: PriceLadder},
  {anchor: 'But even 159', el: FollowMoney},
  {anchor: 'Start with a ticket', el: GstTickets},
  {anchor: "What's left is ticket revenue", el: FlowToDistributor},
  {anchor: 'For big Hindi releases', el: WeeklyShare},
  {anchor: 'Across all its films', el: FilmHire},
  {anchor: "In America it's steeper", el: America70},
  {anchor: 'And out of whatever is left', el: Overheads},
  {anchor: 'Now the snack counter', el: GstFood},
  {anchor: 'After tax', el: NoCut},
  {anchor: 'And popcorn is cheap', el: Ingredients},
  {anchor: 'In its April-to-June', el: Cogs},
  {anchor: 'So roughly 21 rupees', el: CoinGrid},
  {anchor: 'Popcorn and Pepsi alone', el: Donut85},
  {anchor: 'And snack spending', el: Spend},
  {anchor: 'Put the two counters', el: SideBySide},
  {anchor: 'So food is a third', el: ThirdHalf},
  {anchor: "It's the same story in America", el: UsConcessions},
  {anchor: 'So why not raise', el: WhyNot},
  {anchor: 'The first is empty seats', el: EmptySeats},
  {anchor: 'Meanwhile', el: Rent},
  {anchor: 'A cinema needs people', el: Offers},
  {anchor: 'The second reason is subtler', el: Economists},
  {anchor: 'Think of a phone plan', el: PhonePlan},
  {anchor: 'A student who', el: TwoBills},
  {anchor: 'And to be clear', el: AtpUp},
  {anchor: 'Metering is one explanation', el: OneExplanation},
  {anchor: 'In India', el: IndiaWest},
  {anchor: 'So can you just bring', el: OwnFood},
  {anchor: 'So the next time', el: Recap},
  {anchor: 'This channel explains', el: Outro},
];

const R = {x: 1660, y: 800, s: 0.62};
const L = {x: 1700, y: 820, s: 0.55};
export const BODY_TIK: TikCue[] = [
  {anchor: 'To be fair', ...R, pose: 'think', look: -1},
  {anchor: 'with unlimited refills', ...R, pose: 'cheer', look: -1},
  {anchor: 'But even 159', ...R, pose: 'shock', look: -1},
  {anchor: 'you have to follow the money', ...R, pose: 'point', look: 0},
  {anchor: 'Start with a ticket', ...R, pose: 'point', look: -1},
  {anchor: "What's left is ticket revenue", ...R, pose: 'think', look: -1},
  {anchor: 'For big Hindi releases', ...L, pose: 'point', look: -1},
  {anchor: 'Across all its films', ...R, pose: 'point', look: -1},
  {anchor: "In America it's steeper", ...R, pose: 'shock', look: -1},
  {anchor: 'And out of whatever is left', ...R, pose: 'think', look: 0},
  {anchor: 'Now the snack counter', ...R, pose: 'cheer', look: -1},
  {anchor: 'After tax', ...R, pose: 'point', look: -1},
  {anchor: 'And popcorn is cheap', ...R, pose: 'idle', look: 0},
  {anchor: 'In its April-to-June', ...R, pose: 'think', look: -1},
  {anchor: 'So roughly 21 rupees', ...R, pose: 'point', look: -1},
  {anchor: 'The other 79', ...R, pose: 'cheer', look: -1},
  {anchor: 'Popcorn and Pepsi alone', ...R, pose: 'idle', look: -1},
  {anchor: 'And snack spending', ...R, pose: 'cheer', look: -1},
  {anchor: "that's roughly 700", ...R, pose: 'shock', look: -1},
  {anchor: 'Put the two counters', ...R, pose: 'point', look: -1},
  {anchor: 'So food is a third', ...R, pose: 'shock', look: -1},
  {anchor: "It's the same story in America", ...R, pose: 'idle', look: -1},
  {anchor: "That's a margin of roughly 84", ...R, pose: 'shock', look: -1},
  {anchor: 'So why not raise', ...R, pose: 'think', look: 0},
  {anchor: 'The first is empty seats', x: 1620, y: 860, s: 0.45, pose: 'shock', look: -1},
  {anchor: 'Meanwhile', ...R, pose: 'shock', look: -1},
  {anchor: 'A cinema needs people', ...R, pose: 'point', look: -1},
  {anchor: 'The second reason is subtler', ...R, pose: 'think', look: -1},
  {anchor: 'Economists call this metering', ...R, pose: 'cheer', look: -1},
  {anchor: 'Think of a phone plan', ...R, pose: 'point', look: -1},
  {anchor: 'A student who', ...R, pose: 'idle', look: -1},
  {anchor: 'And to be clear', ...R, pose: 'point', look: -1},
  {anchor: 'Metering is one explanation', ...R, pose: 'think', look: -1},
  {anchor: 'In India', ...R, pose: 'point', look: -1},
  {anchor: 'So can you just bring', ...R, pose: 'think', look: -1},
  {anchor: 'including a ban', ...R, pose: 'shock', look: -1},
  {anchor: 'But the court also recorded', ...R, pose: 'cheer', look: 0},
  {anchor: 'So the next time', ...R, pose: 'think', look: 0},
  {anchor: 'A little of it is corn', ...R, pose: 'point', look: 0},
  {anchor: 'This channel explains', x: 1600, y: 720, s: 0.8, pose: 'cheer', look: -1},
  {anchor: 'Next up', x: 1620, y: 620, s: 0.55, pose: 'point', look: 1},
  {anchor: 'Subscribe so you', x: 1620, y: 620, s: 0.55, pose: 'cheer', look: 1},
];
