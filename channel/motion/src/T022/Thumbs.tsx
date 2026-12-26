// T022 thumbnails (1280x720 stills), Sunny theme + Tik, built to read at phone size.
// A: towers carrying power to a socket, "765,000 volts"; B: a row of houses gone dark, "600 million in the dark".
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {C, DriftField, fontFaces} from '../kit';
import {Tik} from '../Tik';
import {HEAT, SPARK, Socket, Spark, Tower} from './art';

const Bg: React.FC<{children: React.ReactNode; tint?: string; base?: string}> = ({children, tint, base}) => (
  <AbsoluteFill style={{background: `radial-gradient(900px 600px at 40% 45%, ${tint ?? C.bg2}, ${base ?? C.bg})`, overflow: 'hidden'}}>
    <style>{fontFaces}</style><DriftField count={8} item={(_i, s) => <Spark size={s} />} />{children}
  </AbsoluteFill>
);
const Txt: React.FC<{children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties}> = ({children, size, color = C.ink, style}) => (
  <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: size, color, letterSpacing: -3, lineHeight: 0.95, position: 'absolute', whiteSpace: 'nowrap', ...style}}>{children}</div>
);
const Mascot: React.FC<{x: number; y: number; s: number; pose: 'shock' | 'point'}> = ({x, y, s, pose}) => (
  <Freeze frame={20}><Tik x={x} y={y} scale={s} pose={pose} lookX={-1} cues={[]} withAudio={false} /></Freeze>
);

/** A: two towers with a glowing line ending in a plug socket. */
export const T022ThumbA: React.FC = () => (
  <Bg>
    <div style={{position: 'absolute', left: 40, top: 250}}><Tower h={420} /></div>
    <div style={{position: 'absolute', left: 330, top: 250}}><Tower h={420} /></div>
    <div style={{position: 'absolute', left: 130, top: 290, width: 560, height: 10, background: SPARK, boxShadow: `0 0 30px ${SPARK}`, borderRadius: 5}} />
    <div style={{position: 'absolute', left: 500, top: 430}}><Socket size={240} k={1} on /></div>
    <Txt size={110} color={C.cost} style={{left: 40, top: 60}}>765,000 V</Txt>
    <Txt size={70} style={{left: 790, top: 190}}>ON THE WAY</Txt>
    <Txt size={70} style={{left: 790, top: 270}}>TO YOUR</Txt>
    <Txt size={70} color={C.cost} style={{left: 790, top: 350}}>PLUG</Txt>
    <Mascot x={1140} y={420} s={0.44} pose="point" />
  </Bg>
);

/** B: a street of houses, almost all dark. */
export const T022ThumbB: React.FC = () => (
  <Bg tint="#3a4256" base="#1d2235">
    <div style={{position: 'absolute', left: 40, top: 420, display: 'flex', gap: 12}}>
      {Array.from({length: 9}, (_, i) => (
        <svg key={i} width={120} height={240} viewBox="0 0 90 180">
          <rect x={5} y={20 + (i % 3) * 18} width={80} height={160 - (i % 3) * 18} fill="#5b6475" stroke="#0e1220" strokeWidth={4} />
          {[0, 1, 2].map((r) => [0, 1].map((c) => (
            <rect key={`${r}${c}`} x={18 + c * 32} y={44 + (i % 3) * 18 + r * 38} width={22} height={24} fill={i === 6 && r === 0 ? SPARK : '#2b3242'} stroke="#0e1220" strokeWidth={2} />
          )))}
        </svg>
      ))}
    </div>
    <Txt size={120} color="#fff" style={{left: 50, top: 60}}>600 MILLION</Txt>
    <Txt size={120} color={HEAT} style={{left: 50, top: 180}}>IN THE DARK</Txt>
    <Txt size={46} color="#c9d1e3" style={{left: 56, top: 318}}>one overloaded line, 2012</Txt>
    <Mascot x={1160} y={420} s={0.44} pose="shock" />
  </Bg>
);

/** C: one huge dead socket on red, two words. High contrast, bottom-right left clear for YouTube's duration badge. */
export const T022ThumbC: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(900px 700px at 26% 50%, #ff4b3e, #8f0f1c)', overflow: 'hidden'}}>
    <style>{fontFaces}</style>
    <div style={{position: 'absolute', left: 40, top: 70}}><Socket size={560} k={0} on={false} /></div>
    <Txt size={218} color={SPARK} style={{left: 610, top: 60, letterSpacing: -10}}>600M</Txt>
    <Txt size={116} color="#fff" style={{left: 618, top: 290, letterSpacing: -5}}>PEOPLE</Txt>
    <Txt size={116} color="#fff" style={{left: 618, top: 410, letterSpacing: -5}}>NO POWER</Txt>
  </AbsoluteFill>
);
