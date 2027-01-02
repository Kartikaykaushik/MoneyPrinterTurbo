// T030 opening: the crash, the machine and "what's ahead", ten shots in about 25 seconds. Times come from the spoken phrases.
import React from 'react';
import * as THREE from 'three';
import {Easing} from 'remotion';
import {Gem} from '../three/Gem';
import {Halo} from '../three/Props';
import {CamKey, Caustic, Glint, Glints, mix, Pin, Print, ramp, rand, Stage, useT, V3} from '../three/Stage';
import {Arm, Bed, Box, BRASS, growth, Heap, INK, LAB, Lap, MINED, Pillar, Plasma, Plinth, Source, Sparks} from './art';
import {Chamber, Pit} from './sets';
import {at} from './timing';

const T = {
  real: 0, ten: at('Ten years ago'), cost: at('one like it cost'), watch: at('Now watch'), low: at('about 420'), fine: at('Nothing is wrong'), nobody: at('Nobody found a giant'), machine: at('A machine did this'),
  drag: at("And that machine didn't stop"), pull: at('It helped pull down'), reactor: at('In this video'), heap: at('why it kept running'), wheel: at('and which city'), end: at('a quick test') - 0.35,
};
export type Shot = {from: number; el: React.FC};
const big: React.CSSProperties = {fontFamily: 'Inter', fontWeight: 800, letterSpacing: -4, whiteSpace: 'nowrap'};

const usd = (n: number) => '$' + Math.round(n).toLocaleString('en-US');

const DragClose: React.FC = () => <Drag close />;

// ---- 1. We start inside the stone ----
const Inside: React.FC = () => {
  const t = useT();
  const keys: CamKey[] = [
    {t: 0, pos: [0.5, 0.95, 1.5], look: [0, 0.1, 0], fov: 40},
    {t: 0.45, pos: [0.1, 0.9, 2.5], look: [0, 0.05, 0], fov: 36, ease: Easing.out(Easing.quad)},
    {t: T.ten + 0.1, pos: [-1.1, 0.8, 5.2], look: [0, 0, 0], fov: 32, ease: Easing.inOut(Easing.cubic)},
  ];
  return <Stage keys={keys} bg={{inner: '#4b6f88', outer: '#101c28'}} floor={null} sun={[-4, 7, 5]} lens={0.006}>
    <Gem position={[0, 0, 0]} rotation={[0.35, 0.4 + t * 1.1, 0.08]} scale={1.35} warm="#d8c3a2" cool="#eef6ff" gain={1.15} fire={0.07} />
    <Glints center={[0, 0.2, 0.3]} r={1.25} n={9} seed={2} rate={1.5} />
    <Glint position={[0.35, 0.55, 1.1]} size={3.4} on={Math.exp(-5 * Math.abs(t - T.ten + 0.45))} />
  </Stage>;
};

/** Pieces of the tower thrown out when it hits the floor. */
const Burst: React.FC<{at: V3; start: number; n?: number}> = ({at: c, start, n = 90}) => {
  const t = useT() - start;
  if (t < 0) return null;
  return <>{Array.from({length: n}).map((_, i) => {
    const a = rand(i) * Math.PI * 2, v = 2.2 + rand(i, 1) * 5.5, up = 2 + rand(i, 2) * 5.5, s = 0.05 + rand(i, 3) ** 2 * 0.19, slow = (1 - Math.exp(-2.2 * t)) / 2.2;
    let y = up * t - 7 * t * t; if (y < 0) y = 0; // pieces come to rest on the floor
    const turn = y > 0 ? t * (3 + rand(i, 4) * 9) : (up / 7) * (3 + rand(i, 4) * 9);
    return <Box key={i} size={[s, s * 0.8, s * 1.1]} r={0.01} position={[c[0] + Math.cos(a) * (0.75 + v * slow), c[1] + s * 0.5 + y, c[2] + Math.sin(a) * (0.75 + v * slow)]} rotation={[turn, a + turn, 0]} color={i % 2 ? LAB : '#c57f69'} />;
  })}</>;
};

// ---- 2. The tower: $5,450 high, and the drop ----
const LOW = 0.423, TOP = 5.45, CRASH = 0.75; // the fall takes three quarters of a second and lands on "about 420"
const Tower: React.FC = () => {
  const t = useT(), land = T.low - 0.05, go = land - CRASH;
  const p = Math.min(1, Math.max(0, (t - go) / CRASH)) ** 2, h = mix(TOP, LOW, p);
  const tremble = t > T.watch && t < go ? 0.018 * ramp(t, T.watch, go) * Math.sin(t * 90) : 0;
  const shake = t > land ? 0.2 * Math.exp(-7 * (t - land)) * Math.sin((t - land) * 75) : 0;
  const up = t > land ? 0.95 * Math.exp(-2.6 * (t - land)) * Math.abs(Math.sin((t - land) * 5.2)) : p * 0.5; // the stone lags, then bounces
  const keys: CamKey[] = [
    {t: T.ten, pos: [2.3, 0.5, 5.2], look: [0, 1.6, 0], fov: 38},
    {t: T.cost + 0.9, pos: [-1.7, 5.3, 6.9], look: [0.1, 5.1, 0], fov: 34, ease: Easing.inOut(Easing.cubic)},
    {t: T.watch, pos: [-1.1, 5.9, 5.6], look: [0.1, 5.35, 0], fov: 32},
    {t: go + 0.06, pos: [-0.9, 5.9, 5.3], look: [0.1, 5.35, 0], fov: 31},
    {t: land, pos: [0.3, 1.8 + shake, 7.9], look: [0.8, 0.95 + shake, 0], fov: 36, ease: Easing.in(Easing.quad)},
    {t: T.fine + 0.2, pos: [0.9, 1.7 + shake, 7.1], look: [0.85, 0.95 + shake, 0], fov: 35},
  ];
  return <Stage keys={keys} bg={{inner: '#efe7dc', outer: '#a9967e'}} sun={[-5, 12, 7]} reach={9}
    overlay={<Source>1-carat lab-grown round · 2016: Zimnisky · 24 Dec 2026: StoneAlgo</Source>}>
    <group position={[tremble, 0, 0]}><Pillar x={0} full={TOP} height={h} color={LAB} light="#c57f69" w={1.7} />
      {h > 1.1 && <Print text={usd(mix(5450, 423, p))} size={0.44} position={[0, h - 0.52, 0.86]} />}</group>
    {t >= land && <Print text="$423" size={1.15 + 0.5 * Math.exp(-9 * (t - land))} position={[2.55, 0.98, 0.4]} color={LAB} />}
    <Gem position={[tremble, h + 0.82 + up, 0]} rotation={[0.3 + (t > go ? Math.min(t - go, 1.3) * 0.5 * Math.sin(t * 9) : 0), t * 0.9, 0]} scale={0.82} warm="#e0cdb2" cool="#eef4fa" />
    <Glints center={[0, h + 1.0 + up, 0]} r={0.8} seed={4} n={5} />
    <Burst at={[0, 0, 0]} start={land} />
  </Stage>;
};

// ---- 3. Nothing is wrong with it ----
const Perfect: React.FC = () => {
  const t = useT(), a = T.fine, b = T.nobody;
  const keys: CamKey[] = [
    {t: a, pos: [-2.3, 1.9, 2.6], look: [0, 1.1, 0], fov: 32},
    {t: b + 0.2, pos: [2.4, 1.5, 2.9], look: [0, 1.15, 0], fov: 32, ease: Easing.inOut(Easing.sin)},
  ];
  return <Stage keys={keys} bg={{inner: '#efe7dc', outer: '#a9967e'}} sun={[-4, 9, 4]}>
    <Plinth position={[0, 0, 0]} r={1.15} h={0.35} color={LAB} /><Caustic position={[0, 0.36, 0]} r={1.1} spin={t * 0.9} />
    <Gem position={[0, 1.2, 0]} rotation={[0.35, t * 0.9, 0.05]} scale={0.9} warm="#e6d5bd" cool="#e3ecf7" /><Glints center={[0, 1.35, 0.2]} r={0.9} n={9} seed={6} rate={1.4} />
  </Stage>;
};

// ---- 4. No new mine ----
const Mine: React.FC = () => <Stage bg={{inner: '#efe7da', outer: '#b7a68d'}} floor={null} sun={[-9, 9, 5]} reach={13}
  keys={[{t: T.nobody, pos: [-4.5, 3.4, 7.2], look: [0, -2.4, 0], fov: 36}, {t: T.machine + 0.2, pos: [1.5, 10.5, 12.5], look: [0, -2.2, 0], fov: 36, ease: Easing.inOut(Easing.cubic)}]}><Pit /></Stage>;

// ---- 5. The machine ----
const Machine: React.FC = () => {
  const t = useT(), a = T.machine, on = t < a + 0.3 ? 0 : t < a + 0.42 ? 0.9 : t < a + 0.55 ? 0.15 : ramp(t, a + 0.55, a + 0.85, 0.15, 1);
  const keys: CamKey[] = [
    {t: a, pos: [-2.8, 1.1, 9.4], look: [0.1, 2.3, 0], fov: 34},
    {t: a + 0.6, pos: [-2.3, 1.2, 8.8], look: [0.1, 2.25, 0], fov: 34},
    {t: T.drag + 0.1, pos: [0.0, 1.75, 4.2], look: [0, 1.68, 0], fov: 32, ease: Easing.in(Easing.cubic)},
  ];
  return <Stage keys={keys} bg={{inner: '#3b3650', outer: '#0e0d14'}} sun={[-7, 6, 3]} sunPower={0.5} sky={0.25} env={0.16}>
    <Chamber heat={on} purple={1} /><Halo position={[0, 1.65, -2.2]} size={13 * on} color="#8a3fe0" on={0.45 * on} />
    <pointLight position={[0, 1.7, 3]} color="#c77bff" intensity={34 * on} distance={12} />
  </Stage>;
};

// ---- 4. The reactor: weeks, not a billion years ----
const Reactor: React.FC = () => {
  const t = useT(), a = T.reactor, b = T.heap, g = growth(t, a + 0.35, b - 0.15);
  const keys: CamKey[] = [
    {t: a, pos: [-3.4, 3.7, 6.2], look: [0, 0.75, 0], fov: 33},
    {t: b + 0.3, pos: [2.5, 1.75, 4.5], look: [0, 0.62, 0], fov: 33, ease: Easing.out(Easing.quad)},
  ];
  return <Stage keys={keys} bg={{inner: '#8a849c', outer: '#34313f'}} floor={-0.5} sun={[-3, 8, 4]}
    overlay={<div style={{...big, position: 'absolute', left: 110, top: 80, fontSize: 96, letterSpacing: -3, color: '#fff'}}>Day {Math.max(1, Math.round(g * 45))}</div>}>
    <Bed grow={(k) => 0.12 + 0.62 * g * (0.86 + 0.14 * rand(k))} />
    <Plasma position={[0, 1.35, 0]} r={1.25} on={0.9} />
    {Array.from({length: 70}).map((_, i) => {
      const u = (t * (0.5 + rand(i) * 0.5) + rand(i, 1)) % 1, r = 1.6 * Math.sqrt(rand(i, 2)), q = rand(i, 3) * 6.28 + t * 0.5;
      return <mesh key={i} position={[Math.cos(q) * r, 1.5 - u * 1.2, Math.sin(q) * r]} scale={0.022}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#f3e4ff" toneMapped={false} /></mesh>;
    })}
  </Stage>;
};

// ---- 5. Too many ----
const Flood: React.FC = () => {
  const t = useT(), a = T.heap, b = T.wheel;
  const keys: CamKey[] = [
    {t: a, pos: [-2.6, 1.0, 6.6], look: [0, 1.1, 0], fov: 36},
    {t: b + 0.3, pos: [1.6, 3.1, 8.0], look: [0, 1.05, 0], fov: 36, ease: Easing.out(Easing.quad)},
  ];
  const left = b - a, price = Math.max(423, 5450 * Math.exp(-2.55 * ramp(t, a + 0.1, b - 0.35, 0, 1, (x) => x)));
  return <Stage keys={keys} bg={{inner: '#f3ede4', outer: '#b9a893'}} sun={[-4, 10, 5]}
    overlay={<Pin keys={keys} at={[0, 2.85, -2.5]} size={11}><div style={{...big, fontSize: 190, letterSpacing: -8, color: LAB, fontVariantNumeric: 'tabular-nums'}}>{usd(price)}</div></Pin>}>
    <Heap start={a - 1.1} gap={(left + 0.7) / 150} count={150} />
    <Glints center={[0, 0.65, 0.9]} r={1.7} n={12} seed={21} rate={1.5} />
  </Stage>;
};

// ---- 6. One stone drags the other to the edge ----
const Drag: React.FC<{close?: boolean}> = ({close}) => {
  const t = useT(), a = T.drag, b = T.reactor;
  const u = Math.max(0, (t - a) / (b - a));
  const s = 2.75 * (u ** 1.7 + 0.018 * Math.sin(u * 34) * (1 - u)); // rope paid out: both stones move by the same amount
  const wheelX = 2.95, wheelY = 2.62, wr = 0.24, ropeY = wheelY + wr, dropX = wheelX + wr;
  const me: V3 = [-1.7 + s, ropeY, 0], lab: V3 = [dropX, 1.35 - s, 0];
  const keys: CamKey[] = close ? [ // the falling stone from below, then the pair it is tied to
    {t: a, pos: [6.3, -0.9, 5.2], look: [3.0, 1.35, 0], fov: 32},
    {t: T.pull + 0.2, pos: [5.0, -0.5, 5.9], look: [3.0, 1.15, 0], fov: 32},
  ] : [
    {t: T.pull, pos: [-3.4, 4.6, 8.0], look: [0.6, 1.9, 0], fov: 35},
    {t: b + 0.2, pos: [3.4, 3.0, 11], look: [1.3, 0.95, 0], fov: 35, ease: Easing.inOut(Easing.sin)},
  ];
  const rope = (p: V3, q: V3) => {
    const v = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], d = Math.hypot(...v);
    const m = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...v).divideScalar(d));
    return <mesh position={[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]} quaternion={m} castShadow><cylinderGeometry args={[0.035, 0.035, d, 12]} /><meshStandardMaterial color="#efe6d4" roughness={0.8} /></mesh>;
  };
  const collar = (c: V3) => <mesh position={c} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.86, 0.05, 12, 64]} /><meshStandardMaterial color="#efe6d4" roughness={0.8} /></mesh>;
  return <Stage keys={keys} bg={{inner: '#e9edef', outer: '#98a8b3'}} floor={-6} sun={[-4, 10, 6]}>
    {!close && <Print text="mined" size={0.42} position={[me[0], 3.85, 0]} color={MINED} />}
    <Print text="lab" size={0.42} position={[lab[0] + 1.45, lab[1], 0]} color={LAB} />
    <Box size={[9, 8, 3.2]} position={[-2.35, -1.96, 0]} r={0.12} color="#d9cdbb" rough={0.8} bump={1.2} />
    <Box size={[1.1, 0.16, 0.5]} position={[2.6, 2.1, 0]} r={0.05} color={INK} />
    <Box size={[0.14, 0.6, 0.12]} position={[wheelX, 2.38, -0.2]} r={0.04} color={INK} /><Box size={[0.14, 0.6, 0.12]} position={[wheelX, 2.38, 0.2]} r={0.04} color={INK} />
    <group position={[wheelX, wheelY, 0]} rotation={[0, 0, -s / wr]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[wr, wr, 0.2, 40]} /><meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.35} /></mesh>
      {[0, 1, 2].map((i) => <Box key={i} size={[wr * 1.7, 0.06, 0.24]} rotation={[0, 0, i * Math.PI / 3]} color={INK} r={0.02} />)}
    </group>
    {rope([me[0] + 0.88, ropeY, 0], [wheelX, ropeY, 0])}{rope([dropX, wheelY, 0], [dropX, lab[1] + 0.95, 0])}
    {[[0.86, 0], [-0.86, 0], [0, 0.86]].map(([x, z], i) => <React.Fragment key={i}>{rope([dropX, lab[1] + 0.95, 0], [dropX + x, lab[1], z])}</React.Fragment>)}
    {collar(me)}{collar(lab)}
    <Gem position={me} rotation={[0, 0.6, 0]} scale={0.86} warm="#e2d6c4" cool="#eaf1f8" />
    <Gem position={lab} rotation={[0, t * 0.8, 0]} scale={0.86} warm="#c4d0da" cool="#f4f8fc" />
    <Glints center={[me[0], 3.05, 0.2]} r={0.8} n={4} seed={31} /><Glints center={[lab[0], lab[1] + 0.2, 0.2]} r={0.8} n={4} seed={33} />
  </Stage>;
};

// ---- 7. The polishing wheel ----
const Wheel: React.FC = () => {
  const t = useT(), a = T.wheel, touch = a + 0.9, b = T.end;
  const lower = ramp(t, a, touch, 0.9, 0, Easing.in(Easing.quad)), buzz = t > touch ? 0.006 * Math.sin(t * 160) : 0;
  const mid = (touch + b) / 2;
  const keys: CamKey[] = [
    {t: a, pos: [-4.4, 3.3, 6.4], look: [0.3, 0.7, 0.4], fov: 32},
    {t: touch + 0.2, pos: [-1.6, 1.75, 4.6], look: [0.55, 0.62, 0.5], fov: 32},
    {t: mid + 0.6, pos: [2.3, 1.35, 4.4], look: [0.8, 0.62, 0.5], fov: 32},
    {t: b, pos: [3.6, 3.6, 7.2], look: [0.3, 0.6, 0], fov: 34},
  ];
  return <Stage keys={keys} bg={{inner: '#ebece6', outer: '#98a294'}} sun={[-4, 9, 5]} floor={-0.5}>
    <Lap spin={-t * 14} />
    <Arm position={[0.75, 0.68 + lower + buzz, 0.9]} />
    <Sparks from={[0.95, 0.22, 0.9]} start={touch} />
    <Glints center={[0.75, 0.8 + lower, 1.1]} r={0.55} n={5} seed={41} rate={1.3} />
  </Stage>;
};

export const SHOTS: Shot[] = [
  {from: T.real, el: Inside}, {from: T.ten, el: Tower}, {from: T.fine, el: Perfect}, {from: T.nobody, el: Mine}, {from: T.machine, el: Machine},
  {from: T.drag, el: DragClose}, {from: T.pull, el: Drag}, {from: T.reactor, el: Reactor}, {from: T.heap, el: Flood}, {from: T.wheel, el: Wheel},
];
/** Effects under the voice. The crash has the loudest one, in the gap the script leaves for it. */
export const FX = [
  {t: T.ten - 0.45, file: 'sfx/ding.mp3', vol: 0.2}, {t: T.low - 0.05, file: 'sfx/thud.mp3', vol: 0.6}, {t: T.machine + 0.3, file: 'sfx/pop.mp3', vol: 0.3}, {t: T.wheel + 0.9, file: 'sfx/ding.mp3', vol: 0.16},
  ...[T.ten, T.low - 0.8, T.nobody, T.drag, T.pull, T.reactor, T.heap, T.wheel].map((t) => ({t: t - 0.08, file: 'sfx/whoosh.mp3', vol: 0.2})),
];
