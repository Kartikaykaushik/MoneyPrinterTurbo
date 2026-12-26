// "C" thumbnails for the first five videos: one huge object, two short lines, a different strong colour each.
// The bottom-right corner stays clear for YouTube's duration badge. T022 and T009 have theirs in their own folders.
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Tub, fontFaces} from './kit';
import {Cutaway} from './T003/art';
import {Mango} from './T004/art';
import {BigPencil} from './T001/art';
import {Fan} from './T005/art';

const YELLOW = '#ffd23f';

const Shell: React.FC<{glow: string; base: string; art: React.ReactNode; top: string; bottom: string; topSize: number; bottomSize: number}> = ({
  glow, base, art, top, bottom, topSize, bottomSize,
}) => {
  const line: React.CSSProperties = {position: 'absolute', left: 640, fontFamily: 'Inter', fontWeight: 800, lineHeight: 0.95, whiteSpace: 'nowrap'};
  return (
    <AbsoluteFill style={{background: `radial-gradient(760px 640px at 26% 50%, ${glow}, ${base})`, overflow: 'hidden'}}>
      <style>{fontFaces}</style>
      <Freeze frame={20}>{art}</Freeze>
      <div style={{...line, top: 110, fontSize: topSize, letterSpacing: -topSize * 0.04, color: '#fff'}}>{top}</div>
      <div style={{...line, top: 110 + topSize * 1.05, fontSize: bottomSize, letterSpacing: -bottomSize * 0.04, color: YELLOW}}>{bottom}</div>
    </AbsoluteFill>
  );
};
const At: React.FC<{x: number; y: number; r?: number; children: React.ReactNode}> = ({x, y, r = 0, children}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${r}deg)`}}>{children}</div>
);

export const T002ThumbC: React.FC = () => (
  <Shell glow="#3f7bff" base="#0b1f66" top="WHY SO" bottom="PRICEY?" topSize={150} bottomSize={150} art={<At x={50} y={90}><Tub size={520} /></At>} />
);
export const T003ThumbC: React.FC = () => (
  <Shell glow="#ff9a3d" base="#a82a08" top="WHY NO" bottom="BOOM?" topSize={150} bottomSize={176} art={<At x={0} y={140}><Cutaway w={530} lift={26} jet={1} /></At>} />
);
export const T004ThumbC: React.FC = () => (
  <Shell glow="#1fae8f" base="#053a3a" top="WHY IS IT" bottom="ZAPPED?" topSize={124} bottomSize={134} art={<><At x={50} y={80}><Mango size={540} /></At><At x={330} y={0}><div style={{width: 70, height: 720, background: '#7dff9a', opacity: 0.6, boxShadow: '0 0 60px #7dff9a'}} /></At></>} />
);
export const T001ThumbC: React.FC = () => (
  <Shell glow="#9b5cff" base="#2e0f6b" top="HOW SO" bottom="CHEAP?" topSize={150} bottomSize={150} art={<At x={-30} y={250} r={-28}><BigPencil w={680} /></At>} />
);
export const T005ThumbC: React.FC = () => (
  <Shell glow="#27b4e8" base="#063a5c" top="2× PRICE" bottom="WORTH IT?" topSize={136} bottomSize={118} art={<At x={40} y={70}><Fan size={560} spin={10} /></At>} />
);
