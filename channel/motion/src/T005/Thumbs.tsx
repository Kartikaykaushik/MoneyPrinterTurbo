// T005 thumbnails (1280x720 stills), Sunny theme + Tik, built to read at phone size.
// A: two fans side by side, price tags and watt meters; B: the BLDC motor cut-away, "magnets inside".
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {C, DriftField, fontFaces} from '../kit';
import {Tik} from '../Tik';
import {Tag} from '../T001/art';
import {Bldc, Fan, Meter, Swirl} from './art';

const Bg: React.FC<{children: React.ReactNode; tint?: string}> = ({children, tint}) => (
  <AbsoluteFill style={{background: `radial-gradient(900px 600px at 40% 45%, ${tint ?? C.bg2}, ${C.bg})`, overflow: 'hidden'}}>
    <style>{fontFaces}</style><DriftField count={8} item={(_i, s) => <Swirl size={s} />} />{children}
  </AbsoluteFill>
);
const Txt: React.FC<{children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties}> = ({children, size, color = C.ink, style}) => (
  <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: size, color, letterSpacing: -3, lineHeight: 0.95, position: 'absolute', whiteSpace: 'nowrap', ...style}}>{children}</div>
);
const Mascot: React.FC<{x: number; y: number; s: number; pose: 'shock' | 'point'}> = ({x, y, s, pose}) => (
  <Freeze frame={20}><Tik x={x} y={y} scale={s} pose={pose} lookX={-1} cues={[]} withAudio={false} /></Freeze>
);
const Abs: React.FC<{x: number; y: number; children: React.ReactNode; r?: number}> = ({x, y, children, r = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${r}deg)`}}>{children}</div>
);

/** A: ordinary fan vs BLDC fan, the tags say 2x the price, the meters say far fewer watts. */
export const T005ThumbA: React.FC = () => (
  <Bg>
    <Abs x={40} y={150}><Fan size={300} spin={10} /></Abs>
    <Abs x={380} y={150}><Fan size={300} spin={40} /></Abs>
    <Abs x={70} y={60} r={-6}><Tag text="₹" w={150} color={C.muted} /></Abs>
    <Abs x={400} y={50} r={5}><Tag text="₹₹" w={200} /></Abs>
    <Abs x={50} y={470}><Meter w={75} size={250} color={C.cost} /></Abs>
    <Abs x={390} y={470}><Meter w={30} size={250} color={C.green} /></Abs>
    <Txt size={96} style={{left: 730, top: 110}}>2× PRICE</Txt>
    <Txt size={96} color={C.cost} style={{left: 730, top: 215}}>WORTH IT?</Txt>
    <Mascot x={1120} y={420} s={0.46} pose="point" />
  </Bg>
);

/** B: the BLDC motor turned inside out, magnets on the spinning shell. */
export const T005ThumbB: React.FC = () => (
  <Bg tint="#e3f2ff">
    <Abs x={50} y={60}><Bldc size={600} t={0.4} drive={1} sensor /></Abs>
    <Txt size={92} style={{left: 690, top: 120}}>THE FAN</Txt>
    <Txt size={92} style={{left: 690, top: 220}}>MOTOR</Txt>
    <Txt size={92} color={C.cost} style={{left: 690, top: 320}}>FLIPPED</Txt>
    <Txt size={42} color={C.muted} style={{left: 695, top: 430}}>same breeze, far fewer watts</Txt>
    <Mascot x={1150} y={395} s={0.34} pose="shock" />
  </Bg>
);
