// T030 thumbnails: three different ideas, not three layouts of one, so a test in Studio can tell us something.
// Rendered at 1920x1080 and scaled to 1280x720. The bottom-right corner stays clear for YouTube's duration badge.
import React from 'react';
import {Freeze} from 'remotion';
import * as THREE from 'three';
import {fontFaces} from '../kit';
import {Gem} from '../three/Gem';
import {Halo} from '../three/Props';
import {Glint, Print, Stage} from '../three/Stage';
import {Box, LAB, MINED} from './art';
import {Chamber} from './sets';

const Txt: React.FC<{children: React.ReactNode; size: number; color?: string; style: React.CSSProperties}> = ({children, size, color = '#fff', style}) =>
  <div style={{position: 'absolute', fontFamily: 'Inter', fontWeight: 800, fontSize: size, letterSpacing: -size * 0.045, lineHeight: 0.95, whiteSpace: 'nowrap', color, ...style}}>{children}</div>;

/** Starburst sale sticker. */
const Sticker: React.FC<{x: number; y: number; r: number; children: React.ReactNode}> = ({x, y, r, children}) => {
  const n = 22, pts = Array.from({length: n * 2}).map((_, i) => { const a = i * Math.PI / n, q = i % 2 ? r * 0.9 : r; return `${r + q * Math.cos(a)},${r + q * Math.sin(a)}`; }).join(' ');
  return <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, transform: 'rotate(-10deg)', filter: 'drop-shadow(0 22px 26px rgba(0,0,0,.5))'}}>
    <svg width={2 * r} height={2 * r} style={{position: 'absolute'}}><polygon points={pts} fill="#ffd23f" /><circle cx={r} cy={r} r={r * 0.8} fill="none" stroke="#1b1a1f" strokeWidth={r * 0.022} /></svg>
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div></div>;
};

/** A: a diamond with a clearance sticker. $5,450 (2016) to $423 (Dec 2026) is a fall of 92% (claim C21). */
export const T030ThumbA: React.FC = () => <Freeze frame={60}><Stage bg={{inner: '#2f6f9e', outer: '#071a2b', center: [0.36, 0.52]}} floor={null} lens={0.001} sun={[-4, 8, 5]} keys={[{t: 0, pos: [0.95, 1.0, 6.4], look: [0.95, 0, 0], fov: 32}]}
  overlay={<><style>{fontFaces}</style><Sticker x={1400} y={500} r={430}><Txt size={232} color="#1b1a1f" style={{position: 'relative'}}>−92%</Txt></Sticker></>}>
  <Gem position={[-0.25, 0.15, 0]} rotation={[0.16, 0.3, -0.1]} scale={1.85} warm="#cfdbe6" cool="#f4faff" gain={1.35} fire={0.1} /><Glint position={[-1.15, 1.0, 1]} size={2} on={1} /><Glint position={[0.35, 0.72, 1]} size={1.1} on={0.9} />
</Stage></Freeze>;

/** B: two identical stones, two prices, and the two words that start the argument. */
export const T030ThumbB: React.FC = () => <Freeze frame={240}><Stage bg={{inner: '#fff6e6', outer: '#d9b07a', center: [0.5, 0.5]}} floor={null} lens={0.001} sun={[-4, 8, 5]} keys={[{t: 0, pos: [0, 0.75, 7.0], look: [0, 0.4, 0], fov: 36}]}
  overlay={<><style>{fontFaces}</style><div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 262, background: '#17181d'}} /><Txt size={238} color="#ffd23f" style={{left: 90, bottom: 22}}>BOTH REAL</Txt></>}>
  {([[-1.75, MINED, '$3,710'], [1.75, LAB, '$423']] as const).map(([x, c, p]) => <React.Fragment key={p}>
    <Gem position={[x, 0.55, 0]} rotation={[0.14, 0.3, 0]} scale={1.28} warm="#e2d3bb" cool="#eaf3fc" gain={1.2} fire={0.1} /><Glint position={[x * 0.92 - 0.55, 1.05, 1]} size={1.4} on={1} />
    <group position={[x, 1.95, 0.3]}><Box size={[3.1, 1.02, 0.08]} color={c} r={0.07} rough={0.85} /><Print text={p} size={0.84} position={[0, 0.03, 0.06]} /></group>
  </React.Fragment>)}
</Stage></Freeze>;

/** C: the machine, and what comes out of it. */
export const T030ThumbC: React.FC = () => <Freeze frame={60}><Stage bg={{inner: '#4a2a78', outer: '#08060f', center: [0.3, 0.5]}} lens={0.001} sun={[-6, 7, 5]} sunPower={1.3} sky={0.6} env={0.34} keys={[{t: 0, pos: [1.55, 1.9, 7.4], look: [1.5, 1.72, 0], fov: 32}]}
  overlay={<><style>{fontFaces}</style><Txt size={196} style={{left: 900, top: 110}}>IT MAKES</Txt><Txt size={181} color="#ffd23f" style={{left: 900, top: 300}}>DIAMONDS</Txt></>}>
  <group position={[-0.55, 0, -0.6]} rotation={[0, 0.16, 0]}><Chamber heat={1} purple={1} /><Halo position={[0, 1.65, 1.9]} size={4.6} color="#b45cff" on={0.55} /></group>
  <pointLight position={[0.4, 1.7, 2.6]} color={new THREE.Color('#c77bff')} intensity={30} distance={9} />
  <Gem position={[2.25, 0.98, 1.0]} rotation={[0.2, 0.3, -0.12]} scale={1.2} warm="#d9c6ee" cool="#fbf6ff" gain={1.35} fire={0.1} /><Glint position={[1.7, 1.5, 2.0]} size={1.6} on={1} />
</Stage></Freeze>;
