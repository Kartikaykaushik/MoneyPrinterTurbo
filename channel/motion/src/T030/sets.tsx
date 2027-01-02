// Sets for the body of the diamond video. Each takes its own times, so one set can serve several shots.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Gem} from '../three/Gem';
import {Beam, between, Cyl, Gems, glass, Halo, Item, Many, Ring, Rods, SHAPES, useMat} from '../three/Props';
import {Caustic, Glints, grain, mix, pop, Print, ramp, rand, useT, V3} from '../three/Stage';
import {Box, BRASS, INK, LAB, MINED, Pillar, Plinth, STONE, Tag} from './art';

export const STEEL = '#aeb3ba';
const lin = (x: number) => x;

/** The two stones on their plinths. `tags` hangs the prices over them. */
export const Pair: React.FC<{tags?: number; spin?: number; children?: React.ReactNode}> = ({tags, spin = 0.55, children}) => {
  const t = useT();
  return <>
    {tags !== undefined && <><Tag on={tags} at={[-1.62, 3.05, 0.2]} color={MINED} price="$3,710" small="FROM A MINE · 1 CARAT" />
      <Tag on={tags + 0.25} at={[1.62, 3.05, 0.2]} color={LAB} price="$423" small="FROM A LAB · 1 CARAT" /></>}
    {[-1.62, 1.62].map((x, k) => { const y = 1.5 + Math.sin(t * 1.5 + k) * 0.05; return <React.Fragment key={k}>
      <Plinth position={[x, 0, 0]} r={1.12} h={0.52} color={STONE} />
      <Gem position={[x, y, 0]} rotation={[0.42, t * spin, 0.05]} scale={0.98} warm="#e6d5bd" cool="#e3ecf7" />
      <Caustic position={[x, 0.53, 0]} r={1.05} spin={t * spin} /><Glints center={[x, y + 0.2, 0]} r={0.95} seed={k} n={5} />
    </React.Fragment>; })}
    {children}
  </>;
};

// ---- Carbon lattice ----
const CELL: V3[] = [[0, 0, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0]];
const crystal = (nx: number, ny: number, nz: number) => {
  const atoms: V3[] = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) for (const c of CELL) for (const q of [0, 0.25]) atoms.push([i + c[0] + q - nx / 2, j + c[1] + q - ny / 2, k + c[2] + q - nz / 2]);
  const bonds: [number, number][] = [];
  atoms.forEach((a, i) => atoms.forEach((b, j) => { if (j > i && Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - 0.433) < 0.01) bonds.push([i, j]); }));
  return {atoms, bonds};
};
/** Diamond's atoms and bonds. `flaw` replaces the atom nearest the middle front; `arrive(i, y)` is 0–1 for atoms still landing. */
export const Lattice: React.FC<{size: V3; position?: V3; rotation?: V3; scale?: number; color: string; flaw?: number; arrive?: (y: number, i: number) => number}> = (
  {size, position, rotation, scale = 1, color, flaw = 0, arrive}) => {
  const {atoms, bonds} = useMemo(() => crystal(...size), [...size]);
  const mat = useMat('#ffffff', {rough: 0.32, clear: 0.6}), rod = useMat('#c9ccd0', {rough: 0.4, metal: 0.3});
  const odd = useMemo(() => atoms.reduce((m, a, i) => (Math.hypot(a[0], a[1], a[2] - size[2] / 2) < Math.hypot(atoms[m][0], atoms[m][1], atoms[m][2] - size[2] / 2) ? i : m), 0), [atoms]);
  const here = atoms.map((a, i) => (arrive ? arrive(a[1], i) : 1));
  const pos = atoms.map((a, i): V3 => (here[i] >= 1 ? a : [a[0] + (1 - here[i]) * (rand(i) - 0.5) * 1.6, a[1] + (1 - here[i]) * 4.5, a[2] + (1 - here[i]) * (rand(i, 2) - 0.5) * 1.6]));
  return <group position={position} rotation={rotation} scale={scale}>
    <Many geo={SHAPES.ball} mat={mat} max={atoms.length} items={atoms.flatMap((_, i) => (here[i] > 0 ? [{p: pos[i], s: i === odd && flaw ? mix(0.105, 0.15, flaw) : 0.105, c: i === odd && flaw > 0.02 ? LAB : color}] : []))} />
    <Many geo={SHAPES.rod} mat={rod} max={bonds.length} items={bonds.flatMap(([i, j]) => (here[i] >= 1 && here[j] >= 1 && !(flaw > 0.5 && (i === odd || j === odd) && (i + j) % 2) ? [between(pos[i], pos[j], 0.026)] : []))} />
    {flaw > 0.02 && <Halo position={pos[odd]} size={1.5} color="#ff9a6e" on={0.75 * flaw} />}
  </group>;
};

/** White light in, colours out. */
export const Spectrum: React.FC<{on: number; fan: number}> = ({on, fan}) => {
  const t = useT(), cols = ['#ff5a4d', '#ff9a3c', '#ffe05a', '#7ddc7a', '#5ab8ff', '#7a78ff', '#b36bff'];
  const end: V3 = [mix(-7, -0.55, on), mix(3.6, 0.42, on), 0];
  return <>
    <Gem position={[0, 0, 0]} rotation={[0.25, 0.3 + t * 0.12, 0]} scale={1.25} warm="#a9a5a0" cool="#dfe8f2" fire={0.09} />
    <Beam from={[-7, 3.6, 0]} to={end} r={0.05} color="#fffaf0" on={0.95} />
    {cols.map((c, i) => <Beam key={i} from={[0.55, -0.05, 0.1]} to={[mix(0.55, 7.5, fan), mix(-0.05, 2.9 - i * 0.92, fan), 0.1]} r={0.055} color={c} on={0.5 * Math.min(1, fan * 3)} />)}
    <Glints center={[0.2, 0.2, 0.6]} r={1.2} n={6} seed={12} rate={1.1} />
  </>;
};

/** Desk lamp over two stones, and a jeweller's loupe passing between them. */
export const LampSet: React.FC<{sweep: number}> = ({sweep}) => {
  const t = useT(), x = mix(-1.15, 1.15, sweep), head: V3 = [0, 4.1, -0.2];
  return <>
    <Rods lines={[[[-3.4, 0.2, -1.6], [-2.6, 3.4, -1.4]], [[-2.6, 3.4, -1.4], [-0.3, 4.5, -0.3]]]} r={0.07} color={BRASS} metal={0.9} rough={0.3} />
    <Cyl r={0.85} h={0.16} position={[-3.4, 0.08, -1.6]} color={INK} rough={0.4} /><mesh position={[-2.6, 3.4, -1.4]} castShadow geometry={SHAPES.ball} scale={0.14}><meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.3} /></mesh>
    <mesh position={[head[0], head[1] + 0.25, head[2]]} castShadow><cylinderGeometry args={[0.28, 1.05, 0.9, 64, 1, true]} /><meshStandardMaterial color={MINED} roughness={0.45} side={THREE.DoubleSide} /></mesh>
    <mesh position={[head[0], head[1] - 0.05, head[2]]} geometry={SHAPES.ball} scale={0.3}><meshBasicMaterial color={[3, 2.6, 2]} toneMapped={false} /></mesh>
    <Halo position={[head[0], head[1] - 0.2, head[2] + 0.2]} size={3.6} color="#ffdca8" on={0.45} />
    <spotLight position={head} angle={0.62} penumbra={0.7} intensity={60} color="#ffe6c4" distance={14} />
    <Box size={[4.6, 0.14, 2.6]} position={[0, 0.07, 0]} r={0.06} color="#5b6b68" rough={0.95} />
    {[-1.15, 1.15].map((q, k) => <React.Fragment key={k}><Gem position={[q, 0.14 + 0.62, 0]} rotation={[0.2, t * 0.3 + 0.7, 0]} scale={0.72} warm="#e6d3b4" cool="#eef1f4" /><Glints center={[q, 0.95, 0.1]} r={0.7} seed={k + 50} n={5} /></React.Fragment>)}
    <group position={[x, 1.35 + 0.06 * Math.sin(t * 2), 1.15]} rotation={[-0.35, 0, 0.12]}>
      <Ring r={0.72} w={0.07} color={INK} metal={0.4} rough={0.35} /><mesh><circleGeometry args={[0.72, 64]} /><meshPhysicalMaterial {...glass(0.14)} /></mesh>
      <Rods lines={[[[0.52, -0.52, 0], [1.5, -1.5, 0.25]]]} r={0.1} color={INK} />
    </group>
  </>;
};

/** Bench-top scanner; the screen counts up and gives its answer at 1.8 s. */
export const Scanner: React.FC<{start: number}> = ({start}) => {
  const t = useT(), s = Math.min(1.8, Math.max(0, t - start)), done = t > start + 1.8, y = 0.75 + 1.25 * (0.5 + 0.5 * Math.sin(t * 4.2));
  return <>
    <Box size={[5.6, 0.6, 3]} position={[0, 0.3, 0]} r={0.14} color="#c3cbd0" rough={0.4} />
    <Box size={[2.9, 2.9, 0.5]} position={[-1.25, 1.95, -1.1]} r={0.14} color="#a9b4bb" rough={0.4} /><Box size={[2.9, 0.42, 2]} position={[-1.25, 3.3, -0.35]} r={0.12} color="#a9b4bb" rough={0.4} />
    <Cyl r={0.78} h={0.14} position={[-1.25, 0.66, 0.2]} color={INK} rough={0.35} />
    <Gem position={[-1.25, 1.42, 0.2]} rotation={[0.18, t * 0.8, 0]} scale={0.78} warm="#cfdadd" cool="#eef4fa" />
    {!done && <><mesh position={[-1.25, y, 0.2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.3, 1.7]} /><meshBasicMaterial color={[0.16, 0.42, 0.6]} transparent opacity={0.5} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      <Beam from={[-2.4, y, 1.05]} to={[-0.1, y, 1.05]} r={0.018} color="#9fdcff" /></>}
    <group position={[1.65, 1.75, 0.3]} rotation={[-0.16, -0.22, 0]}>
      <Box size={[2.1, 1.5, 0.16]} r={0.08} color={INK} rough={0.35} /><mesh position={[0, 0, 0.085]}><planeGeometry args={[1.88, 1.28]} /><meshBasicMaterial color={done ? '#7d3f2f' : '#33434f'} /></mesh>
      <Print text={`${s.toFixed(1)} s`} size={done ? 0.24 : 0.46} position={[0, done ? 0.36 : 0, 0.095]} color="#ffffff" opacity={done ? 0.75 : 1} />
      {done && <Print text="LAB-GROWN" size={0.245} position={[0, -0.1, 0.095]} spacing={0} />}
    </group>
    <Rods lines={[[[1.65, 0.55, 0.1], [1.65, 1.2, 0.15]]]} r={0.12} color={STEEL} metal={0.8} />
  </>;
};

/** The stone's edge, very close, while a laser writes on it. `p` is how much has been written, 0–1. */
export const Girdle: React.FC<{p: number}> = ({p}) => {
  const word = 'LAB-GROWN', R = 7, step = 0.098, n = p * word.length, ang = (i: number) => (i - (word.length - 1) / 2) * step, a = ang(Math.min(word.length - 0.5, n) - 0.3);
  const tip: V3 = [Math.sin(a) * (R + 0.02), 0.05 * Math.sin(p * 200), Math.cos(a) * (R + 0.02)];
  const facet = {color: '#a9bac4', roughness: 0.12, metalness: 0.05, clearcoat: 1, flatShading: true} as const;
  return <group>
    <mesh receiveShadow><cylinderGeometry args={[R, R, 1.25, 160]} /><meshPhysicalMaterial color="#93a5b0" roughness={0.55} roughnessMap={grain(6, 3)} bumpMap={grain(6, 3)} bumpScale={0.8} clearcoat={0.3} /></mesh>
    <mesh position={[0, 0.625 + 1.4, 0]} rotation={[0, 0.1, 0]} castShadow><cylinderGeometry args={[4.1, R, 2.8, 24]} /><meshPhysicalMaterial {...facet} /></mesh>
    <mesh position={[0, -0.625 - 2.4, 0]} rotation={[0, 0.04, 0]} castShadow><cylinderGeometry args={[R, 1.2, 4.8, 24]} /><meshPhysicalMaterial {...facet} /></mesh>
    {[...word].map((c, i) => (i < n ? <Print key={i} text={c} size={0.68} position={[Math.sin(ang(i)) * (R + 0.01), 0, Math.cos(ang(i)) * (R + 0.01)]} rotation={[0, ang(i), 0]} color="#f6fafc" opacity={Math.min(1, (n - i) * 2) * 0.92} /> : null))}
    {p > 0 && p < 1 && <><Beam from={[tip[0] + 2.4, 5.4, tip[2] + 2.6]} to={tip} r={0.022} color="#8fe3b0" on={1} /><Halo position={[tip[0], tip[1], tip[2] + 0.06]} size={0.9} color="#b9ffd2" on={0.9} /></>}
  </group>;
};

/** A slice of the Earth, 1 unit = 10 km. The stone sits at 150 km; `rise` lifts it up an eruption pipe. */
export const Crust: React.FC<{rise?: number; pipe?: number; burst?: number}> = ({rise = 0, pipe = 0, burst = 0}) => {
  const t = useT(), y0 = -15, y = mix(y0, 0.6, rise);
  const layers: [number, number, string, number][] = [[0, -0.35, '#7f8f66', 0], [-0.35, -1.5, '#9c7d5f', 0], [-1.5, -3.6, '#8a6b55', 0], [-3.6, -7, '#74584a', 0], [-7, -11, '#6d4c40', 0.01], [-11, -20, '#7d5443', 0.035]];
  return <>
    {layers.map(([a, b, c, g], i) => <Box key={i} size={[16, a - b, 5]} position={[0, (a + b) / 2, -2.5]} r={0.04} color={c} rough={0.95} bump={5} emissive="#d8622a" glow={g} />)}
    {Array.from({length: 26}).map((_, i) => { const h = 0.35 + rand(i) * 0.35; return <Cyl key={i} r={0.01} r2={h * 0.42} h={h} seg={10} position={[-7.4 + i * 0.58 + rand(i, 1) * 0.3, h / 2, -0.5 - rand(i, 2) * 3.6]} color={i % 3 ? '#6f8460' : '#84966f'} rough={0.9} />; })}
    {[50, 100, 150].map((d) => <group key={d}><Box size={[1.1, 0.03, 0.03]} position={[-3.2, -d / 10, 0.02]} r={0.01} color="#fff" /><Print text={`${d} km`} size={0.62} position={[-2.45, -d / 10, 0.04]} align="left" /></group>)}
    {pipe > 0 && <mesh position={[1.2, mix(y0, 0, pipe / 2), 0.0]} scale={[1, Math.max(0.01, 15 * pipe), 0.25]}><cylinderGeometry args={[0.62 + 0.03 * Math.sin(t * 20), 0.34, 1, 40]} /><meshStandardMaterial color="#b0683c" emissive="#e08040" emissiveMap={grain(1, 2)} emissiveIntensity={1.0 + 0.12 * Math.sin(t * 13)} roughness={0.9} bumpMap={grain(1, 2)} bumpScale={5} /></mesh>}
    {!pipe && <mesh position={[1.2, y0, 0.01]}><circleGeometry args={[1.15, 64]} /><meshBasicMaterial color="#3d1d10" /></mesh>}
    <pointLight position={[1.2, y + 0.4, 2]} color="#ffb070" intensity={14} distance={7} />
    <Gem cut="rough" position={[1.2, y, 0.55]} rotation={[0.3, t * 0.9 + rise * 9, 0.2]} scale={0.62} warm="#e0b080" cool="#fff2e0" /><Glints center={[1.2, y, 0.9]} r={0.6} n={4} seed={61} />
    {burst > 0 && Array.from({length: 60}).map((_, i) => { const u = burst * (0.7 + rand(i) * 0.6), a = rand(i, 1) * 6.28, v = 1.2 + rand(i, 2) * 2.4, yy = 0.2 + (4.5 + rand(i, 3) * 4.5) * u - 5.5 * u * u; return yy < 0 ? null : <mesh key={i} position={[1.2 + Math.cos(a) * v * u, yy, -0.4 + Math.sin(a) * v * u * 0.6]} rotation={[i + t * 5, i, 0]} scale={0.08 + rand(i, 4) * 0.16} castShadow><icosahedronGeometry args={[1, 0]} /><meshStandardMaterial color={i % 3 ? '#6b4a3a' : '#d8703a'} emissive="#ff7a2a" emissiveIntensity={i % 3 ? 0 : 1} /></mesh>; })}
  </>;
};

/** Open-pit mine: stepped terraces with trucks crawling round them. */
export const Pit: React.FC = () => {
  const t = useT(), n = 8;
  return <>
    {Array.from({length: n + 1}).map((_, i) => { const r = 1.5 + (i - 1) * 0.95, inner = i ? r + 0.2 : 0, outer = i < n ? r + 0.95 : 70, y = -(n - i) * 0.62, wall = ['#94785f', '#8a6f59', '#a08468'][i % 3];
      return <React.Fragment key={i}><mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><ringGeometry args={[inner, outer, 120, 1]} /><meshStandardMaterial color={i === n ? '#c3b196' : i ? '#c9b395' : '#8fa3a3'} roughness={i ? 0.95 : 0.25} bumpMap={grain(1, i === n ? 24 : 5)} bumpScale={i ? 3 : 0} /></mesh>
        {i < n && <mesh position={[0, y + 0.31, 0]} castShadow receiveShadow><cylinderGeometry args={[outer + 0.2, outer, 0.62, 90, 2, true]} /><meshStandardMaterial color={wall} roughness={0.95} bumpMap={grain(1, 3)} bumpScale={4} side={THREE.DoubleSide} flatShading /></mesh>}</React.Fragment>; })}
    {Array.from({length: 11}).map((_, i) => { const lvl = 1 + (i % 6), r = 1.5 + (lvl - 1) * 0.95 + 0.58, a = i * 1.7 + t * 0.1 * (i % 2 ? 1 : -1) * (3 / r), y = -(n - lvl) * 0.62;
      return <group key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r]} rotation={[0, -a + (i % 2 ? 0 : Math.PI), 0]} scale={0.62}>
        <Box size={[0.26, 0.2, 0.5]} position={[0, 0.24, -0.06]} r={0.03} color="#d3a84f" /><Box size={[0.24, 0.18, 0.18]} position={[0, 0.2, 0.32]} r={0.03} color="#eadfc9" />
        {[-0.2, 0.2].map((z) => <Cyl key={z} r={0.1} h={0.34} position={[0, 0.1, z]} rotation={[0, 0, Math.PI / 2]} color={INK} seg={20} />)}</group>; })}
  </>;
};

/** The growing chamber from outside. `heat` 0–1 lights the window. */
export const Chamber: React.FC<{heat: number; position?: V3; purple?: number}> = ({heat, position, purple = 0}) => {
  const c = new THREE.Color('#ff8a3c').lerp(new THREE.Color('#c77bff'), purple);
  return <group position={position}>
    <Cyl r={1.75} h={0.35} position={[0, 0.18, 0]} color="#70757d" metal={0.8} rough={0.45} brushed={6} />
    <Cyl r={1.4} h={2.5} position={[0, 1.6, 0]} color={STEEL} metal={0.92} rough={0.38} brushed={7} />
    {[0.55, 2.75].map((y) => <Cyl key={y} r={1.62} h={0.16} position={[0, y, 0]} color="#d5d8dc" metal={0.9} rough={0.3} brushed={5} />)}
    {[0.68, 2.88].map((y) => Array.from({length: 18}).map((_, i) => <Cyl key={`${y}${i}`} r={0.055} h={0.12} seg={6} position={[Math.cos(i * 0.349) * 1.51, y, Math.sin(i * 0.349) * 1.51]} color="#f0f2f4" metal={0.9} rough={0.3} />))}
    <mesh position={[0, 2.84, 0]} scale={[1, 0.55, 1]} castShadow><sphereGeometry args={[1.4, 64, 32, 0, 6.2832, 0, 1.5708]} /><meshStandardMaterial color={STEEL} metalness={0.92} roughness={0.4} roughnessMap={grain(6)} /></mesh>
    <Box size={[0.6, 1.1, 0.6]} position={[0, 4.05, 0]} r={0.06} color={BRASS} metal={0.85} rough={0.35} /><Box size={[3.4, 0.46, 0.46]} position={[1.6, 4.35, 0]} r={0.05} color={BRASS} metal={0.85} rough={0.35} />
    <group position={[0, 1.65, 1.36]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.72, 0.72, 0.3, 64]} /><meshStandardMaterial color="#d5d8dc" metalness={0.9} roughness={0.3} /></mesh>
      <mesh position={[0, 0, 0.155]}><circleGeometry args={[0.52, 64]} /><meshBasicMaterial color={c.clone().multiplyScalar(0.12 + 1.5 * heat)} toneMapped={false} /></mesh>
      <Ring r={0.55} w={0.05} position={[0, 0, 0.16]} color="#eceef0" /><Halo position={[0, 0, 0.35]} size={2.6} color={`#${c.getHexString()}`} on={0.5 * heat} />
    </group>
    <Rods lines={[[[-1.3, 1.1, 0.3], [-3.4, 1.1, 0.3]], [[-3.4, 1.1, 0.3], [-3.4, 0, 0.3]], [[-1.3, 2.1, 0.1], [-4.4, 2.1, 0.1]], [[-4.4, 2.1, 0.1], [-4.4, 0, 0.1]]]} r={0.09} color="#c4c8cd" metal={0.9} rough={0.3} />
    {[[-2.4, 1.1, 0.3, MINED], [-3, 2.1, 0.1, LAB]].map(([x, y, z, k], i) => <group key={i} position={[x as number, (y as number) + 0.3, z as number]}><Rods lines={[[[0, -0.3, 0], [0, 0, 0]]]} r={0.04} color={INK} /><Ring r={0.2} w={0.035} rotation={[Math.PI / 2, 0, 0]} color={k as string} metal={0.2} rough={0.5} /></group>)}
  </group>;
};

/** Gas molecules drifting in from the left: H2 pairs and a few CH4. `on` 0–1 fills the chamber, `split` breaks the methane. */
export const Gas: React.FC<{on: number; split?: number}> = ({on, split = 0}) => {
  const t = useT(), w = useMat('#ffffff', {rough: 0.3, clear: 0.5});
  const items: Item[] = [];
  for (let i = 0; i < 46; i++) {
    const seen = Math.min(1, Math.max(0, on * 1.6 - rand(i, 9) * 0.6)); if (seen <= 0) continue;
    const a = rand(i) * 6.28 + t * 0.25, r = 0.4 + 1.5 * Math.sqrt(rand(i, 1)), k = 1 - (1 - seen) ** 2;
    const x = mix(-6, Math.cos(a) * r, k), y = mix(1.6, 0.8 + rand(i, 2) * 1.7, k) + 0.08 * Math.sin(t * 2 + i), z = Math.sin(a) * r * k, q = t * (0.6 + rand(i, 4)) + i;
    if (i % 7 === 0) { items.push({p: [x, y, z], s: 0.095, c: '#4b535e'}); for (const [u, v, o] of [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]]) { const d = 0.075 * (1 + split * 5); items.push({p: [x + d * (u * Math.cos(q) - o * Math.sin(q)), y + d * v, z + d * (u * Math.sin(q) + o * Math.cos(q))], s: 0.055, c: '#f3f3f6'}); } }
    else for (const s of [-1, 1]) items.push({p: [x + s * 0.05 * Math.cos(q), y + s * 0.05 * Math.sin(q * 0.7), z + s * 0.05 * Math.sin(q)], s: 0.06, c: '#e9ebf2'});
  }
  return <Many geo={SHAPES.ball} mat={w} items={items} max={160} />;
};

/** Giant stone balanced on two legs; from time `snap` the right one breaks. */
export const Legs: React.FC<{snap?: number; labels?: [number, number]}> = ({snap = 1e9, labels}) => {
  const t = useT(), u = Math.max(0, t - snap), fall = Math.min(1, (u / 0.8) ** 2), settle = u > 0.8 ? 0.05 * Math.exp(-5 * (u - 0.8)) * Math.sin(u * 22) : 0, sway = u ? 0 : Math.sin(t * 1.3) * 0.012;
  const leg = (x: number, c: string, name: string, on: number) => <group position={[x, 0, 0]}>
    <Box size={[0.62, 3.1, 0.62]} position={[0, 1.55, 0]} r={0.06} color={c} rough={0.5} /><Box size={[1.05, 0.2, 1.05]} position={[0, 0.1, 0]} r={0.05} color="#f4efe6" />
    {t > on && <group position={[0, 1.5, 0.42]} scale={pop(t, on, 9, 12)}><Box size={[1.7, 0.56, 0.1]} r={0.05} color="#fbf8f2" /><Print text={name} size={0.27} position={[0, 0, 0.06]} color={c} spacing={0.02} /></group>}</group>;
  const tilt = -(0.52 * fall + settle);
  return <>
    {leg(-1.35, MINED, 'WANTED', labels?.[0] ?? 1e9)}
    <group position={[1.35 + 1.1 * fall, 0.86 * fall, 0.4 * fall]} rotation={[0, 0, -1.55 * fall]}><group position={[-1.35 + 1.35, 0, 0]}>{leg(0, LAB, 'SCARCE', labels?.[1] ?? 1e9)}</group></group>
    <group position={[-1.35, 3.1, 0]} rotation={[0, 0, tilt + sway]}><group position={[1.35, 0, 0]}>
      <Box size={[3.9, 0.22, 1.5]} position={[0, 0.11, 0]} r={0.06} color="#f4efe6" />
      <Gem position={[0, 1.62, 0]} rotation={[0, t * 0.35, 0]} scale={1.75} warm="#dcd3c4" cool="#e9f0f6" /><Glints center={[0, 1.9, 0.6]} r={1.5} n={6} seed={71} />
    </group></group>
  </>;
};

/** Ten stones on a bench; a box marked 90% closes over nine of them. */
export const Nine: React.FC<{close: number}> = ({close}) => {
  const t = useT();
  return <>
    <Box size={[13.6, 0.4, 2.4]} position={[0, 0.2, 0]} r={0.08} color="#e8e1d5" />
    {Array.from({length: 10}).map((_, i) => <group key={i}><Gem position={[-5.85 + i * 1.3, 0.92, 0]} rotation={[0.2, t * 0.5 + i, 0]} scale={0.56} warm="#dcd3c4" cool="#e9f0f6" /></group>)}
    <group position={[-0.65, mix(6.5, 0.4, close), 0]}>
      <Box size={[11.7, 1.75, 2.1]} position={[0, 0.88, 0]} r={0.1} color={MINED} rough={0.42} /><Box size={[2.2, 0.16, 0.5]} position={[0, 1.86, 0]} r={0.06} color={BRASS} metal={0.9} rough={0.3} />
      <Print text="90%" size={1.15} position={[0, 0.86, 1.06]} />
    </group>
    <Glints center={[5.85, 1.05, 0.2]} r={0.7} n={6} seed={81} rate={1.2} />
  </>;
};

/** A tap that pours stones; `open` 1→0 turns it down to a trickle. */
export const Tap: React.FC<{openAt: (t: number) => number; from: number}> = ({openAt, from}) => {
  const t = useT(), open = openAt(t), items: Item[] = [];
  for (let i = 0; i < 260; i++) {
    const born = from - 1 + i * 0.035, u = t - born; if (u < 0 || u > 1.25 || rand(i, 5) > openAt(born)) continue;
    const y = 3.05 - 4.2 * u * u; if (y < 0.55) continue;
    items.push({p: [1.35 + (rand(i) - 0.5) * 0.5, y, (rand(i, 1) - 0.5) * 0.5], s: 0.17, r: [i + u * 5, i * 2, u * 4]});
  }
  const heap: Item[] = Array.from({length: 60}).map((_, i) => { const r = Math.sqrt(rand(i, 2)) * 1.15, a = i * 2.4; return {p: [1.35 + Math.cos(a) * r, 0.42 + 0.3 * (1.2 - r) * rand(i, 3) + 0.05, Math.sin(a) * r], s: 0.19, r: [rand(i, 6) * 2, i, rand(i, 7)]}; });
  return <>
    <Cyl r={0.62} h={7} position={[-2.6, 4.2, 0]} rotation={[0, 0, Math.PI / 2]} color={MINED} rough={0.4} />
    <Cyl r={0.8} h={0.3} position={[-1.2, 4.2, 0]} rotation={[0, 0, Math.PI / 2]} color="#4d698a" /><Cyl r={0.8} h={0.3} position={[0.85, 4.2, 0]} rotation={[0, 0, Math.PI / 2]} color="#4d698a" />
    <mesh position={[1.35, 4.2, 0]} geometry={SHAPES.ball} scale={0.66} castShadow><meshStandardMaterial color={MINED} roughness={0.4} /></mesh><Cyl r={0.56} r2={0.5} h={1.1} position={[1.35, 3.6, 0]} color={MINED} rough={0.4} />
    <Rods lines={[[[-0.2, 4.7, 0], [-0.2, 5.75, 0]]]} r={0.1} color={BRASS} metal={0.9} rough={0.3} />
    <group position={[-0.2, 5.8, 0]} rotation={[0.12, -open * 7, 0]}><Ring r={1.05} w={0.11} rotation={[Math.PI / 2, 0, 0]} color={LAB} metal={0.1} rough={0.45} /><Rods lines={[0, 1, 2].map((i): [V3, V3] => [[Math.cos(i * 1.047) * 1.05, 0, Math.sin(i * 1.047) * 1.05], [-Math.cos(i * 1.047) * 1.05, 0, -Math.sin(i * 1.047) * 1.05]])} r={0.06} color={LAB} /></group>
    <Plinth position={[1.35, 0, 0]} r={1.55} h={0.3} color={STONE} />
    <Gems items={[...items, ...heap]} max={330} warm="#dcd3c4" cool="#e9f0f6" /><Glints center={[1.35, 0.7, 0.3]} r={1.2} n={6} seed={83} />
  </>;
};

/** Ten ring boxes in two rows. `open(i)` 0–1; `lab(i)` colours the stone's setting and lining. */
export const RingBoxes: React.FC<{open: (i: number) => number; lab?: (i: number) => number}> = ({open, lab}) => <>{Array.from({length: 10}).map((_, i) => {
  const o = open(i), k = lab?.(i) ?? 0, col = '#' + new THREE.Color(MINED).lerp(new THREE.Color(LAB), k).getHexString();
  return <group key={i} position={[((i % 5) - 2) * 1.9, k * 0.18, (i < 5 ? -1 : 1) * 1.05]}>
    <Box size={[1.4, 0.7, 1.3]} position={[0, 0.35, 0]} r={0.09} color={col} rough={0.75} /><Box size={[1.2, 0.05, 1.1]} position={[0, 0.7, 0]} r={0.02} color="#f3ece0" rough={0.95} />
    <group position={[0, 0.72, -0.65]} rotation={[-1.75 * o, 0, 0]}><Box size={[1.4, 0.4, 1.3]} position={[0, 0.2, 0.65]} r={0.09} color={col} rough={0.75} />{o > 0.02 && <Box size={[1.2, 0.02, 1.1]} position={[0, 0.0, 0.65]} r={0.01} color="#f3ece0" rough={0.95} />}</group>
    {o > 0.25 && <group position={[0, 0.78, 0.1]} scale={Math.min(1, o * 1.3)}><Ring r={0.3} w={0.04} position={[0, 0.12, 0]} color="#d9c08e" /><Gem position={[0, 0.58, 0]} rotation={[0.15, i, 0]} scale={0.24} warm="#e6d5bd" cool="#eef4fa" /><Glints center={[0, 0.62, 0.1]} r={0.3} n={2} seed={i + 90} rate={1} /></group>}
  </group>;
})}</>;

/** Single ring on a stand with its stone's weight printed below. */
export const BigRing: React.FC<{x: number; gem: number; color: string; label: string; small: string; on: number}> = ({x, gem, color, label, small, on}) => {
  const t = useT(), k = pop(t, on, 8, 11), g = 0.95 * gem;
  if (t < on) return null;
  return <group position={[x, (1 - k) * -1.5, 0]}>
    <Plinth position={[0, 0, 0]} r={1.35} h={0.9} color={STONE} /><Print text={label} size={0.34} position={[0, 0.56, 1.37]} color={color} /><Print text={small} size={0.17} position={[0, 0.24, 1.37]} color="#5d574d" weight={700} spacing={0.05} />
    <group rotation={[0, 0.35 * Math.sin(t * 0.8), 0]}><Ring r={0.92} w={0.1} position={[0, 1.82, 0]} color="#d9c08e" />
      <Rods lines={[0, 1, 2, 3].map((i): [V3, V3] => { const a = i * 1.5708 + 0.785; return [[0, 2.65, 0], [Math.cos(a) * g * 0.8, 2.72 + g * 0.62, Math.sin(a) * g * 0.8]]; })} r={0.045} color="#d9c08e" metal={0.9} rough={0.3} />
      <Gem position={[0, 2.72 + g * 0.55, 0]} rotation={[0, t * 0.5, 0]} scale={g} warm="#e6d5bd" cool="#e3ecf7" /></group>
    <Glints center={[0, 3.3, 0.3]} r={g} n={5} seed={x * 7 + 100} />
  </group>;
};

/** A press squeezing a speck of carbon; `heat` 0–1. */
export const Press: React.FC<{squeeze: number; heat: number; speck?: boolean}> = ({squeeze, heat, speck = true}) => <>
  {[1, -1].map((s) => <group key={s} position={[0, 2.4 + s * mix(1.15, 0.42, squeeze), 0]} rotation={[s < 0 ? Math.PI : 0, 0, 0]}>
    <Cyl r={1.1} r2={0.34} h={1.1} position={[0, 0.55, 0]} color="#8d929a" metal={0.92} rough={0.35} brushed={6} /><Cyl r={1.7} h={0.9} position={[0, 1.55, 0]} color="#6c7179" metal={0.85} rough={0.45} brushed={6} /></group>)}
  {[-2.7, 2.7].map((x) => <Cyl key={x} r={0.36} h={6.4} position={[x, 2.6, 0]} color="#d5d8dc" metal={0.9} rough={0.3} brushed={7} />)}
  <Box size={[7, 1, 2.6]} position={[0, 5.6, 0]} r={0.12} color={MINED} rough={0.45} /><Box size={[7, 0.9, 2.6]} position={[0, -0.3, 0]} r={0.12} color={MINED} rough={0.45} />
  {speck && <mesh position={[0, 2.4, 0]} geometry={SHAPES.ball} scale={0.32}><meshStandardMaterial color="#5a4038" emissive="#ff7a2a" emissiveIntensity={2.4 * heat} /></mesh>}<Halo position={[0, 2.4, 0.5]} size={3.4} color="#ff9850" on={0.7 * heat} /><pointLight position={[0, 2.4, 1]} color="#ff9850" intensity={18 * heat} distance={8} />
</>;

/** Factory hall of reactors, row after row. `built(i)` 0–1 raises unit i. */
export const Hall: React.FC<{rows?: number; built?: (row: number, i: number) => number}> = ({rows = 22, built}) => {
  const t = useT(), cols = 12, body = useMat(STEEL, {metal: 0.9, rough: 0.4}), base = useMat('#6c7179', {metal: 0.7, rough: 0.5}), brass = useMat(BRASS, {metal: 0.85, rough: 0.35});
  const win = useMemo(() => new THREE.MeshBasicMaterial({color: '#ffffff', toneMapped: false}), []), disc = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 40), []), dome = useMemo(() => new THREE.SphereGeometry(1, 32, 16, 0, 6.2832, 0, 1.5708), []);
  const P: Item[][] = [[], [], [], [], []], frame = useMat('#d5d8dc', {metal: 0.9, rough: 0.3}), rims: Item[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, k = built ? built(r, i) : 1; if (k <= 0.01) continue;
    const x = (c - (cols - 1) / 2) * 2.5 + (c < cols / 2 ? -0.8 : 0.8), z = -r * 2.7, y = (1 - k) * -3, g = 0.75 + 0.35 * Math.sin(t * 5 + i * 1.7);
    P[0].push({p: [x, y + 1.35, z], s: [0.8, 1.9, 0.8]}); P[1].push({p: [x, y + 0.2, z], s: [1, 0.4, 1]}); P[1].push({p: [x, y + 2.3, z], s: [0.92, 0.12, 0.92]}); P[2].push({p: [x, y + 2.3, z], s: [0.8, 0.5, 0.8]}); P[3].push({p: [x, y + 3.0, z], s: [0.32, 0.6, 0.32]});
    const col = new THREE.Color('#b35cff').lerp(new THREE.Color('#e8b8ff'), 0.4).multiplyScalar(g); P[4].push({p: [x, y + 1.45, z + 0.79], s: [0.32, 0.06, 0.32], r: [Math.PI / 2, 0, 0], c: `#${col.getHexString()}`}, {p: [x, y + 1.45, z + 0.8], s: [0.17, 0.06, 0.17], r: [Math.PI / 2, 0, 0], c: '#f6e6ff'});
    rims.push({p: [x, y + 1.45, z + 0.76], s: [0.41, 0.09, 0.41], r: [Math.PI / 2, 0, 0]});
  }
  const max = rows * cols;
  return <><Many geo={disc} mat={body} items={P[0]} max={max} /><Many geo={disc} mat={base} items={P[1]} max={max * 2} /><Many geo={dome} mat={body} items={P[2]} max={max} /><Many geo={SHAPES.cube} mat={brass} items={P[3]} max={max} /><Many geo={disc} mat={win} items={P[4]} max={max * 2} shadow={false} /><Many geo={disc} mat={frame} items={rims} max={max} /></>;
};

/** Glass tank filling with stones: `level` 1 to 25 (million carats). */
export const Tank: React.FC<{level: number}> = ({level}) => {
  const t = useT(), R = 2.1, H = 6.25, count = 1500;
  const all = useMemo(() => Array.from({length: count}).map((_, i): Item => { const r = Math.sqrt(rand(i)) * (R - 0.22), a = rand(i, 1) * 6.283; return {p: [Math.cos(a) * r, 0.3 + (i / count) * H + (rand(i, 2) - 0.5) * 0.12, Math.sin(a) * r], s: 0.24, r: [rand(i, 3) * 6, rand(i, 4) * 6, rand(i, 5) * 6]}; }), []);
  const n = Math.round((level / 25) * count), top = 0.3 + (level / 25) * H;
  // only the outside and the top can be seen, so the hidden middle is left out
  const items = all.slice(0, n).filter((q) => Math.hypot(q.p[0], q.p[2]) > R - 0.85 || q.p[1] > top - 0.6);
  const rain: Item[] = level < 24.9 ? Array.from({length: 40}).map((_, i) => { const u = (t * 1.4 + rand(i, 6)) % 1; return {p: [(rand(i, 7) - 0.5) * 2.4, mix(top + 6, top, u * u), (rand(i, 8) - 0.5) * 2.4], s: 0.24, r: [i + t * 4, i, t * 3]}; }) : [];
  return <>
    <Cyl r={R + 0.25} h={0.3} position={[0, 0.15, 0]} color={INK} rough={0.4} />
    <Gems items={[...items, ...rain]} max={count + 40} warm="#dcd3c4" cool="#e9f0f6" />
    <mesh position={[0, 0.3 + H / 2 + 0.35, 0]} renderOrder={3}><cylinderGeometry args={[R, R, H + 0.7, 96, 1, true]} /><meshPhysicalMaterial {...glass(0.13)} /></mesh>
    <Ring r={R} w={0.05} position={[0, 0.3 + H + 0.7, 0]} rotation={[Math.PI / 2, 0, 0]} color="#dfe8ec" metal={0.1} rough={0.1} />
    {[5, 10, 15, 20, 25].map((m) => <group key={m}><Box size={[0.5, 0.035, 0.035]} position={[R + 0.45, 0.3 + (m / 25) * H, 0.5]} r={0.01} color={INK} /><Print text={String(m)} size={0.3} position={[R + 0.85, 0.3 + (m / 25) * H, 0.5]} align="left" color={INK} opacity={0.55} /></group>)}
    <group position={[-R - 0.35, top, 0.7]}><Box size={[0.9, 0.06, 0.06]} r={0.02} color={LAB} /><Print text={level < 1.5 ? '<1 million' : `${Math.round(level)} million`} size={0.55} position={[-2.0, 0.0, 0]} color={LAB} /><Print text="CARATS A YEAR" size={0.17} position={[-2.0, -0.45, 0]} color="#7b7468" weight={700} spacing={0.05} /></group>
  </>;
};

/** Belt that carries televisions, then diamonds: `swap` is the time the load changes. */
export const Belt: React.FC<{swap: number}> = ({swap}) => {
  const t = useT(), gap = 2.3, v = 1.5, off = (t * v) % gap, k0 = Math.floor((t * v) / gap);
  return <>
    <Box size={[34, 0.3, 2.2]} position={[0, 1.1, 0]} r={0.1} color={INK} rough={0.7} /><Rods lines={Array.from({length: 40}).map((_, i): [V3, V3] => [[-15.6 + i * 0.8, 0.98, -1.2], [-15.6 + i * 0.8, 0.98, 1.2]])} r={0.13} color={STEEL} metal={0.9} rough={0.3} />
    {[-9, -3, 3, 9].map((x) => <Box key={x} size={[0.3, 1, 1.6]} position={[x, 0.45, 0]} r={0.05} color="#8d929a" metal={0.7} />)}
    {Array.from({length: 14}).map((_, i) => {
      const x = -15.5 + i * gap + off, id = k0 - i, gone = x < (t - swap) * 14 - 13; // the change sweeps along the belt
      return <group key={id} position={[x, 1.25, 0]}>{!gone ? <>
        <Box size={[1.8, 1.08, 0.09]} position={[0, 0.78, 0]} r={0.03} color="#22252b" rough={0.3} rotation={[-0.06, 0, 0]} /><mesh position={[0, 0.79, 0.052]} rotation={[-0.06, 0, 0]}><planeGeometry args={[1.7, 0.98]} /><meshBasicMaterial color={['#7f9bab', '#a9b89f', '#c8a78c', '#8f8bab'][((id % 4) + 4) % 4]} /></mesh>
        <Box size={[0.9, 0.06, 0.4]} position={[0, 0.03, 0]} r={0.02} color="#22252b" /><Box size={[0.12, 0.3, 0.08]} position={[0, 0.17, 0]} r={0.02} color="#22252b" /></>
        : <><Cyl r={0.5} h={0.12} position={[0, 0.06, 0]} color="#f3ece0" /><Gem position={[0, 0.72, 0]} rotation={[0.2, t * 0.7 + id, 0]} scale={0.62} warm="#dcd3c4" cool="#e9f0f6" /><Glints center={[0, 0.85, 0.2]} r={0.55} n={2} seed={((id % 9) + 9) % 9 + 120} /></>}</group>;
    })}
  </>;
};

/** One price pillar on its own (thousands of dollars, or any index). */
export const Solo: React.FC<{full: number; h: number; label: string; color: string; light: string}> = ({full, h, label, color, light}) => {
  const t = useT();
  return <><Pillar x={0} full={full} height={h} color={color} light={light} w={1.7} /><Print text={label} size={0.42} position={[0, h - 0.5, 0.865]} />
    <Gem position={[0, h + 0.82, 0]} rotation={[0.3, t * 0.6, 0]} scale={0.8} warm="#dcd3c4" cool="#e9f0f6" /><Glints center={[0, h + 1, 0.1]} r={0.75} n={5} seed={131} /></>;
};

/** Boxes of unsold stock dropping into stacks. */
export const Stock: React.FC<{start: number; rate: number}> = ({start, rate}) => {
  const t = useT();
  return <>{Array.from({length: 60}).map((_, i) => {
    const land = start + i / rate, u = t - land + 0.45; if (u < 0) return null;
    const lvl = Math.floor(i / 12), slot = (i * 5) % 12, x = ((slot % 4) - 1.5) * 1.5, z = (Math.floor(slot / 4) - 1) * 1.3, y = lvl * 0.72 + 0.36 + 6 * Math.max(0, 1 - (u / 0.45) ** 2);
    return <group key={i} position={[x + (rand(i) - 0.5) * 0.1, y, z + (rand(i, 1) - 0.5) * 0.1]} rotation={[0, (rand(i, 2) - 0.5) * 0.14, 0]}><Box size={[1.36, 0.7, 1.16]} r={0.07} color={i % 3 ? '#cdbba3' : '#bda88d'} rough={0.9} /><Box size={[1.37, 0.71, 0.16]} r={0.05} color={MINED} rough={0.7} />{lvl > 0 && <mesh position={[0, 0.36, 0.4]} geometry={SHAPES.ball} scale={0.001}><meshBasicMaterial /></mesh>}</group>;
  })}</>;
};

/** Half-round gauge from 0 to 120. */
export const Gauge: React.FC<{value: number; show?: boolean}> = ({value, show = true}) => {
  const a = (v: number) => Math.PI * (1 - v / 120), R = 3, n = a(value);
  return <group position={[0, 1.15, 0]}>
    <mesh position={[0, 0, -0.36]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow><cylinderGeometry args={[R + 0.55, R + 0.55, 0.34, 128, 1, false, Math.PI / 2, Math.PI]} /><meshStandardMaterial color="#f7f2e9" /></mesh>
    <mesh position={[0, 0, -0.18]} rotation={[0, 0, 0]} receiveShadow><ringGeometry args={[0, R + 0.5, 128, 1, 0, Math.PI]} /><meshStandardMaterial color="#fbf8f2" roughness={0.8} /></mesh>
    <mesh position={[0, 0, -0.16]}><ringGeometry args={[R - 0.45, R - 0.1, 96, 1, a(100), a(0) - a(100)]} /><meshStandardMaterial color="#d7dde0" roughness={0.8} /></mesh>
    <mesh position={[0, 0, -0.15]}><ringGeometry args={[R - 0.45, R - 0.1, 96, 1, n, a(0) - n]} /><meshStandardMaterial color={MINED} roughness={0.6} /></mesh>
    {[0, 20, 40, 60, 80, 100, 120].map((v) => <Print key={v} text={String(v)} size={0.25} position={[Math.cos(a(v)) * (R + 0.2), Math.sin(a(v)) * (R + 0.2) + (v % 120 ? 0 : 0.14), -0.14]} color="#7b7468" weight={700} />)}
    <group rotation={[0, 0, n]}><Box size={[R - 0.5, 0.09, 0.07]} position={[(R - 0.5) / 2, 0, 0.02]} r={0.03} color={LAB} /></group><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.02]} castShadow><cylinderGeometry args={[0.22, 0.22, 0.22, 48]} /><meshStandardMaterial color={INK} roughness={0.4} /></mesh>
    <Box size={[7.3, 0.36, 0.9]} position={[0, -0.2, -0.1]} r={0.08} color={INK} />
    {show && <Print text={String(Math.round(value))} size={1.0} position={[0, 0.95, 0.15]} color={INK} />}
  </group>;
};

/** Mine headframe at dusk; `on(i)` is the brightness of lamp i and `run` the wheel's angle. */
export const Headframe: React.FC<{on: (i: number) => number; run: number}> = ({on, run}) => {
  const H = 6, legs: [V3, V3][] = [], lamps: V3[] = [];
  const pt = (x: number, z: number, y: number): V3 => { const k = 1 - 0.55 * (y / H); return [x * 1.5 * k, y, z * 1.5 * k]; };
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) legs.push([pt(x, z, 0), pt(x, z, H)]);
  const ring: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let l = 0; l < 5; l++) for (let i = 0; i < 4; i++) { const p = ring[i], q = ring[(i + 1) % 4], y = (l * H) / 5, y2 = ((l + 1) * H) / 5; legs.push([pt(...p, y2), pt(...q, y2)], [pt(...p, y), pt(...q, y2)]); if (i === 2) lamps.push(pt(...p, y2), pt(...q, y2)); }
  legs.push([[-0.3, H, 0], [-5, 0, 0]], [[0.3, H, 0.4], [-4.6, 0, 0.8]]);
  lamps.push([-3.9, 1.75, 1.35], [-5.1, 1.75, 1.35], [3.2, 1.35, 1.25], [4.2, 1.35, 1.25]);
  return <>
    <Rods lines={legs} r={0.06} color="#4c5058" metal={0.6} rough={0.5} />
    <group position={[0, H + 0.75, 0]} rotation={[0, 0, run]}><Ring r={0.85} w={0.07} color="#5b6068" rough={0.5} /><Rods lines={[0, 1, 2, 3].map((i): [V3, V3] => [[Math.cos(i * 0.785) * 0.85, Math.sin(i * 0.785) * 0.85, 0], [-Math.cos(i * 0.785) * 0.85, -Math.sin(i * 0.785) * 0.85, 0]])} r={0.03} color="#5b6068" metal={0.7} /></group>
    <Box size={[3.2, 2.2, 2.4]} position={[-4.5, 1.1, 0]} r={0.06} color="#6d6a68" /><Box size={[2.4, 1.7, 2.2]} position={[3.7, 0.85, 0]} r={0.06} color="#7a7470" />
    <mesh position={[8, 1.1, -5]} castShadow><coneGeometry args={[4.4, 2.8, 64]} /><meshStandardMaterial color="#77695e" roughness={0.95} bumpMap={grain(1, 4)} bumpScale={6} /></mesh>
    {lamps.map((p, i) => <React.Fragment key={i}><mesh position={p} geometry={SHAPES.ball} scale={0.09}><meshBasicMaterial color={new THREE.Color('#ffd9a0').multiplyScalar(0.15 + 2 * on(i))} toneMapped={false} /></mesh><Halo position={[p[0], p[1], p[2] + 0.12]} size={1.5} color="#ffc27a" on={0.6 * on(i)} /></React.Fragment>)}
  </>;
};

/** Shop display case; `lit` 0–1. */
export const Shop: React.FC<{lit: number}> = ({lit}) => {
  const t = useT();
  return <>
    <Box size={[6, 1.3, 2.4]} position={[0, 0.65, 0]} r={0.08} color={mix(0, 1, lit) > 0.5 ? '#ece4d8' : '#b7b0a6'} /><Box size={[5.7, 0.08, 2.1]} position={[0, 1.33, 0]} r={0.02} color={INK} rough={0.95} />
    <mesh position={[0, 2.35, 0]} renderOrder={3}><boxGeometry args={[5.7, 2, 2.1]} /><meshPhysicalMaterial {...glass(0.1)} /></mesh><Box size={[6, 0.14, 2.4]} position={[0, 3.42, 0]} r={0.04} color={INK} />
    {[-1.9, 0, 1.9].map((x, i) => <React.Fragment key={i}><Plinth position={[x, 1.36, 0]} r={0.55} h={0.25} color="#f3ece0" /><Gem position={[x, 2.18, 0]} rotation={[0.25, t * 0.6 + i, 0]} scale={0.56} warm="#dcc3ae" cool="#e9f0f6" gain={mix(0.32, 0.95, lit)} />
      <mesh position={[x, 3.33, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.2, 32]} /><meshBasicMaterial color={new THREE.Color('#ffe2b4').multiplyScalar(0.1 + 2 * lit)} toneMapped={false} side={THREE.DoubleSide} /></mesh><Halo position={[x, 3.2, 0.2]} size={1.7} color="#ffd9a0" on={0.6 * lit} /><pointLight position={[x, 3.1, 0.3]} color="#ffe2b4" intensity={5 * lit} distance={4} />{lit > 0.5 && <Glints center={[x, 2.3, 0.2]} r={0.5} n={3} seed={i + 140} />}</React.Fragment>)}
  </>;
};

/** Balance with a load on each side; `tip` −1 (left down) to 1 (right down). */
export const Balance: React.FC<{tip: number; left: React.ReactNode; right: React.ReactNode; names: [string, string]}> = ({tip, left, right, names}) => {
  const a = -tip * 0.2, L = 3, pan = (s: number, load: React.ReactNode, c: string, name: string) => {
    const x = s * L * Math.cos(a), y = 4.6 + s * L * Math.sin(a), d = y - 2.35;
    return <group key={s}><Rods lines={[0, 1, 2].map((i): [V3, V3] => [[x, y, 0], [x + Math.cos(i * 2.094 + 0.5) * 1.25, d, Math.sin(i * 2.094 + 0.5) * 1.25]])} r={0.022} color="#d2b273" metal={0.5} rough={0.3} />
      <Cyl r={1.4} r2={1.15} h={0.18} position={[x, d - 0.06, 0]} color="#d2b273" metal={0.5} rough={0.32} brushed={4} /><group position={[x, d + 0.03, 0]}>{load}</group><Print text={name} size={0.36} position={[x, d - 0.52, 1.0]} color={c} /></group>;
  };
  return <>
    <Cyl r={1.5} h={0.28} position={[0, 0.14, 0]} color={INK} rough={0.4} /><Cyl r={0.13} h={4.6} position={[0, 2.4, 0]} color="#d2b273" metal={0.5} rough={0.3} /><mesh position={[0, 4.75, 0]} geometry={SHAPES.ball} scale={0.24} castShadow><meshStandardMaterial color="#d2b273" metalness={0.5} roughness={0.3} /></mesh>
    <group position={[0, 4.6, 0]} rotation={[0, 0, a]}><Box size={[2 * L + 0.2, 0.17, 0.2]} r={0.05} color="#d2b273" metal={0.5} rough={0.3} /></group>
    {pan(-1, left, MINED, names[0])}{pan(1, right, LAB, names[1])}
  </>;
};
export const Pile: React.FC<{n: number; seed: number}> = ({n, seed}) => <Gems warm="#dcd3c4" cool="#e9f0f6" items={Array.from({length: n}).map((_, i) => {
  const l = i < n * 0.6 ? 0 : i < n * 0.9 ? 1 : 2, r = Math.sqrt(rand(i, seed)) * (0.95 - l * 0.33), a = i * 2.4; return {p: [Math.cos(a) * r, 0.24 + l * 0.3, Math.sin(a) * r] as V3, s: 0.28, r: [rand(i, seed + 1) - 0.5, i, rand(i, seed + 2) - 0.5] as V3};
})} />;
export const Coins: React.FC<{n: number; start?: number; rate?: number; r?: number}> = ({n, start = -99, rate = 14, r = 0.62}) => {
  const t = useT(), m = useMat('#e0bf78', {metal: 0.5, rough: 0.34}), geo = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 56), []);
  return <Many geo={geo} mat={m} max={n} items={Array.from({length: n}).flatMap((_, i) => { const u = (t - start - i / rate) / 0.3; return u < 0 ? [] : [{p: [(rand(i) - 0.5) * 0.07, 0.08 + i * 0.165 + 2.5 * Math.max(0, 1 - u * u), (rand(i, 1) - 0.5) * 0.07] as V3, s: [r, 0.15, r] as V3}]; })} />;
};

/** Endless field of stones on small stands. */
export const Field: React.FC<{n?: number; gap?: number}> = ({n = 41, gap = 1.9}) => {
  const t = useT(), stand = useMat('#d8b5a6', {rough: 0.6}), geo = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 32), []), at: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) at.push([(i - (n - 1) / 2) * gap, 6 - j * gap]);
  return <><Many geo={geo} mat={stand} items={at.map(([x, z]) => ({p: [x, 0.12, z], s: [0.62, 0.24, 0.62]}))} /><Gems warm="#dcc3ae" cool="#e9f0f6" items={at.map(([x, z], i) => ({p: [x, 0.86, z], s: 0.6, r: [0.25, t * 0.5 + i, 0]}))} /></>;
};

/** A whistling pressure cooker and a pylon, from two earlier videos. */
export const Cooker: React.FC<{on: number}> = ({on}) => {
  const t = useT(), k = pop(t, on, 8, 11); if (t < on) return null;
  return <group scale={k}><Cyl r={1} r2={0.95} h={1.15} position={[0, 0.6, 0]} color="#d5d8dc" metal={0.92} rough={0.28} brushed={6} /><Cyl r={0.55} r2={1.04} h={0.2} position={[0, 1.28, 0]} color="#c4c8cd" metal={0.9} rough={0.3} /><Box size={[1.5, 0.16, 0.28]} position={[1.4, 1.1, 0]} r={0.07} color={INK} />
    <Cyl r={0.13} h={0.34} position={[0, 1.52 + 0.05 * Math.abs(Math.sin(t * 16)), 0]} color={BRASS} metal={0.9} rough={0.3} />{Array.from({length: 9}).map((_, i) => { const u = (t * 1.3 + i / 9) % 1; return <Halo key={i} position={[0.12 * Math.sin(i * 3 + t * 3) * u * 3, 1.8 + u * 1.5, 0]} size={0.4 + u * 1.2} color="#ffffff" on={0.28 * (1 - u)} />; })}</group>;
};
export const Pylon: React.FC<{on: number}> = ({on}) => {
  const t = useT(), k = pop(t, on, 8, 11); if (t < on) return null;
  const L: [V3, V3][] = [], w = (y: number) => 0.7 * (1 - y / 4.4);
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) L.push([[x * 0.7, 0, z * 0.7], [x * w(3.6), 3.6, z * w(3.6)]]);
  for (let i = 0; i < 4; i++) for (const z of [-1, 1]) { const a = i * 0.9, b = a + 0.9; L.push([[-w(a), a, z * w(a)], [w(b), b, z * w(b)]], [[w(a), a, z * w(a)], [-w(b), b, z * w(b)]]); }
  for (const y of [2.5, 3.2]) L.push([[-1.4, y, 0], [1.4, y, 0]]);
  return <group scale={k}><Rods lines={L} r={0.035} color="#5b6068" metal={0.6} />{[2.5, 3.2].map((y) => [-1.4, 1.4].map((x) => <React.Fragment key={`${y}${x}`}><Rods lines={[[[x, y, 0], [x, y - 0.3, 0]]]} r={0.06} color={LAB} /><Rods lines={[[[x, y - 0.3, -9], [x, y - 0.3, 6]]]} r={0.012} color={INK} /></React.Fragment>))}
    <Halo position={[1.4, 2.2, ((t * 5) % 10) - 5]} size={0.8} color="#ffe08a" on={0.8} /></group>;
};
export {lin, ramp};

/** A hanging LED bulb, for the link to the LED video. */
export const Bulb: React.FC<{position: V3; on: number; swing?: number}> = ({position, on, swing = 0}) => <group position={[position[0], position[1] + 5, position[2]]} rotation={[0, 0, swing]}><group position={[0, -5, 0]}>
  <Cyl r={0.02} h={6} position={[0, 3.9, 0]} color="#2b2a2c" seg={10} /><Cyl r={0.24} r2={0.26} h={0.42} position={[0, 0.82, 0]} color="#d5d8dc" metal={0.9} rough={0.3} /><Cyl r={0.27} r2={0.44} h={0.34} position={[0, 0.46, 0]} color="#f4f2ec" rough={0.45} />
  <mesh position={[0, 0.02, 0]} castShadow><sphereGeometry args={[0.55, 48, 32]} /><meshStandardMaterial color="#fbf6ea" roughness={0.35} emissive="#ffe2ad" emissiveIntensity={1.5 * on} /></mesh>
  <Halo position={[0, 0, 0.3]} size={4.2} color="#ffd48a" on={0.55 * on} /><pointLight color="#ffdca0" intensity={22 * on} distance={9} position={[0, -0.3, 0.8]} />
</group></group>;
