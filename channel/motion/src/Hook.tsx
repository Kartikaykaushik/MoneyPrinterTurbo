// T002 sample: the first 39 s (hook + the viral bill), as motion graphics with the Tik mascot.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, getStaticFiles, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, CountUp, DriftField, Footnote, Kernel, Ticket, Tub, f, fontFaces, useEase, useSpringAt} from './kit';
import {Captions, Cue} from './Captions';
import {Tik, Pose} from './Tik';

export const CUES: Cue[] = [
  {start: 0.088, end: 1.462, text: 'At a premium multiplex'},
  {start: 1.688, end: 4.488, text: 'a tub of popcorn can cost 400 rupees'},
  {start: 4.9, end: 7.938, text: "The average ticket at India's biggest cinema chain"},
  {start: 8.338, end: 10.425, text: '298 rupees'},
  {start: 10.85, end: 12.512, text: 'The snack costs more than the movie'},
  {start: 12.912, end: 14.012, text: "And that's not an accident"},
  {start: 14.412, end: 15.488, text: "It's the business model"},
  {start: 15.875, end: 17.35, text: 'In July 2023'},
  {start: 17.775, end: 20.212, text: 'a moviegoer in Noida posted his bill'},
  {start: 20.738, end: 24.338, text: '460 rupees for 55 grams of cheese popcorn'},
  {start: 24.712, end: 27.812, text: 'and 360 rupees for a 600 millilitre Pepsi'},
  {start: 28.2, end: 30.862, text: '820 rupees for two snacks'},
  {start: 31.275, end: 32.125, text: 'It went viral'},
  {start: 32.6, end: 38.912, text: 'and within two weeks the chain announced 99-rupee weekday combos and bottomless popcorn on weekends'},
];
export const HOOK_SECONDS = 39.3;

/** Shows children between a and b seconds; children keep using absolute time. */
export const Show: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const t = useCurrentFrame() / 30;
  return t >= a && t < b ? <>{children}</> : null;
};

export const hasVoice = () => getStaticFiles().some((s) => s.name === 'voice.mp3');
const sfxFiles = () => getStaticFiles().map((s) => s.name);
export const SFX: {at: number; file: string; vol?: number}[] = [
  {at: 0.1, file: 'sfx/whoosh.mp3'}, {at: 1.7, file: 'sfx/pop.mp3'}, {at: 2.4, file: 'sfx/ding.mp3', vol: 0.5},
  {at: 4.9, file: 'sfx/whoosh.mp3'}, {at: 10.9, file: 'sfx/thud.mp3'}, {at: 12.9, file: 'sfx/whoosh.mp3'},
  {at: 14.4, file: 'sfx/thud.mp3'}, {at: 15.9, file: 'sfx/whoosh.mp3'}, {at: 16.0, file: 'sfx/print.mp3', vol: 0.4},
  {at: 28.4, file: 'sfx/stamp.mp3'}, {at: 31.3, file: 'sfx/whoosh.mp3'}, {at: 31.6, file: 'sfx/pop.mp3', vol: 0.5},
  {at: 35.6, file: 'sfx/ding.mp3', vol: 0.5}, {at: 37.2, file: 'sfx/ding.mp3', vol: 0.5},
];
const Sfx: React.FC = () => {
  const have = new Set(sfxFiles());
  return <>{SFX.filter((x) => have.has(x.file)).map((x, i) => (
    <Sequence key={i} from={f(x.at)}><Audio src={staticFile(x.file)} volume={x.vol ?? 0.35} /></Sequence>
  ))}</>;
};

/** Whip transition: the scene slides in from the right with motion blur. */
export const Whip: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const p = useEase(at, at + 0.35);
  return (
    <AbsoluteFill style={{transform: `translateX(${(1 - p) * 1920}px)`, filter: `blur(${(1 - p) * 24}px)`}}>
      {children}
    </AbsoluteFill>
  );
};

/** Popping kernels bursting out of the tub. */
const Burst: React.FC<{at: number; x: number; y: number; n?: number}> = ({at, x, y, n = 14}) => {
  const frame = useCurrentFrame();
  const t = (frame - f(at)) / 30;
  if (t < 0 || t > 2.2) return null;
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const ang = -Math.PI / 2 + ((i / (n - 1)) - 0.5) * 1.9;
        const v = 620 + (i % 4) * 120;
        const px = x + Math.cos(ang) * v * t;
        const py = y + Math.sin(ang) * v * t + 0.5 * 1500 * t * t;
        return (
          <div key={i} style={{position: 'absolute', left: px, top: py, transform: `rotate(${t * 400 + i * 30}deg)`, opacity: 1 - t / 2.2}}>
            <Kernel size={46 + (i % 3) * 10} />
          </div>
        );
      })}
    </>
  );
};

const Big: React.FC<{children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties}> = ({children, color = C.fg, size = 150, style}) => (
  <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: size, color, letterSpacing: -3, lineHeight: 1, ...style}}>{children}</div>
);

// ---------- scenes (times are absolute seconds) ----------

export const S1Tub: React.FC = () => {
  const drop = useSpringAt(0.1, {damping: 10});
  const tag = useSpringAt(2.4, {damping: 8});
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 560, top: 140 + (1 - drop) * -900}}>
        <Tub size={520} wobble={frame / 8} />
      </div>
      <Burst at={1.7} x={840} y={260} />
      {/* swinging price tag */}
      <div style={{position: 'absolute', left: 1240, top: 230, transformOrigin: '0 -120px',
        transform: `rotate(${(1 - tag) * 40 + Math.sin(frame / 9) * 3 * tag}deg) scale(${tag})`}}>
        <div style={{width: 2, height: 120, background: C.limb, position: 'absolute', left: 0, top: -120}} />
        <div style={{background: C.snack, borderRadius: 26, padding: '26px 48px', marginLeft: -40}}>
          <Big color={C.ink} size={170}><CountUp to={400} a={2.4} b={3.6} prefix="₹" /></Big>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const S2Scale: React.FC = () => {
  const tick = useSpringAt(5.0);
  const tilt = useSpringAt(10.9, {damping: 7});
  const ang = -14 * tilt;
  const L = {x: 960 - 420 * Math.cos((ang * Math.PI) / 180), y: 430 - 420 * Math.sin((ang * Math.PI) / 180)};
  const R = {x: 960 + 420 * Math.cos((ang * Math.PI) / 180), y: 430 + 420 * Math.sin((ang * Math.PI) / 180)};
  return (
    <AbsoluteFill>
      {/* beam */}
      <div style={{position: 'absolute', left: 950, top: 430, width: 20, height: 420, background: C.muted, borderRadius: 10}} />
      <div style={{position: 'absolute', left: 840, top: 840, width: 240, height: 24, background: C.muted, borderRadius: 12}} />
      <div style={{position: 'absolute', left: 540, top: 420, width: 840, height: 18, background: C.limb, borderRadius: 9, transform: `rotate(${ang}deg)`}} />
      <div style={{position: 'absolute', left: 940, top: 410, width: 40, height: 40, background: C.snack, borderRadius: 20}} />
      {/* pans */}
      {[{p: L, side: 'L'}, {p: R, side: 'R'}].map(({p, side}) => (
        <div key={side} style={{position: 'absolute', left: p.x - 170, top: p.y}}>
          <svg width={340} height={240} viewBox="0 0 340 240"><path d="M170 0 L20 200 M170 0 L320 200" stroke={C.muted} strokeWidth={4} /><rect x={0} y={200} width={340} height={22} rx={10} fill={C.limb} /></svg>
          <div style={{position: 'absolute', left: side === 'L' ? 70 : 20, top: side === 'L' ? -40 : 105}}>
            {side === 'L' ? <Tub size={180} /> : <div style={{transform: `scale(${tick})`}}><Ticket w={300} /></div>}
          </div>
          <Big size={84} color={side === 'L' ? C.snack : C.ticket} style={{position: 'absolute', left: 60, top: -150}}>
            {side === 'L' ? '₹400' : <CountUp to={298} a={8.3} b={9.6} prefix="₹" />}
          </Big>
        </div>
      ))}
      <Footnote at={8.3}>₹400: premium tub · ₹298: PVR INOX average ticket price, Jul–Sep 2026</Footnote>
    </AbsoluteFill>
  );
};

export const S3Slam: React.FC = () => {
  const a = useSpringAt(12.9, {damping: 12});
  const b = useSpringAt(14.4, {damping: 9, stiffness: 180});
  const line = useEase(14.6, 15.3);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 30}}>
      <Big size={80} color={C.muted} style={{opacity: a, transform: `translateY(${(1 - a) * 40}px)`}}>Not an accident.</Big>
      <Big size={150} style={{transform: `scale(${0.4 + 0.6 * b})`, opacity: b}}>It's the <span style={{color: C.snack}}>business model.</span></Big>
      <div style={{width: 1100 * line, height: 14, borderRadius: 7, background: C.snack}} />
    </AbsoluteFill>
  );
};

const Line: React.FC<{at: number; label: string; price: string; total?: boolean}> = ({at, label, price, total}) => {
  const p = useSpringAt(at);
  return (
    <div style={{display: 'flex', justifyContent: 'space-between', opacity: p, transform: `translateX(${(1 - p) * -40}px)`,
      fontFamily: 'Inter', fontWeight: total ? 800 : 700, fontSize: total ? 60 : 38, color: C.ink, marginTop: total ? 24 : 18}}>
      <span>{label}</span><span style={{color: total ? C.cost : C.ink}}>{price}</span>
    </div>
  );
};

export const S4Receipt: React.FC = () => {
  const print = useEase(16.0, 18.5);
  const pin = useSpringAt(15.9, {damping: 9});
  const stamp = useSpringAt(28.4, {damping: 8, stiffness: 200});
  return (
    <AbsoluteFill>
      {/* location pin */}
      <div style={{position: 'absolute', left: 1440, top: 180, transform: `translateY(${(1 - pin) * -300}px)`, opacity: pin}}>
        <svg width={90} height={120} viewBox="0 0 90 120"><path d="M45 120 C45 120 0 70 0 45 A45 45 0 0 1 90 45 C90 70 45 120 45 120Z" fill={C.cost} /><circle cx={45} cy={45} r={18} fill={C.fg} /></svg>
        <Big size={54} style={{position: 'absolute', left: 110, top: 18, whiteSpace: 'nowrap'}}>Noida</Big>
        <Big size={36} color={C.muted} style={{position: 'absolute', left: 112, top: 80, whiteSpace: 'nowrap'}}>July 2023</Big>
      </div>
      {/* printer slot + paper */}
      <div style={{position: 'absolute', left: 560, top: 90, width: 800, height: 40, background: C.panel, borderRadius: 14}} />
      <div style={{position: 'absolute', left: 600, top: 110, width: 720, height: 700 * print, overflow: 'hidden', background: C.paper, boxShadow: '0 20px 50px rgba(0,0,0,.18)',
        clipPath: 'polygon(0 0,100% 0,100% 100%,95% 98%,90% 100%,85% 98%,80% 100%,75% 98%,70% 100%,65% 98%,60% 100%,55% 98%,50% 100%,45% 98%,40% 100%,35% 98%,30% 100%,25% 98%,20% 100%,15% 98%,10% 100%,5% 98%,0 100%)'}}>
        <div style={{padding: '50px 50px'}}>
          <Big size={42} color={C.ink} style={{textAlign: 'center'}}>CINEMA SNACK BAR</Big>
          <div style={{borderTop: `4px dashed ${C.muted}`, margin: '30px 0 10px'}} />
          <Line at={20.7} label="Cheese popcorn, 55 g" price="₹460" />
          <Line at={24.7} label="Pepsi, 600 ml" price="₹360" />
          <div style={{borderTop: `4px dashed ${C.muted}`, margin: '30px 0 0'}} />
          <Line at={28.2} label="TOTAL" price="₹820" total />
        </div>
      </div>
      {/* stamp */}
      <div style={{position: 'absolute', left: 1200, top: 600, transform: `rotate(-14deg) scale(${2.4 - 1.4 * stamp})`, opacity: stamp,
        border: `10px solid ${C.cost}`, borderRadius: 18, padding: '10px 30px'}}>
        <Big size={70} color={C.cost}>2 SNACKS</Big>
      </div>
      <Footnote at={16}>Bill shared publicly in July 2023, reported by Curly Tales. Receipt redrawn by us.</Footnote>
    </AbsoluteFill>
  );
};

export const S5Viral: React.FC = () => {
  const frame = useCurrentFrame();
  const phone = useSpringAt(31.3);
  const b1 = useSpringAt(35.6, {damping: 9});
  const b2 = useSpringAt(37.2, {damping: 9});
  const t = frame / 30 - 31.3;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 300, top: 160, transform: `translateY(${(1 - phone) * 700}px) rotate(-6deg)`}}>
        <div style={{width: 380, height: 700, borderRadius: 54, background: '#2b303b', padding: 22}}>
          <div style={{width: '100%', height: '100%', borderRadius: 36, background: C.panel, overflow: 'hidden', position: 'relative'}}>
            <div style={{margin: 30, height: 34, width: 200, background: C.muted, borderRadius: 10, opacity: 0.6}} />
            <div style={{margin: 30, height: 230, background: C.snack, borderRadius: 20}} />
            <Big size={56} color={C.cost} style={{textAlign: 'center'}}>₹820?!</Big>
          </div>
        </div>
        {/* reactions flying up */}
        {Array.from({length: 18}).map((_, i) => {
          const tt = t - i * 0.18;
          if (tt < 0) return null;
          const y = 520 - tt * 340;
          const x = 120 + Math.sin(i * 2.3 + tt * 3) * 140;
          return <div key={i} style={{position: 'absolute', left: x, top: y, fontSize: 64, opacity: Math.max(0, 1 - tt / 2.4),
            color: i % 3 === 0 ? C.cost : i % 3 === 1 ? C.snack : C.ticket, fontFamily: 'Inter', fontWeight: 800}}>{['♥', '↻', '!'][i % 3]}</div>;
        })}
      </div>
      <div style={{position: 'absolute', left: 900, top: 260}}>
        <Big size={110} style={{opacity: useEase(31.3, 31.8)}}>It went viral.</Big>
        <Big size={44} color={C.muted} style={{marginTop: 20, opacity: useEase(33.0, 33.5)}}>Two weeks later, the chain announced:</Big>
        <div style={{display: 'flex', gap: 30, marginTop: 40}}>
          <div style={{background: C.ticket, borderRadius: 26, padding: '26px 36px', transform: `scale(${b1})`}}>
            <Big size={90} color="#ffffff">₹99</Big><Big size={36} color="#ffffff" style={{marginTop: 8}}>weekday combos</Big>
          </div>
          <div style={{background: C.snack, borderRadius: 26, padding: '26px 36px', transform: `scale(${b2})`}}>
            <Big size={90} color={C.ink}>Bottomless</Big><Big size={36} color={C.ink} style={{marginTop: 8}}>popcorn on weekends</Big>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- mascot choreography ----------
export const TIK: {at: number; x: number; y: number; s: number; pose: Pose; look: number}[] = [
  {at: 0, x: 300, y: 720, s: 0.9, pose: 'idle', look: 1},
  {at: 1.7, x: 300, y: 720, s: 0.9, pose: 'shock', look: 1},
  {at: 4.9, x: 1560, y: 760, s: 0.75, pose: 'point', look: -1},
  {at: 10.8, x: 1560, y: 760, s: 0.75, pose: 'shock', look: -1},
  {at: 12.9, x: 1540, y: 780, s: 0.7, pose: 'think', look: -1},
  {at: 14.4, x: 1540, y: 780, s: 0.7, pose: 'cheer', look: 0},
  {at: 15.9, x: 280, y: 760, s: 0.8, pose: 'point', look: 1},
  {at: 28.2, x: 280, y: 760, s: 0.8, pose: 'shock', look: 1},
  {at: 31.3, x: 1590, y: 800, s: 0.65, pose: 'cheer', look: -1},
  {at: 35.5, x: 1590, y: 800, s: 0.65, pose: 'point', look: -1},
];

const Mascot: React.FC<{withAudio: boolean}> = ({withAudio}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const i = Math.max(0, TIK.findLastIndex((k) => k.at <= t));
  const k = TIK[i];
  const prev = TIK[Math.max(0, i - 1)];
  const move = interpolate(t, [k.at, k.at + 0.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const x = prev.x + (k.x - prev.x) * move;
  const y = prev.y + (k.y - prev.y) * move - Math.sin(move * Math.PI) * (prev.x !== k.x ? 160 : 0);
  const enter = interpolate(t, [0, 0.4], [0, 1], {extrapolateRight: 'clamp'});
  return <Tik x={x} y={y} scale={k.s} pose={k.pose} lookX={k.look} cues={CUES} withAudio={withAudio} enter={enter} />;
};

export const Hook: React.FC = () => {
  const voice = hasVoice();
  return (
    <AbsoluteFill style={{background: `radial-gradient(1400px 900px at 30% 35%, ${C.bg2}, ${C.bg})`, fontFamily: 'Inter'}}>
      <style>{fontFaces}</style>
      <DriftField />
      <Show a={0} b={4.9}><S1Tub /></Show>
      <Show a={4.9} b={12.9}><Whip at={4.9}><S2Scale /></Whip></Show>
      <Show a={12.9} b={15.9}><Whip at={12.9}><S3Slam /></Whip></Show>
      <Show a={15.9} b={31.3}><Whip at={15.9}><S4Receipt /></Whip></Show>
      <Show a={31.3} b={40}><Whip at={31.3}><S5Viral /></Whip></Show>
      <Mascot withAudio={voice} />
      <Captions cues={CUES} />
      {voice && <Audio src={staticFile('voice.mp3')} endAt={f(HOOK_SECONDS)} />}
      <Sfx />
    </AbsoluteFill>
  );
};
