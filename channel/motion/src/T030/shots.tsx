// T030 opening: hook and "what's ahead" as one run of 3D shots. Times come from the spoken phrases.
import React from 'react';
import * as THREE from 'three';
import {Easing} from 'remotion';
import {Gem} from '../three/Gem';
import {CamKey, Caustic, Glints, grain, mix, Pin, Print, ramp, rand, Stage, useT, V3} from '../three/Stage';
import {Box, BRASS, growth, Heap, INK, LAB, MINED, Pillar, Plasma, Plinth, Rock, Source, Sparks, STONE, Tag} from './art';
import {at, SECONDS} from './timing';

const T = {
  same: 0, tagA: at('3,700'), tagB: at('about 420'), pillars: at('Ten years ago'), old: at('the cheap one cost'), fall: at('In this video') - 0.42,
  earth: at('a stone from deep'), reactor: at('got a rival'), heap: at('Why the price of that rival'), drag: at('Why it dragged'), wheel: at('And what all of this'), end: SECONDS,
};
export type Shot = {from: number; el: React.FC};
const big: React.CSSProperties = {fontFamily: 'Inter', fontWeight: 800, letterSpacing: -4, whiteSpace: 'nowrap'};

// ---- 1. Two stones, two price tags ----
const Twins: React.FC = () => {
  const t = useT();
  const keys: CamKey[] = [
    {t: 0, pos: [-2.0, 2.75, 2.3], look: [-1.62, 1.42, 0], fov: 26},
    {t: 0.9, pos: [-1.7, 2.7, 3.0], look: [-1.5, 1.4, 0], fov: 28},
    {t: 2.3, pos: [0.4, 2.9, 7.8], look: [0, 1.62, 0], fov: 32, ease: Easing.inOut(Easing.cubic)},
    {t: T.pillars + 0.3, pos: [1.5, 2.45, 6.9], look: [0.1, 1.6, 0], fov: 31, ease: Easing.inOut(Easing.sin)},
  ];
  const stone = (x: number, k: number) => {
    const y = 1.5 + Math.sin(t * 1.5 + k) * 0.05, lit = t > (k ? T.tagB : T.tagA);
    return <React.Fragment key={k}>
      <Plinth position={[x, 0, 0]} r={1.12} h={0.52} color={STONE} />
      <Gem position={[x, y, 0]} rotation={[0.42, t * 0.55, 0.05]} scale={0.98} warm="#e6d5bd" cool="#e3ecf7" />
      <Caustic position={[x, 0.53, 0]} r={1.05} spin={t * 0.55} />
      <Glints center={[x, y + 0.2, 0]} r={0.95} seed={k} n={lit ? 6 : 4} />
    </React.Fragment>;
  };
  return <Stage keys={keys} bg={{inner: '#f5efe5', outer: '#bfae95'}} sun={[-4, 9, 4]}
    overlay={t > T.tagA && <Source>Average online price, 24 Dec 2026 · StoneAlgo</Source>}>
    <Tag on={T.tagA} at={[-1.62, 3.05, 0.2]} color={MINED} price="$3,710" small="FROM A MINE · 1 CARAT" />
    <Tag on={T.tagB} at={[1.62, 3.05, 0.2]} color={LAB} price="$423" small="FROM A LAB · 1 CARAT" />
    {stone(-1.62, 0)}{stone(1.62, 1)}
  </Stage>;
};

// ---- 2. Price as height: ten years, one pillar falls through the floor ----
const YEARS: [number, number, number][] = [[2016, 6538, 5450], [2018.9, 6325, 3675], [2020.9, 5850, 1943], [2022.9, 5605, 1425], [2025.1, 3895, 845], [2026.98, 3710, 423]];
const priceAt = (y: number) => {
  const i = Math.max(0, Math.min(YEARS.length - 2, YEARS.findLastIndex((r) => r[0] <= y))), a = YEARS[i], b = YEARS[i + 1];
  const p = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0])));
  return [mix(a[1], b[1], p), mix(a[2], b[2], p)];
};
const usd = (n: number) => '$' + Math.round(n).toLocaleString('en-US');
const Pillars: React.FC = () => {
  const t = useT(), stop = T.fall + 1.55;
  const year = ramp(t, T.fall, stop, 2016, 2026.98, Easing.inOut(Easing.quad));
  const [mined, lab] = priceAt(year), hM = mined / 1000, hL = lab / 1000;
  const shake = t > stop - 0.25 ? 0.1 * Math.exp(-7 * (t - stop + 0.25)) * Math.sin(t * 70) : 0;
  const keys: CamKey[] = [
    {t: T.pillars, pos: [-4.6, 7.2, 8.6], look: [-0.3, 6.2, 0], fov: 32},
    {t: T.old + 0.2, pos: [-0.6, 7.5, 9.6], look: [0, 6.0, 0], fov: 32},
    {t: T.fall, pos: [1.4, 7.3, 9.4], look: [0.2, 5.8, 0], fov: 32},
    {t: stop, pos: [3.6, 1.9 + shake, 10.6], look: [0.35, 1.75 + shake, 0], fov: 36, ease: Easing.inOut(Easing.cubic)},
    {t: T.earth + 0.4, pos: [3.0, 1.6, 9.6], look: [0.35, 1.8, 0], fov: 36},
  ];
  const stone = (x: number, h: number, k: number) => <>
    <Gem position={[x, h + 0.78 + (k ? 0.14 * Math.min(1, ramp(t, T.fall, T.fall + 0.6)) * (t < stop - 0.2 ? 1 : 0) : 0), 0]} rotation={[0.3, t * 0.7 + k, 0]} scale={0.74} warm="#cfdadd" cool="#eef4fa" />
    <Glints center={[x, h + 0.95, 0]} r={0.72} seed={k + 4} n={4} />
  </>;
  return <Stage keys={keys} bg={{inner: '#e8eef0', outer: '#93a9b3'}} sun={[-5, 13, 7]} reach={10}
    overlay={<Source>1-carat round · Zimnisky (2016–25), StoneAlgo (2026)</Source>}>
    <Print text={String(Math.floor(year))} size={3} position={[0.4, Math.max(3.2, hM * 0.5 + 3 - 2.2 * ramp(t, T.fall, stop)), -5]} color="#ffffff" opacity={0.75} spacing={-0.05} />
    <Print text={usd(mined)} size={0.36} position={[-1.5, hM - 0.5, 0.765]} />
    {hL > 0.95 ? <Print text={usd(lab)} size={0.36} position={[1.5, hL - 0.5, 0.765]} />
      : <Print text={usd(lab)} size={0.95 + 0.2 * Math.exp(-6 * Math.max(0, t - stop))} position={[3.75, 0.62, 0.3]} color={LAB} />}
    <Pillar x={-1.5} full={6.538} height={hM} color={MINED} light="#4d698a" />
    <Pillar x={1.5} full={5.45} height={hL} color={LAB} light="#c57f69" />
    {stone(-1.5, hM, 0)}{stone(1.5, hL, 1)}
  </Stage>;
};

// ---- 3. Deep in the Earth ----
const Earth: React.FC = () => {
  const t = useT(), a = T.earth;
  const keys: CamKey[] = [
    {t: a, pos: [1.7, 1.3, 7.4], look: [0, 0.1, 0], fov: 34},
    {t: T.reactor + 0.3, pos: [-0.5, 0.45, 3.5], look: [0, 0.05, 0], fov: 34, ease: Easing.out(Easing.quad)},
  ];
  const cols = ['#8a6b55', '#a07c5f', '#6f5444', '#b08a68'];
  return <Stage keys={keys} bg={{inner: '#f1c48c', outer: '#5f3d26'}} floor={null} sun={[3, 5, 6]}>
    {Array.from({length: 46}).map((_, i) => {
      const ang = i * 2.399, d = 1.55 + (i % 5) * 0.62 + rand(i) * 0.4, z = -2.6 + (i % 9) * 0.42;
      return <Rock key={i} seed={i} size={0.5 + rand(i, 2) * 0.55} color={cols[i % 4]} glow={0.05}
        position={[Math.cos(ang) * d * 1.45, Math.sin(ang) * d + 0.03 * Math.sin(t * 2 + i), Math.min(z, d * 0.9 - 0.8)]} />;
    })}
    <pointLight position={[0, 0, -1.4]} color="#ffc27a" intensity={26} distance={9} />
    <Gem cut="rough" position={[0, 0.02, 0]} rotation={[0.25, t * 0.8, 0.2]} scale={1.05} warm="#d9b48a" cool="#fff4e2" />
    <Glints center={[0, 0.1, 0.4]} r={0.8} n={5} seed={9} />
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
    <mesh position={[0, -0.22, 0]} castShadow receiveShadow><cylinderGeometry args={[2.35, 2.5, 0.5, 96]} /><meshStandardMaterial color="#b4b7be" metalness={0.95} roughness={0.42} roughnessMap={grain(6)} /></mesh>
    <mesh position={[0, 0.06, 0]} receiveShadow><cylinderGeometry args={[1.95, 1.95, 0.08, 96]} /><meshStandardMaterial color="#55575f" metalness={0.85} roughness={0.5} roughnessMap={grain(6)} /></mesh>
    {Array.from({length: 16}).map((_, i) => <mesh key={i} position={[Math.cos(i * Math.PI / 8) * 2.17, 0.05, Math.sin(i * Math.PI / 8) * 2.17]} castShadow><cylinderGeometry args={[0.07, 0.07, 0.09, 6]} /><meshStandardMaterial color="#eef0f7" metalness={0.9} roughness={0.25} /></mesh>)}
    {Array.from({length: 25}).map((_, i) => {
      const x = (i % 5) - 2, z = Math.floor(i / 5) - 2;
      if (Math.hypot(x, z) > 2.5) return null;
      const h = 0.12 + 0.62 * g * (0.86 + 0.14 * rand(i));
      return <Gem key={i} cut="tablet" position={[x * 0.62, 0.1 + 0.32 * 0.26 * h * 3.1, z * 0.62]} rotation={[0, 0, 0]} scale={[0.29, 0.26 * h * 3.1, 0.29]} warm="#c9b4dd" cool="#f4efff" />;
    })}
    <Plasma position={[0, 1.35, 0]} r={1.25} on={0.9} />
    {Array.from({length: 70}).map((_, i) => {
      const u = (t * (0.5 + rand(i) * 0.5) + rand(i, 1)) % 1, r = 1.6 * Math.sqrt(rand(i, 2)), q = rand(i, 3) * 6.28 + t * 0.5;
      return <mesh key={i} position={[Math.cos(q) * r, 1.5 - u * 1.2, Math.sin(q) * r]} scale={0.022}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#f3e4ff" toneMapped={false} /></mesh>;
    })}
  </Stage>;
};

// ---- 5. Too many ----
const Flood: React.FC = () => {
  const t = useT(), a = T.heap, b = T.drag;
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
const Drag: React.FC = () => {
  const t = useT(), a = T.drag, b = T.wheel;
  const u = Math.max(0, (t - a) / (b - a));
  const s = 2.75 * (u ** 1.7 + 0.018 * Math.sin(u * 34) * (1 - u)); // rope paid out: both stones move by the same amount
  const wheelX = 2.95, wheelY = 2.62, wr = 0.24, ropeY = wheelY + wr, dropX = wheelX + wr;
  const me: V3 = [-1.7 + s, ropeY, 0], lab: V3 = [dropX, 1.35 - s, 0];
  const keys: CamKey[] = [
    {t: a, pos: [-1.6, 4.1, 9.4], look: [0.55, 2.15, 0], fov: 33},
    {t: b + 0.2, pos: [3.2, 3.3, 9.6], look: [1.35, 1.35, 0], fov: 33, ease: Easing.inOut(Easing.sin)},
  ];
  const rope = (p: V3, q: V3) => {
    const v = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], d = Math.hypot(...v);
    const m = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...v).divideScalar(d));
    return <mesh position={[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]} quaternion={m} castShadow><cylinderGeometry args={[0.035, 0.035, d, 12]} /><meshStandardMaterial color="#efe6d4" roughness={0.8} /></mesh>;
  };
  const collar = (c: V3) => <mesh position={c} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.86, 0.05, 12, 64]} /><meshStandardMaterial color="#efe6d4" roughness={0.8} /></mesh>;
  return <Stage keys={keys} bg={{inner: '#e9edef', outer: '#98a8b3'}} floor={-6} sun={[-4, 10, 6]}>
    <Print text="mined" size={0.42} position={[me[0], 3.85, 0]} color={MINED} />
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
    <group rotation={[0, -t * 14, 0]}>
      <mesh position={[0, 0, 0]} castShadow receiveShadow><cylinderGeometry args={[3, 3, 0.3, 128]} /><meshStandardMaterial color="#8b8f95" metalness={0.95} roughness={0.5} roughnessMap={grain(8)} bumpMap={grain(8)} bumpScale={0.3} /></mesh>
      {Array.from({length: 5}).map((_, i) => <mesh key={i} position={[0, 0.152, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.9 + i * 0.44, 0.93 + i * 0.44, 128]} /><meshStandardMaterial color="#5f6369" metalness={0.9} roughness={0.45} /></mesh>)}
      <mesh position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.42, 0.5, 0.3, 6]} /><meshStandardMaterial color={BRASS} metalness={0.95} roughness={0.3} /></mesh>
    </group>
    <mesh position={[0, -0.33, 0]} castShadow receiveShadow><cylinderGeometry args={[3.3, 3.45, 0.34, 96]} /><meshStandardMaterial color={INK} roughness={0.5} /></mesh>
    <group position={[0.75, 0.68 + lower + buzz, 0.9]}>
      <Gem position={[0, 0, 0]} rotation={[0.12, 0.5, 0.72]} scale={0.6} warm="#d3d8cd" cool="#f3f7fa" />
      <group rotation={[0, 0, 0.72]}>
        <mesh position={[0, 0.42, 0]} castShadow><cylinderGeometry args={[0.2, 0.34, 0.36, 32]} /><meshStandardMaterial color={BRASS} metalness={0.95} roughness={0.28} /></mesh>
        <mesh position={[0, 1.0, 0]} castShadow><cylinderGeometry args={[0.1, 0.1, 1, 24]} /><meshStandardMaterial color="#eef1f6" metalness={0.9} roughness={0.22} /></mesh>
      </group>
      <Box size={[3.6, 0.26, 0.42]} position={[-2.65, 1.2, 0]} color={INK} r={0.1} rough={0.4} />
    </group>
    <Sparks from={[0.95, 0.22, 0.9]} start={touch} />
    <Glints center={[0.75, 0.8 + lower, 1.1]} r={0.55} n={5} seed={41} rate={1.3} />
  </Stage>;
};

export const SHOTS: Shot[] = [
  {from: T.same, el: Twins}, {from: T.pillars, el: Pillars}, {from: T.earth, el: Earth}, {from: T.reactor, el: Reactor},
  {from: T.heap, el: Flood}, {from: T.drag, el: Drag}, {from: T.wheel, el: Wheel},
];
/** Quiet effects under the voice. */
export const FX = [
  {t: T.tagA, file: 'sfx/pop.mp3', vol: 0.3}, {t: T.tagB, file: 'sfx/pop.mp3', vol: 0.3},
  {t: T.fall + 1.42, file: 'sfx/thud.mp3', vol: 0.32}, {t: T.wheel + 0.9, file: 'sfx/ding.mp3', vol: 0.16},
  ...[T.pillars, T.earth, T.reactor, T.heap, T.drag, T.wheel].map((t) => ({t: t - 0.08, file: 'sfx/whoosh.mp3', vol: 0.2})),
];
