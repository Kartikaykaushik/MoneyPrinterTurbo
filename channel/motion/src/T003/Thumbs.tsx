// T003 thumbnails (1280x720 stills), Sunny theme + Tik, built to read at phone size.
// Different layouts from T002's on purpose: A is a cut-away with one number, B is a temperature contrast.
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {C, DriftField, fontFaces} from '../kit';
import {Tik} from '../Tik';
import {Cutaway, Puff, Thermo} from './art';

const Bg: React.FC<{children: React.ReactNode; tint?: string}> = ({children, tint}) => (
  <AbsoluteFill style={{background: `radial-gradient(900px 600px at 40% 45%, ${tint ?? C.bg2}, ${C.bg})`, overflow: 'hidden'}}>
    <style>{fontFaces}</style><DriftField count={8} item={(_i, s) => <Puff size={s} />} />{children}
  </AbsoluteFill>
);
const Txt: React.FC<{children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties}> = ({children, size, color = C.ink, style}) => (
  <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: size, color, letterSpacing: -3, lineHeight: 0.95, position: 'absolute', whiteSpace: 'nowrap', ...style}}>{children}</div>
);
const Tag: React.FC<{text: string; bg: string; fg: string; rot: number; style: React.CSSProperties; size?: number}> = ({text, bg, fg, rot, style, size = 110}) => (
  <div style={{position: 'absolute', background: bg, color: fg, borderRadius: 26, padding: '8px 28px', transform: `rotate(${rot}deg)`,
    border: `6px solid ${C.ink}`, fontFamily: 'Inter', fontWeight: 800, fontSize: size, letterSpacing: -3, boxShadow: '0 14px 0 rgba(29,43,83,.9)', ...style}}>{text}</div>
);

/** Tik frozen on an open-eyed frame (frame 0 is mid-blink). */
const Mascot: React.FC<{x: number; y: number; s: number; pose: 'shock' | 'point'}> = ({x, y, s, pose}) => (
  <Freeze frame={20}><Tik x={x} y={y} scale={s} pose={pose} lookX={-1} cues={[]} withAudio={false} /></Freeze>
);

/** A: the cooker cut open, the weight mid-hop with steam, one number: 314 kg on the lid. */
export const T003ThumbA: React.FC = () => (
  <Bg>
    <div style={{position: 'absolute', left: 10, top: 150}}><Cutaway w={560} lift={26} jet={1} hi="weight" /></div>
    <Txt size={80} style={{left: 600, top: 70}}>THE LID HOLDS</Txt>
    <Tag text="314 kg" bg={C.cost} fg="#fff" rot={-5} style={{left: 610, top: 175}} size={150} />
    <Txt size={54} color={C.muted} style={{left: 630, top: 430}}>of steam push</Txt>
    <Mascot x={1140} y={420} s={0.48} pose="shock" />
  </Bg>
);

/** B: two thermometers, open pot stuck at 100°, sealed cooker at 120°, Tik pointing. */
export const T003ThumbB: React.FC = () => (
  <Bg tint="#fff1d6">
    <div style={{position: 'absolute', left: 40, top: 70}}><Thermo value={100} h={560} marks={[100]} ceiling={100} /></div>
    <div style={{position: 'absolute', left: 300, top: 70}}><Thermo value={120} h={560} marks={[120]} /></div>
    <Txt size={110} style={{left: 600, top: 60}}>WHY 120°?</Txt>
    <Tag text="+20° → ½ TIME" bg={C.snack} fg={C.ink} rot={-4} style={{left: 600, top: 200}} size={70} />
    <Txt size={46} color={C.muted} style={{left: 610, top: 360}}>inside a pressure cooker</Txt>
    <Mascot x={1130} y={420} s={0.5} pose="point" />
  </Bg>
);
