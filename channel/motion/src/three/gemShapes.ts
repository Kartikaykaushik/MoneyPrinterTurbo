// Cut stones as sets of facet planes (n·p <= d). The same planes build the mesh and drive the ray tracing in Gem.tsx.
import * as THREE from 'three';
import {ConvexGeometry} from 'three/examples/jsm/geometries/ConvexGeometry.js';

export type Plane = [number, number, number, number];
const D = Math.PI / 180;

/** Facet tilted `tilt`° from horizontal, facing azimuth `az`°, touching radius r at height y. */
const facet = (tilt: number, az: number, r: number, y: number, down = false): Plane => {
  const s = Math.sin(tilt * D), c = Math.cos(tilt * D) * (down ? -1 : 1);
  return [s * Math.cos(az * D), c, s * Math.sin(az * D), s * r + c * y];
};
const ring = (n: number, off: number, make: (az: number) => Plane) => Array.from({length: n}, (_, i) => make(off + (i * 360) / n));

/** Round brilliant: girdle radius 1, 57% table, 34.5° crown, 40.75° pavilion. */
export const brilliant = (): Plane[] => {
  const g = 0.02, table = 0.57, k = Math.cos(11.25 * D);
  const top = g + (1 - table) * Math.tan(34.5 * D);
  return [
    [0, 1, 0, top],
    ...ring(8, 0, (a) => facet(34.5, a, 1, g)),
    ...ring(8, 22.5, (a) => facet(22, a, table * Math.cos(22.5 * D), top)),
    ...ring(16, 11.25, (a) => facet(40.2, a, k, g)),
    ...ring(16, 11.25, (a) => [Math.cos(a * D), 0, Math.sin(a * D), k] as Plane),
    ...ring(8, 0, (a) => facet(40.75, a, 1, -g, true)),
    ...ring(16, 11.25, (a) => facet(42.1, a, k, -g, true)),
  ];
};

/** Uncut stone: an octahedron with blunted corners and slightly uneven faces. */
export const rough = (): Plane[] => {
  const out: Plane[] = [];
  let i = 0;
  for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) {
    const v = new THREE.Vector3(x + 0.12 * Math.sin(i * 2.1), y * 0.9 + 0.1 * Math.cos(i * 1.7), z + 0.12 * Math.sin(i * 3.3)).normalize();
    out.push([v.x, v.y, v.z, 0.6 + 0.04 * Math.sin(i++ * 5)]);
  }
  for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]) out.push([x, y, z, 0.86]);
  return [...out, [0, 1, 0, 0.92], [0, -1, 0, 0.92]];
};

/** Lab crystal as it leaves the reactor: a square tablet with cut edges. */
export const tablet = (h = 0.32): Plane[] => [
  [0, 1, 0, h], [0, -1, 0, h],
  ...ring(4, 0, (a) => [Math.cos(a * D), 0, Math.sin(a * D), 0.8] as Plane),
  ...ring(4, 45, (a) => [Math.cos(a * D), 0, Math.sin(a * D), 1.02] as Plane),
  ...ring(4, 0, (a) => facet(45, a, 0.72, h)),
];

export const hull = (planes: Plane[]) => {
  const pts: THREE.Vector3[] = [];
  const v = planes.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const c = new THREE.Vector3();
  for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) {
    const ij = new THREE.Vector3().crossVectors(v[i], v[j]);
    if (ij.lengthSq() < 1e-6) continue;
    for (let k = j + 1; k < v.length; k++) {
      const det = ij.dot(v[k]);
      if (Math.abs(det) < 1e-5) continue;
      const p = ij.clone().multiplyScalar(planes[k][3])
        .addScaledVector(c.crossVectors(v[j], v[k]), planes[i][3])
        .addScaledVector(c.crossVectors(v[k], v[i]), planes[j][3]).divideScalar(det);
      if (planes.every(([x, y, z, d]) => x * p.x + y * p.y + z * p.z <= d + 1e-4) && !pts.some((q) => q.distanceToSquared(p) < 1e-6)) pts.push(p);
    }
  }
  return new ConvexGeometry(pts);
};
