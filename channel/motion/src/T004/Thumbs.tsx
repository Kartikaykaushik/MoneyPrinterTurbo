// T004 thumbnails (1280x720 stills), Sunny theme + Tik, built to read at phone size.
// Different layouts from T002/T003: A is a mango under a scan band with one word, B is the rejected form.
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {C, DriftField, fontFaces} from '../kit';
import {Tik} from '../Tik';
import {Form, Leaf, MangoCut} from './art';

const Bg: React.FC<{children: React.ReactNode; tint?: string}> = ({children, tint}) => (
  <AbsoluteFill style={{background: `radial-gradient(900px 600px at 40% 45%, ${tint ?? C.bg2}, ${C.bg})`, overflow: 'hidden'}}>
    <style>{fontFaces}</style><DriftField count={8} item={(_i, s) => <Leaf size={s} />} />{children}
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

/** A: a mango cut open with the hidden grub, a green scan band across it, one word. */
export const T004ThumbA: React.FC = () => (
  <Bg>
    <div style={{position: 'absolute', left: 0, top: 120}}><MangoCut w={600} path={1} scan={0.62} /></div>
    <Txt size={52} style={{left: 610, top: 96}}>EVERY MANGO FOR THE US</Txt>
    <Tag text="IRRADIATED" bg={C.green} fg="#fff" rot={-5} style={{left: 600, top: 180}} size={100} />
    <Txt size={52} color={C.muted} style={{left: 630, top: 390}}>in India, before it flies</Txt>
    <Mascot x={1150} y={420} s={0.48} pose="shock" />
  </Bg>
);

/** B: the PPQ 203 form stamped REJECTED, one number. */
export const T004ThumbB: React.FC = () => (
  <Bg tint="#fff1d6">
    <div style={{position: 'absolute', left: 60, top: 40, transform: 'rotate(-4deg)'}}><Form w={440} sign={1} blank={1} stamp="rejected" /></div>
    <Tag text="$500,000" bg={C.cost} fg="#fff" rot={-4} style={{left: 560, top: 80}} size={124} />
    <Txt size={66} style={{left: 590, top: 300}}>of mangoes</Txt>
    <Txt size={66} style={{left: 590, top: 380}}>turned away over</Txt>
    <Txt size={66} color={C.cost} style={{left: 590, top: 460}}>one form</Txt>
    <Mascot x={1160} y={430} s={0.46} pose="point" />
  </Bg>
);
