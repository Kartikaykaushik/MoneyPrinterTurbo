// Building blocks for 3D scenes: instanced copies, rods between two points, cylinders, glass, glowing discs.
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {Cut, gemGeometry, gemMaterial} from './Gem';
import {GLOW, grain, V3} from './Stage';

export type Item = {p: V3; s: number | V3; r?: V3; c?: string};
/** Many copies of one shape in a single draw call. Items may change every frame; `max` is the most there will be. */
export const Many: React.FC<{geo: THREE.BufferGeometry; mat: THREE.Material; items: Item[]; max?: number; shadow?: boolean}> = ({geo, mat, items, max, shadow = true}) => {
  const room = max ?? items.length;
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(geo, mat, Math.max(1, room));
    m.frustumCulled = false; m.castShadow = shadow; m.receiveShadow = shadow;
    return m;
  }, [geo, mat, room, shadow]);
  useEffect(() => () => { mesh.dispose(); }, [mesh]);
  const o = new THREE.Object3D(), col = new THREE.Color();
  mesh.count = Math.min(room, items.length);
  for (let i = 0; i < mesh.count; i++) {
    const {p, s, r, c} = items[i];
    o.position.set(...p); o.rotation.set(...(r ?? [0, 0, 0])); if (typeof s === 'number') o.scale.setScalar(s); else o.scale.set(...s);
    o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); if (c) mesh.setColorAt(i, col.set(c));
  }
  mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return <primitive object={mesh} />;
};
const BALL = new THREE.SphereGeometry(1, 24, 16), ROD = new THREE.CylinderGeometry(1, 1, 1, 14), CUBE = new THREE.BoxGeometry(1, 1, 1);
export const SHAPES = {ball: BALL, rod: ROD, cube: CUBE};
export const useMat = (color: string, {rough = 0.45, metal = 0, emissive = '#000000', glow = 0, clear = 0} = {}) =>
  useMemo(() => new THREE.MeshPhysicalMaterial({color, roughness: rough, metalness: metal, emissive, emissiveIntensity: glow, clearcoat: clear, clearcoatRoughness: 0.3}), [color, rough, metal, emissive, glow, clear]);

export const Gems: React.FC<{items: Item[]; max?: number; cut?: Cut; warm?: string; cool?: string; tint?: string}> = ({items, max, cut = 'brilliant', ...look}) => {
  const key = JSON.stringify(look), mat = useMemo(() => gemMaterial(cut, look), [cut, key]);
  return <Many geo={gemGeometry(cut)} mat={mat} items={items} max={max} />;
};

/** Rotation that lays a unit rod between two points. */
export const between = (p: V3, q: V3, r: number, c?: string): Item => {
  const v = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), d = v.length();
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.divideScalar(d || 1)));
  return {p: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], s: [r, d, r], r: [e.x, e.y, e.z], c};
};
export const Rods: React.FC<{lines: [V3, V3][]; r: number; color: string; metal?: number; rough?: number}> = ({lines, r, color, metal = 0, rough = 0.5}) =>
  <Many geo={ROD} mat={useMat(color, {metal, rough})} items={lines.map(([p, q]) => between(p, q, r))} />;

export const Cyl: React.FC<{r: number; r2?: number; h: number; position?: V3; rotation?: V3; color: string; metal?: number; rough?: number; seg?: number; emissive?: string; glow?: number; brushed?: number}> = (
  {r, r2, h, position, rotation, color, metal = 0, rough = 0.5, seg = 72, emissive = '#000000', glow = 0, brushed = 1}) =>
  <mesh position={position} rotation={rotation} castShadow receiveShadow><cylinderGeometry args={[r, r2 ?? r, h, seg]} />
    <meshStandardMaterial color={color} metalness={metal} roughness={rough} roughnessMap={grain(brushed)} emissive={emissive} emissiveIntensity={glow} /></mesh>;

export const Ring: React.FC<{r: number; w: number; position?: V3; rotation?: V3; color: string; metal?: number; rough?: number}> = ({r, w, position, rotation, color, metal = 0.9, rough = 0.3}) =>
  <mesh position={position} rotation={rotation} castShadow receiveShadow><torusGeometry args={[r, w, 20, 96]} /><meshStandardMaterial color={color} metalness={metal} roughness={rough} /></mesh>;

/** Thin clear glass. */
export const glass = (opacity = 0.16, color = '#e8f1f5') => ({color, transparent: true, opacity, roughness: 0.04, metalness: 0, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide} as const);

/** Straight beam of light between two points. */
export const Beam: React.FC<{from: V3; to: V3; r: number; color: string; on?: number}> = ({from, to, r, color, on = 1}) => {
  const b = between(from, to, r);
  if (on < 0.01) return null;
  return <mesh position={b.p} rotation={b.r} scale={b.s as V3} geometry={ROD}><meshBasicMaterial color={new THREE.Color(color).multiplyScalar(on)} {...GLOW} toneMapped={false} /></mesh>;
};

/** Soft round glow facing the camera. */
export const Halo: React.FC<{position: V3; size: number; color: string; on: number}> = ({position, size, color, on}) => {
  const map = useMemo(() => {
    const n = 128, d = new Uint8Array(n * n * 4);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const r = Math.hypot((i + 0.5) / n * 2 - 1, (j + 0.5) / n * 2 - 1), v = Math.round(255 * Math.max(0, 1 - r) ** 2.2); d.set([v, v, v, 255], (j * n + i) * 4); }
    const m = new THREE.DataTexture(d, n, n); m.magFilter = m.minFilter = THREE.LinearFilter; m.needsUpdate = true; return m;
  }, []);
  if (on < 0.01) return null;
  return <sprite position={position} scale={size}><spriteMaterial map={map} color={new THREE.Color(color).multiplyScalar(on)} {...GLOW} toneMapped={false} /></sprite>;
};
