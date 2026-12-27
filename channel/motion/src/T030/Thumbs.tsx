// T030 thumbnails: one huge real 3D stone, few words. Rendered at 1920x1080 and scaled to 1280x720.
// The bottom-right corner stays clear for YouTube's duration badge.
import React from 'react';
import {Freeze} from 'remotion';
import {fontFaces} from '../kit';
import {Gem} from '../three/Gem';
import {Glint, Print, Stage} from '../three/Stage';
import {Box, LAB, MINED} from './art';

const Txt: React.FC<{children: React.ReactNode; size: number; color?: string; style: React.CSSProperties}> = ({children, size, color = '#fff', style}) =>
  <div style={{position: 'absolute', fontFamily: 'Inter', fontWeight: 800, fontSize: size, letterSpacing: -size * 0.045, lineHeight: 0.95, whiteSpace: 'nowrap', color, ...style}}>{children}</div>;

/** A: one giant stone on deep blue, and what happened to its price. */
export const T030ThumbA: React.FC = () => <Freeze frame={60}><Stage bg={{inner: '#4f86a8', outer: '#0f2a40', center: [0.26, 0.52]}} floor={null} lens={0.001} sun={[-4, 8, 5]} keys={[{t: 0, pos: [2.0, 1.0, 6.6], look: [2.0, 0, 0], fov: 32}]}
  overlay={<><style>{fontFaces}</style><Txt size={190} color="#d5e4ee" style={{left: 1010, top: 190}}>$5,450<div style={{position: 'absolute', left: -20, right: -20, top: 82, height: 24, borderRadius: 12, background: LAB, transform: 'rotate(-7deg)'}} /></Txt><Txt size={345} color="#ffd98a" style={{left: 1000, top: 430}}>$423</Txt></>}>
  <Gem position={[0.22, 0.1, 0]} rotation={[0.1, 0.3, -0.1]} scale={1.6} warm="#f3e2c8" cool="#eaf5ff" gain={1.15} fire={0.08} /><Glint position={[-0.6, 0.72, 1]} size={1.6} on={1} /><Glint position={[1.05, 0.3, 1]} size={1} on={0.9} />
</Stage></Freeze>;

/** B: two identical stones, two very different price tags. */
export const T030ThumbB: React.FC = () => <Freeze frame={240}><Stage bg={{inner: '#fbf3e6', outer: '#d3b48c', center: [0.5, 0.55]}} floor={null} lens={0.001} sun={[-4, 8, 5]} keys={[{t: 0, pos: [0, 1.0, 7.0], look: [0, 0.75, 0], fov: 32}]}>
  {[[-1.75, MINED, '$3,710'], [1.75, LAB, '$423']].map(([x, c, p]) => <React.Fragment key={p}>
    <Gem position={[x as number, 0.05, 0]} rotation={[0.1, 0.3, 0]} scale={1.42} warm="#ecd9bd" cool="#e3eefa" gain={1.05} fire={0.08} /><Glint position={[(x as number) - 0.6, 0.7, 1]} size={1.4} on={1} />
    <group position={[x as number, 1.98, 0.3]}><Box size={[3.0, 1.15, 0.08]} color="#fbf8f2" r={0.05} rough={0.85} /><Box size={[3.0, 0.16, 0.09]} position={[0, -0.5, 0]} color={c as string} r={0.03} /><Print text={p as string} size={0.84} position={[0, 0.06, 0.06]} color={c as string} /></group>
  </React.Fragment>)}
</Stage></Freeze>;
