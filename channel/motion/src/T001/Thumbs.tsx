// T001 thumbnails (1280x720 stills), Sunny theme + Tik, built to read at phone size.
// A: a pencil split open with a ₹4 tag; B: the "receipt" with GST 0%.
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {C, DriftField, fontFaces} from '../kit';
import {Tik} from '../Tik';
import {BigPencil, Receipt, Shaving, Tag} from './art';

const Bg: React.FC<{children: React.ReactNode; tint?: string}> = ({children, tint}) => (
  <AbsoluteFill style={{background: `radial-gradient(900px 600px at 40% 45%, ${tint ?? C.bg2}, ${C.bg})`, overflow: 'hidden'}}>
    <style>{fontFaces}</style><DriftField count={8} item={(_i, s) => <Shaving size={s} />} />{children}
  </AbsoluteFill>
);
const Txt: React.FC<{children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties}> = ({children, size, color = C.ink, style}) => (
  <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: size, color, letterSpacing: -3, lineHeight: 0.95, position: 'absolute', whiteSpace: 'nowrap', ...style}}>{children}</div>
);
const Mascot: React.FC<{x: number; y: number; s: number; pose: 'shock' | 'point'}> = ({x, y, s, pose}) => (
  <Freeze frame={20}><Tik x={x} y={y} scale={s} pose={pose} lookX={-1} cues={[]} withAudio={false} /></Freeze>
);

/** A: the pencil pulled apart, a big ₹4 tag, "HOW?". */
export const T001ThumbA: React.FC = () => (
  <Bg>
    <div style={{position: 'absolute', left: 40, top: 300}}><BigPencil w={680} split={0.7} /></div>
    <div style={{position: 'absolute', left: 120, top: 40, transform: 'rotate(-8deg)'}}><Tag text="₹4" w={420} /></div>
    <Txt size={104} style={{left: 720, top: 90}}>HOW</Txt>
    <Txt size={88} color={C.cost} style={{left: 720, top: 200}}>SO CHEAP?</Txt>
    <Mascot x={1150} y={430} s={0.46} pose="shock" />
  </Bg>
);

/** B: the receipt for one pencil with GST at zero. */
export const T001ThumbB: React.FC = () => (
  <Bg tint="#fff1d6">
    <div style={{position: 'absolute', left: 60, top: 60, transform: 'rotate(-3deg) scale(0.9)', transformOrigin: 'top left'}}>
      <Receipt w={500} lines={[{t: 'Kashmir wood', k: 1}, {t: 'graphite core', k: 1}, {t: 'GST', v: '₹0', k: 1}, {t: 'TOTAL', v: '₹4', k: 1}]} stamp={0} />
    </div>
    <Txt size={96} style={{left: 640, top: 120}}>THE ₹4</Txt>
    <Txt size={96} style={{left: 640, top: 220}}>PENCIL</Txt>
    <Txt size={52} color={C.muted} style={{left: 645, top: 340}}>what you pay for</Txt>
    <Mascot x={1160} y={430} s={0.46} pose="point" />
  </Bg>
);
