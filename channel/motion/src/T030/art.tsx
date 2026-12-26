// Props for the diamond video: price tags, price pillars, reactor, rocks, polishing wheel. All procedural.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {Gem} from '../three/Gem';
import {GLOW, pop, ramp, rand, useT, V3} from '../three/Stage';

export const MINED = '#2f6fed', LAB = '#ff4d5e', INK = '#1d2b53';

/** Paper price tag on a string; swings after it lands at time `on`. */
export const Tag: React.FC<{on: number; children: React.ReactNode; color: string; small?: string}> = ({on, children, color, small}) => {
  const t = useT(), k = pop(t, on);
  if (t < on) return null;
  const swing = Math.exp(-1.5 * (t - on)) * Math.sin((t - on) * 9) * 7 + Math.sin(t * 1.6) * 0.8;
  return (
    <div style={{transformOrigin: '50% -500px', transform: `translateY(${(1 - k) * -420}px) rotate(${swing}deg)`, perspective: 900}}>
      <svg width={430} height={250} viewBox="0 -70 430 250" style={{overflow: 'visible', filter: 'drop-shadow(0 16px 14px rgba(70,25,0,.35))'}}>
        <path d="M215 26 V -900" stroke={INK} strokeWidth={5} fill="none" />
        <path d="M150 0 H280 L330 34 H400 a22 22 0 0 1 22 22 V156 a22 22 0 0 1 -22 22 H30 a22 22 0 0 1 -22 -22 V56 a22 22 0 0 1 22 -22 H100 Z" fill="#fff" />
        <path d="M8 150 H422 V156 a22 22 0 0 1 -22 22 H30 a22 22 0 0 1 -22 -22 Z" fill={color} />
        <circle cx={215} cy={24} r={11} fill={color} />
        <text x={215} y={small ? 100 : 128} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={82} letterSpacing={-3} fill={INK}>{children}</text>
        {small && <text x={215} y={142} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={23} letterSpacing={2} fill="#8b93a7">{small}</text>}
      </svg>
    </div>
  );
};

export const Box: React.FC<{size: V3; position?: V3; rotation?: V3; r?: number; color: string; rough?: number; metal?: number; emissive?: string; glow?: number; clip?: THREE.Plane[]}> = (
  {size, position, rotation, r = 0.05, color, rough = 0.55, metal = 0, emissive = '#000000', glow = 0, clip}) => {
  const geo = useMemo(() => new RoundedBoxGeometry(size[0], size[1], size[2], 4, r), [...size, r]);
  return <mesh geometry={geo} position={position} rotation={rotation} castShadow receiveShadow>
    <meshStandardMaterial color={color} roughness={rough} metalness={metal} emissive={emissive} emissiveIntensity={glow} clippingPlanes={clip ?? null} clipShadows /></mesh>;
};

/** Round plinth under a stone. */
export const Plinth: React.FC<{position: V3; r: number; h: number; color: string}> = ({position, r, h, color}) => {
  const geo = useMemo(() => {
    const b = 0.05, p = [[0, 0], [r, 0], [r, h - b], [r - b * 0.3, h - b * 0.3], [r - b, h], [0, h]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(p, 96);
  }, [r, h]);
  return <mesh geometry={geo} position={position} castShadow receiveShadow><meshStandardMaterial color={color} roughness={0.5} side={THREE.DoubleSide} /></mesh>;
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

/** Weathered rock: an icosahedron pushed around by noise. */
export const Rock: React.FC<{position: V3; size: number; seed: number; color: string; glow?: number}> = ({position, size, seed, color, glow = 0}) => {
  const geo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      const n = Math.sin(v.x * 3.1 + seed) * Math.sin(v.y * 2.7 + seed * 2) * Math.sin(v.z * 3.3 + seed * 3) + 0.35 * Math.sin(v.x * 8 + seed) * Math.sin(v.y * 7) * Math.sin(v.z * 9);
      v.multiplyScalar(1 + 0.34 * n); p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals(); return g;
  }, [seed]);
  return <mesh geometry={geo} position={position} scale={size} rotation={[seed, seed * 2, 0]} castShadow receiveShadow>
    <meshStandardMaterial color={color} roughness={0.85} flatShading emissive="#ff5a00" emissiveIntensity={glow} /></mesh>;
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
    return <Gem key={i} position={[p[0], y, p[2]]} scale={r * 0.95} gain={1.1} warm="#ffb0a0" cool="#cfe4ff"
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

/** Small source line, bottom left. */
export const Source: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: 40, bottom: 28, fontSize: 24, fontWeight: 700, color: INK, background: 'rgba(255,255,255,.82)', padding: '6px 14px', borderRadius: 10}}>{children}</div>
);

export const growth = (t: number, a: number, b: number) => ramp(t, a, b, 0, 1, (x) => x);
