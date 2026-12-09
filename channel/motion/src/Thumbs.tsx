// Thumbnails for T002 in the video's own style (Sunny theme + Tik). 1280x720, rendered as stills.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, DriftField, Ticket, Tub, fontFaces} from './kit';
import {Tik} from './Tik';

const Txt: React.FC<{children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties}> = ({children, size, color = C.ink, style}) => (
  <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: size, color, letterSpacing: -2, lineHeight: 0.95, position: 'absolute', ...style}}>{children}</div>
);
const Bg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: `radial-gradient(900px 600px at 35% 40%, ${C.bg2}, ${C.bg})`, overflow: 'hidden'}}>
    <style>{fontFaces}</style><DriftField />{children}
  </AbsoluteFill>
);
const Tag: React.FC<{text: string; bg: string; fg: string; rot: number; style: React.CSSProperties; size?: number}> = ({text, bg, fg, rot, style, size = 120}) => (
  <div style={{position: 'absolute', background: bg, color: fg, borderRadius: 26, padding: '10px 30px', transform: `rotate(${rot}deg)`,
    border: `6px solid ${C.ink}`, fontFamily: 'Inter', fontWeight: 800, fontSize: size, letterSpacing: -3, boxShadow: '0 14px 0 rgba(29,43,83,.9)', ...style}}>{text}</div>
);

/** A: the comparison. Tub with ₹400 vs ticket with ₹298, shocked Tik. */
export const ThumbA: React.FC = () => (
  <Bg>
    <div style={{position: 'absolute', left: 30, top: 230}}><Tub size={390} /></div>
    <Tag text="₹400" bg={C.snack} fg={C.ink} rot={-8} style={{left: 50, top: 50}} size={140} />
    <div style={{position: 'absolute', left: 560, top: 300, transform: 'rotate(8deg)'}}><Ticket w={300} /></div>
    <Tag text="₹298" bg={C.ticket} fg="#fff" rot={6} style={{left: 590, top: 500}} size={96} />
    <Txt size={200} color={C.cost} style={{left: 450, top: 340}}>&gt;</Txt>
    <Tik x={1050} y={420} scale={0.78} pose="shock" lookX={-1} cues={[]} withAudio={false} />
  </Bg>
);

/** B: the question. Big headline, Tik pointing at the tub. */
export const ThumbB: React.FC = () => (
  <Bg>
    <Txt size={132} style={{left: 60, top: 50, whiteSpace: 'nowrap'}}>WHY IS</Txt>
    <Txt size={132} color={C.cost} style={{left: 60, top: 180, whiteSpace: 'nowrap'}}>POPCORN</Txt>
    <Txt size={132} style={{left: 60, top: 310, whiteSpace: 'nowrap'}}>SO PRICEY?</Txt>
    <Tag text="₹400" bg={C.snack} fg={C.ink} rot={-6} style={{left: 70, top: 520}} size={110} />
    <div style={{position: 'absolute', left: 720, top: 380}}><Tub size={290} /></div>
    <Tik x={1140} y={440} scale={0.6} pose="point" lookX={-1} cues={[]} withAudio={false} />
  </Bg>
);
