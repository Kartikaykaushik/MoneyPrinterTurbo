// T009 thumbnails (1280x720 stills), Sunny theme + Tik, built to read at phone size.
// A: one LED bulb with a ₹310 tag crossed out and a ₹38 tag; B: the bulb exploded into parts, "what's inside a ₹38 bulb".
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {C, DriftField, fontFaces} from '../kit';
import {Tik} from '../Tik';
import {LedBulb, Ray, Tag} from './art';

const Bg: React.FC<{children: React.ReactNode; tint?: string}> = ({children, tint}) => (
  <AbsoluteFill style={{background: `radial-gradient(900px 600px at 40% 45%, ${tint ?? C.bg2}, ${C.bg})`, overflow: 'hidden'}}>
    <style>{fontFaces}</style><DriftField count={8} item={(_i, s) => <Ray size={s} />} />{children}
  </AbsoluteFill>
);
const Txt: React.FC<{children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties}> = ({children, size, color = C.ink, style}) => (
  <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: size, color, letterSpacing: -3, lineHeight: 0.95, position: 'absolute', whiteSpace: 'nowrap', ...style}}>{children}</div>
);
const Mascot: React.FC<{x: number; y: number; s: number; pose: 'shock' | 'point'}> = ({x, y, s, pose}) => (
  <Freeze frame={20}><Tik x={x} y={y} scale={s} pose={pose} lookX={-1} cues={[]} withAudio={false} /></Freeze>
);

/** A: the glowing bulb, ₹310 struck out, ₹38 big. */
export const T009ThumbA: React.FC = () => (
  <Bg>
    <div style={{position: 'absolute', left: 60, top: 60}}><LedBulb size={330} on={1} /></div>
    <div style={{position: 'absolute', left: 480, top: 70, transform: 'rotate(-6deg)'}}>
      <Tag text="₹310" w={330} color={C.muted} />
      <div style={{position: 'absolute', left: 10, top: 70, width: 320, height: 14, background: C.cost, transform: 'rotate(-12deg)', borderRadius: 7}} />
    </div>
    <div style={{position: 'absolute', left: 520, top: 290, transform: 'rotate(5deg)'}}><Tag text="₹38" w={400} color={C.green} /></div>
    <Txt size={74} style={{left: 500, top: 560}}>SAME BULB?</Txt>
    <Mascot x={1150} y={420} s={0.44} pose="shock" />
  </Bg>
);

/** B: the bulb pulled apart. */
export const T009ThumbB: React.FC = () => (
  <Bg tint="#eef4ff">
    <div style={{position: 'absolute', left: 120, top: 20}}><LedBulb size={225} explode={1} on={0.6} /></div>
    <Txt size={88} style={{left: 560, top: 140}}>WHAT'S IN</Txt>
    <Txt size={88} style={{left: 560, top: 240}}>A</Txt>
    <Txt size={88} color={C.green} style={{left: 640, top: 240}}>₹38</Txt>
    <Txt size={88} style={{left: 560, top: 340}}>BULB?</Txt>
    <Mascot x={1150} y={420} s={0.44} pose="point" />
  </Bg>
);

/** C: one huge lit bulb on near-black, one number. High contrast, bottom-right left clear for the duration badge. */
export const T009ThumbC: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(620px 620px at 27% 40%, #ffd23f 0%, #7a5a12 38%, #0e1220 78%)', overflow: 'hidden'}}>
    <style>{fontFaces}</style>
    <div style={{position: 'absolute', left: 130, top: 80}}><LedBulb size={390} on={1} /></div>
    <Txt size={290} color="#fff" style={{left: 610, top: 90, letterSpacing: -14}}>88%</Txt>
    <Txt size={128} color="#ffd23f" style={{left: 622, top: 375, letterSpacing: -5}}>CHEAPER</Txt>
  </AbsoluteFill>
);
