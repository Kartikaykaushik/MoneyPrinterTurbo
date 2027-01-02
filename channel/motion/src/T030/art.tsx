// Props for the diamond video: price tags, price pillars, reactor, rocks, polishing wheel. All procedural.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {Gem} from '../three/Gem';
import {GLOW, grain, pop, Print, ramp, rand, useT, V3} from '../three/Stage';

export const MINED = '#3b5573', LAB = '#b86952', INK = '#262a33', BRASS = '#b59b70', STONE = '#e4dccf';

/** Card price tag hanging on a string; drops in at time `on` and swings to rest. */
export const Tag: React.FC<{on: number; at: V3; color: string; price: string; small: string}> = ({on, at, color, price, small}) => {
  const t = useT();
  if (t < on) return null;
  const k = pop(t, on, 7, 10), swing = Math.exp(-1.5 * (t - on)) * Math.sin((t - on) * 7) * 0.09 + Math.sin(t * 1.6) * 0.008;
  return <group position={[at[0], at[1] + 6 + (1 - k) * 2.2, at[2]]} rotation={[swing * 0.5, Math.sin(t * 0.9) * 0.05, swing]}>
    <group position={[0, -6, 0]}>
      <mesh position={[0, 3.36, 0]} castShadow><cylinderGeometry args={[0.012, 0.012, 6, 8]} /><meshStandardMaterial color="#6b5a45" roughness={0.9} /></mesh>
      <Box size={[1.62, 0.8, 0.05]} color="#fbf8f2" r={0.025} rough={0.85} />
      <Box size={[1.62, 0.1, 0.054]} position={[0, -0.35, 0]} color={color} r={0.02} rough={0.7} />
      <mesh position={[0, 0.33, 0.028]}><torusGeometry args={[0.035, 0.012, 10, 32]} /><meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.3} /></mesh>
      <Print text={price} size={0.36} position={[0, 0.05, 0.03]} color={INK} />
      <Print text={small} size={0.088} position={[0, -0.215, 0.03]} color="#7b7468" weight={700} spacing={0.06} />
    </group>
  </group>;
};

export const Box: React.FC<{size: V3; position?: V3; rotation?: V3; r?: number; color: string; rough?: number; metal?: number; emissive?: string; glow?: number; clip?: THREE.Plane[]; bump?: number}> = (
  {size, position, rotation, r = 0.05, color, rough = 0.55, metal = 0, emissive = '#000000', glow = 0, clip, bump = 0.4}) => {
  const geo = useMemo(() => new RoundedBoxGeometry(size[0], size[1], size[2], 4, r), [...size, r]);
  return <mesh geometry={geo} position={position} rotation={rotation} castShadow receiveShadow>
    <meshStandardMaterial color={color} roughness={rough} metalness={metal} emissive={emissive} emissiveIntensity={glow} clippingPlanes={clip ?? null} clipShadows bumpMap={grain()} bumpScale={bump} roughnessMap={grain()} /></mesh>;
};

/** Round plinth under a stone. */
export const Plinth: React.FC<{position: V3; r: number; h: number; color: string}> = ({position, r, h, color}) => {
  const geo = useMemo(() => {
    const b = 0.05, p = [[0, 0], [r, 0], [r, h - b], [r - b * 0.3, h - b * 0.3], [r - b, h], [0, h]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(p, 96);
  }, [r, h]);
  return <mesh geometry={geo} position={position} castShadow receiveShadow><meshPhysicalMaterial color={color} roughness={0.5} roughnessMap={grain()} bumpMap={grain(1, 2)} bumpScale={0.8} clearcoat={0.25} clearcoatRoughness={0.35} side={THREE.DoubleSide} /></mesh>;
};

const ABOVE_FLOOR = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)];
/** A square pillar whose visible height is a price: one block per $1,000. It sinks through a slot in the floor. */
export const Pillar: React.FC<{x: number; full: number; height: number; color: string; light: string; w?: number}> = ({x, full, height, color, light, w = 1.5}) => (
  <group position={[x, height - full, 0]}>
    {Array.from({length: Math.ceil(full)}).map((_, i) => {
      const top = full - i, h = Math.min(1, top) - 0.05;
      return <Box key={i} size={[w, h, w]} position={[0, top - h / 2 - 0.025, 0]} r={0.045} color={i % 2 ? light : color} rough={0.42} clip={ABOVE_FLOOR} />;
    })}
    <group position={[0, full - height, 0]}>
      {[[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, b], i) => <Box key={i} size={a ? [0.14, 0.12, w + 0.36] : [w + 0.36, 0.12, 0.14]} position={[a * (w / 2 + 0.11), 0.05, b * (w / 2 + 0.11)]} r={0.03} color="#ffffff" />)}
    </group>
  </group>
);

const smooth = (g: THREE.BufferGeometry) => { const uv = g.attributes.uv; const m = mergeVertices(new THREE.BufferGeometry().setAttribute('position', g.attributes.position).setAttribute('uv', uv), 1e-4); m.computeVertexNormals(); return m; };

/** Weathered rock: an icosahedron pushed around by noise. */
export const Rock: React.FC<{position: V3; size: number; seed: number; color: string; glow?: number}> = ({position, size, seed, color, glow = 0}) => {
  const geo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 13), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      const n = Math.sin(v.x * 3.1 + seed) * Math.sin(v.y * 2.7 + seed * 2) * Math.sin(v.z * 3.3 + seed * 3) + 0.35 * Math.sin(v.x * 8 + seed) * Math.sin(v.y * 7) * Math.sin(v.z * 9);
      const fine = Math.abs(Math.sin(v.x * 17 + seed * 3) * Math.sin(v.y * 19 + seed) * Math.sin(v.z * 15)) * 0.12 + Math.abs(Math.sin(v.x * 6 + v.y * 7 + seed)) * 0.1;
      v.multiplyScalar(1 + 0.34 * n - fine); p.setXYZ(i, v.x, v.y, v.z);
    }
    return smooth(g);
  }, [seed]);
  return <mesh geometry={geo} position={position} scale={size} rotation={[seed, seed * 2, 0]} castShadow receiveShadow>
    <meshStandardMaterial color={color} roughness={0.95} map={grain(1, 3)} bumpMap={grain(1, 3)} bumpScale={6} emissive="#c9702e" emissiveIntensity={glow} /></mesh>;
};

/** Ball of glowing gas over the seeds. */
export const Plasma: React.FC<{position: V3; r: number; on: number}> = ({position, r, on}) => {
  const t = useT();
  const mat = useMemo(() => new THREE.ShaderMaterial({
    ...GLOW, uniforms: {t: {value: 0}, on: {value: 1}},
    vertexShader: 'varying vec3 n; varying vec3 e; varying vec3 p; void main(){ p=position; vec4 m=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); e=normalize(-m.xyz); gl_Position=projectionMatrix*m; }',
    fragmentShader: `varying vec3 n; varying vec3 e; varying vec3 p; uniform float t; uniform float on;
      void main(){ float f=max(dot(n,e),0.); float w=.5+.5*sin(p.x*7.+t*5.+sin(p.y*9.-t*4.)*1.6)*sin(p.z*6.-t*3.);
      vec3 c=mix(vec3(.75,.12,1.),vec3(1.,.78,1.),pow(f,2.2)); gl_FragColor=vec4(c*(pow(f,1.7)*(.42+.2*w))*on,1.); }`,
  }), []);
  mat.uniforms.t.value = t; mat.uniforms.on.value = on;
  return <group position={position} scale={[1, 0.62, 1]}>
    <mesh material={mat} scale={r * (1 + 0.02 * Math.sin(t * 11))}><sphereGeometry args={[1, 64, 40]} /></mesh>
    <mesh material={mat} scale={r * 1.45}><sphereGeometry args={[1, 64, 40]} /></mesh>
    <pointLight color="#d25bff" intensity={26 * on} distance={14} position={[0, -0.2, 0]} />
  </group>;
};

/** Small stones that fall and settle into a heap; stone i lands at `start + i*gap`. */
export const Heap: React.FC<{start: number; gap: number; count: number; r?: number; drop?: number}> = ({start, gap, count, r = 0.36, drop = 7}) => {
  const t = useT();
  const spots = useMemo(() => {
    const out: V3[] = [];
    for (let layer = 0, w = 6; w > 0; layer++, w--) {
      const ring: V3[] = [];
      for (let i = 0; i < w * 2 + 1; i++) for (let j = 0; j < w * 2 + 1; j++) {
        const x = (i - w) * r * 1.42 + (rand(i * 31 + j, layer) - 0.5) * r * 0.5, z = (j - w) * r * 1.42 + (rand(i * 17 + j, layer + 9) - 0.5) * r * 0.5;
        if (Math.hypot(x, z) < w * r * 1.42) ring.push([x, r * 0.62 + layer * r * 0.82, z]);
      }
      ring.sort((a, b) => rand(a[0] * 91 + a[2] * 37) - rand(b[0] * 91 + b[2] * 37));
      out.push(...ring);
    }
    return out;
  }, [r]);
  return <>{spots.slice(0, count).map((p, i) => {
    const land = start + i * gap, d = land - t;
    if (d > 0.75) return null;
    const y = d > 0 ? p[1] + drop * (1 - (1 - d / 0.75) ** 2) : p[1] + 0.22 * Math.exp(9 * d) * Math.abs(Math.sin(d * 14));
    const spin = Math.max(d, 0) * 6;
    return <Gem key={i} position={[p[0], y, p[2]]} scale={r * 0.95} warm="#d9cbbb" cool="#e6eef8"
      rotation={[(rand(i, 3) - 0.5) * 1.5 + spin, rand(i, 4) * 6 + t * 0.12, (rand(i, 5) - 0.5) * 1.5 + spin * 0.6]} />;
  })}</>;
};

/** Hot metal-dust streaks thrown from `from` along +x. */
export const Sparks: React.FC<{from: V3; start: number; n?: number}> = ({from, start, n = 170}) => {
  const t = useT();
  if (t < start) return null;
  return <>{Array.from({length: n}).map((_, i) => {
    const life = 0.35 + rand(i, 1) * 0.45, ph = (t - start + rand(i, 2) * life) / life, k = Math.floor(ph), u = ph - k;
    if ((t - start) < u * life) return null;
    const s = i * 7 + k * 31, vx = 3.5 + rand(s, 3) * 5, vy = 0.5 + rand(s, 4) * 3.4, vz = (rand(s, 5) - 0.5) * 3.2, q = u * life;
    const dy = vy - 9 * q;
    return <mesh key={i} position={[from[0] + vx * q, Math.max(from[1] - 0.05, from[1] + vy * q - 4.5 * q * q), from[2] + vz * q]} rotation={[0, -Math.atan2(vz, vx), Math.atan2(dy, vx)]}>
      <boxGeometry args={[0.24 * (1 - u * 0.6), 0.011, 0.011]} /><meshBasicMaterial color={u < 0.35 ? '#fffbe0' : u < 0.7 ? '#ffd23c' : '#ff8a1e'} toneMapped={false} transparent opacity={1 - u * u} /></mesh>;
  })}</>;
};

/** Reactor floor with its seeds; `grow(i)` is the height of crystal i, `lift` raises them off the plate. */
export const Bed: React.FC<{grow: (i: number) => number; lift?: number}> = ({grow, lift = 0}) => <>
    <mesh position={[0, -0.22, 0]} castShadow receiveShadow><cylinderGeometry args={[2.35, 2.5, 0.5, 96]} /><meshStandardMaterial color="#b4b7be" metalness={0.95} roughness={0.42} roughnessMap={grain(6)} /></mesh>
    <mesh position={[0, 0.06, 0]} receiveShadow><cylinderGeometry args={[1.95, 1.95, 0.08, 96]} /><meshStandardMaterial color="#55575f" metalness={0.85} roughness={0.5} roughnessMap={grain(6)} /></mesh>
    {Array.from({length: 16}).map((_, i) => <mesh key={i} position={[Math.cos(i * Math.PI / 8) * 2.17, 0.05, Math.sin(i * Math.PI / 8) * 2.17]} castShadow><cylinderGeometry args={[0.07, 0.07, 0.09, 6]} /><meshStandardMaterial color="#eef0f7" metalness={0.9} roughness={0.25} /></mesh>)}
    {Array.from({length: 25}).map((_, i) => {
      const x = (i % 5) - 2, z = Math.floor(i / 5) - 2;
      if (Math.hypot(x, z) > 2.5) return null;
      const h = grow(i);
      if (h <= 0) return null;
      return <Gem key={i} cut="tablet" position={[x * 0.62, 0.1 + lift + 0.32 * 0.26 * h * 3.1, z * 0.62]} rotation={[0, 0, 0]} scale={[0.29, 0.26 * h * 3.1, 0.29]} warm="#c9b4dd" cool="#f4efff" />;
    })}
</>;

/** Spinning polishing wheel, and the arm that holds a stone on it. */
export const Lap: React.FC<{spin: number}> = ({spin}) => <>
    <group rotation={[0, spin, 0]}>
      <mesh position={[0, 0, 0]} castShadow receiveShadow><cylinderGeometry args={[3, 3, 0.3, 128]} /><meshStandardMaterial color="#8b8f95" metalness={0.95} roughness={0.5} roughnessMap={grain(8)} bumpMap={grain(8)} bumpScale={0.3} /></mesh>
      {Array.from({length: 5}).map((_, i) => <mesh key={i} position={[0, 0.152, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.9 + i * 0.44, 0.93 + i * 0.44, 128]} /><meshStandardMaterial color="#5f6369" metalness={0.9} roughness={0.45} /></mesh>)}
      <mesh position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.42, 0.5, 0.3, 6]} /><meshStandardMaterial color={BRASS} metalness={0.95} roughness={0.3} /></mesh>
    </group>
    <mesh position={[0, -0.33, 0]} castShadow receiveShadow><cylinderGeometry args={[3.3, 3.45, 0.34, 96]} /><meshStandardMaterial color={INK} roughness={0.5} /></mesh>
</>;
export const Arm: React.FC<{position: V3; turn?: number; color?: string}> = ({position, turn = 0, color = INK}) => (
    <group position={position} rotation={[0, turn, 0]}>
      <Gem position={[0, 0, 0]} rotation={[0.12, 0.5, 0.72]} scale={0.6} warm="#d3d8cd" cool="#f3f7fa" />
      <group rotation={[0, 0, 0.72]}>
        <mesh position={[0, 0.42, 0]} castShadow><cylinderGeometry args={[0.2, 0.34, 0.36, 32]} /><meshStandardMaterial color={BRASS} metalness={0.95} roughness={0.28} /></mesh>
        <mesh position={[0, 1.0, 0]} castShadow><cylinderGeometry args={[0.1, 0.1, 1, 24]} /><meshStandardMaterial color="#eef1f6" metalness={0.9} roughness={0.22} /></mesh>
      </group>
      <Box size={[3.6, 0.26, 0.42]} position={[-2.65, 1.2, 0]} color={color} r={0.1} rough={0.4} />
    </group>
);

/** Small source line, bottom left. */
export const Source: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: 40, bottom: 28, maxWidth: 560, lineHeight: 1.25, fontSize: 24, fontWeight: 700, color: '#fff', background: 'rgba(34,36,42,.62)', padding: '6px 14px', borderRadius: 9}}>{children}</div>
);

export const growth = (t: number, a: number, b: number) => ramp(t, a, b, 0, 1, (x) => x);
