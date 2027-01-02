// 3D stage for the channel's videos: one canvas per shot, a keyframed camera that never fully stops, soft shadows on a
// floor that takes the background's colour, and flat labels pinned to points in the 3D scene.
import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {AbsoluteFill, Easing, getInputProps, interpolate, staticFile, useCurrentFrame, useDelayRender} from 'remotion';
import {FPS} from '../kit';
import {Backdrop, Film} from './Film';

export type V3 = [number, number, number];
export type CamKey = {t: number; pos: V3; look: V3; fov?: number; ease?: (x: number) => number};
export const W = 1920, H = 1080;

export const useT = () => useCurrentFrame() / FPS;
export const ramp = (t: number, a: number, b: number, from = 0, to = 1, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
/** Overshooting arrival, 0→1, from time a. */
export const pop = (t: number, a: number, speed = 9, wobble = 13) =>
  t <= a ? 0 : 1 - Math.exp(-speed * (t - a)) * Math.cos(wobble * (t - a));
export const rand = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export const cameraAt = (keys: CamKey[], t: number): {pos: V3; look: V3; fov: number} => {
  const n = Math.max(0, Math.min(keys.length - 2, keys.findLastIndex((k) => k.t <= t)));
  const a = keys[n], b = keys[n + 1] ?? a;
  const p = b === a ? 0 : ramp(t, a.t, b.t, 0, 1, b.ease ?? Easing.inOut(Easing.quad));
  const l = (x: V3, y: V3) => x.map((v, i) => mix(v, y[i], p)) as V3;
  const pos = l(a.pos, b.pos);
  const d = Math.hypot(...pos.map((v, i) => v - b.look[i])) * 0.006;
  return {
    pos: [pos[0] + d * Math.sin(t * 0.9), pos[1] + d * Math.sin(t * 1.3 + 1), pos[2]],
    look: l(a.look, b.look), fov: mix(a.fov ?? 30, b.fov ?? a.fov ?? 30, p),
  };
};

const Rig: React.FC<{keys: CamKey[]; env: number}> = ({keys, env}) => {
  const {camera, gl, scene} = useThree();
  const c = cameraAt(keys, useT());
  const cam = camera as THREE.PerspectiveCamera;
  gl.localClippingEnabled = true;
  cam.position.set(...c.pos); cam.fov = c.fov; cam.near = 0.05; cam.far = 200;
  cam.lookAt(...c.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  useLayoutEffect(() => {
    const p = new THREE.PMREMGenerator(gl);
    scene.environment = p.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = env;
    return () => p.dispose();
  }, [gl, scene, env]);
  return null;
};

/** Screen position of a 3D point, for labels. `s` shrinks with distance. */
export const project = (keys: CamKey[], t: number, p: V3) => {
  const c = cameraAt(keys, t);
  const cam = new THREE.PerspectiveCamera(c.fov, W / H, 0.05, 200);
  cam.position.set(...c.pos); cam.lookAt(...c.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(cam);
  return {x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, s: 1 / Math.max(0.1, cam.position.distanceTo(new THREE.Vector3(...p))), front: v.z < 1};
};

export const Pin: React.FC<{keys: CamKey[]; at: V3; size?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({keys, at, size = 5, children, style}) => {
  const p = project(keys, useT(), at);
  if (!p.front) return null;
  return <div style={{position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%,-50%) scale(${p.s * size})`, ...style}}>{children}</div>;
};

export const Stage: React.FC<{
  keys: CamKey[]; bg: Backdrop; children: React.ReactNode; overlay?: React.ReactNode; floor?: number | null; shadow?: number;
  sun?: V3; sunColor?: string; sunPower?: number; sunSize?: number; sky?: number; env?: number; reach?: number;
  focus?: V3; lens?: number;
}> = ({keys, bg, children, overlay, floor = 0, shadow = 0.6, sun = [4, 9, 5], sunColor = '#fff1dc', sunPower = 1.9, sunSize = 1.3, sky = 1.1, env = 0.45, reach = 9, focus, lens = 0.004}) => {
  const frame = useCurrentFrame();
  const {exposures = EXPOSURES} = getInputProps() as {exposures?: number};
  const ready = useFonts();
  // A shot that has just been cut to must not be captured before its first picture exists. Taken while rendering,
  // because an effect runs too late.
  const {delayRender, continueRender} = useDelayRender();
  const [hold] = useState(() => delayRender('First picture of a new shot'));
  useEffect(() => () => continueRender(hold), []);
  const sunRef = useRef<THREE.DirectionalLight>(null), skyRef = useRef<THREE.DirectionalLight>(null);
  const now = cameraAt(keys, frame / FPS), aim = focus ?? now.look;
  const aperture = lens * Math.hypot(...now.pos.map((v, i) => v - aim[i])); // same softness at any distance
  const box = {'shadow-camera-left': -reach, 'shadow-camera-right': reach, 'shadow-camera-top': reach, 'shadow-camera-bottom': -reach, 'shadow-camera-far': 40, 'shadow-bias': -0.0006, 'shadow-normalBias': 0.02} as object;
  return (
    <AbsoluteFill style={{background: bg.outer}}>
      {ready && <ThreeCanvas flat width={W} height={H} dpr={Math.max(1, window.devicePixelRatio)} shadows={{type: THREE.PCFShadowMap}} gl={{antialias: false, alpha: false, preserveDrawingBuffer: true}}>
        <Rig keys={keys} env={env} />
        <directionalLight ref={sunRef} position={sun} color={sunColor} intensity={sunPower} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={2} {...box} />
        <directionalLight ref={skyRef} position={[0, 12, 0]} color="#eef3ff" intensity={sky} castShadow shadow-mapSize={[1024, 1024]} shadow-radius={3} {...box} />
        {floor !== null && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, floor, 0]} receiveShadow><planeGeometry args={[120, 120]} /><shadowMaterial opacity={shadow} color="#1f1710" /></mesh>}
        {children}
        <Film n={exposures} bg={bg} focus={new THREE.Vector3(...aim)} aperture={aperture} sun={new THREE.Vector3(...sun)} sunSize={sunSize} sunRef={sunRef} skyRef={skyRef} seed={frame % 61} onFirst={() => continueRender(hold)} />
      </ThreeCanvas>}
      {overlay}
    </AbsoluteFill>
  );
};

/** Exposures averaged into each frame. `--props='{"exposures":8}'` makes a fast draft. */
export const EXPOSURES = 32;

const useFonts = () => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([['700', 'Bold'], ['800', 'ExtraBold']].map(([weight, name]) => new FontFace('Inter3D', `url(${staticFile(`fonts/Inter-${name}.otf`)})`, {weight}).load()))
      .then((all) => { all.forEach((x) => (document.fonts as unknown as Set<FontFace>).add(x)); setReady(true); });
  }, []);
  return ready;
};

/** Text printed on a surface: real geometry, so it takes the scene's focus and perspective. `size` is the cap line height in world units. */
export const Print: React.FC<{text: string; size: number; position: V3; rotation?: V3; color?: string; weight?: 700 | 800; opacity?: number; spacing?: number; align?: 'center' | 'left'}> = (
  {text, size, position, rotation, color = '#ffffff', weight = 800, opacity = 1, spacing = -0.03, align = 'center'}) => {
  const {map, ratio} = useMemo(() => {
    const px = 200, c = document.createElement('canvas'), x = c.getContext('2d')!;
    const set = () => { x.font = `${weight} ${px}px Inter3D`; (x as unknown as {letterSpacing: string}).letterSpacing = `${spacing * px}px`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; };
    set(); c.width = Math.ceil(x.measureText(text).width + px * 0.2); c.height = px * 1.3; set();
    x.fillStyle = '#fff'; x.fillText(text, c.width / 2, px * 1.01);
    const m = new THREE.CanvasTexture(c); m.anisotropy = 8; m.generateMipmaps = true;
    return {map: m, ratio: c.width / c.height};
  }, [text, weight, spacing]);
  useEffect(() => () => map.dispose(), [map]);
  const h = size * 1.3;
  return <mesh position={align === 'left' ? [position[0] + (h * ratio) / 2, position[1], position[2]] : position} rotation={rotation}><planeGeometry args={[h * ratio, h]} />
    <meshBasicMaterial color={color} alphaMap={map} transparent opacity={opacity} depthWrite={false} polygonOffset polygonOffsetFactor={-2} /></mesh>;
};

/** Repeating cloud noise for bump and roughness, so no surface is perfectly clean. `stretch` > 1 gives brushed metal. */
export const grain = (stretch = 1, repeat = 1) => {
  const key = `${stretch}/${repeat}`;
  if (grains.has(key)) return grains.get(key)!;
  const n = 256, d = new Uint8Array(n * n * 4), at = (x: number, y: number, p: number) => rand((x % p) * 57 + (y % p) * 131 + p, 7);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let v = 0, a = 0.5;
    for (const p of [8, 16, 32, 64, 128]) {
      const x = i / n * p, y = ((j / n) * p * stretch) % p, xi = Math.floor(x), yi = Math.floor(y), s = (q: number) => q * q * (3 - 2 * q), u = s(x - xi), w = s(y - yi);
      v += a * mix(mix(at(xi, yi, p), at(xi + 1, yi, p), u), mix(at(xi, yi + 1, p), at(xi + 1, yi + 1, p), u), w); a *= 0.6;
    }
    const q = Math.round(Math.min(1, v / 1.15) * 255); d.set([q, q, q, 255], (j * n + i) * 4);
  }
  const m = new THREE.DataTexture(d, n, n); m.wrapS = m.wrapT = THREE.RepeatWrapping; m.repeat.set(repeat, repeat);
  m.magFilter = THREE.LinearFilter; m.minFilter = THREE.LinearMipmapLinearFilter; m.generateMipmaps = true; m.anisotropy = 8; m.needsUpdate = true;
  grains.set(key, m); return m;
};
const grains = new Map<string, THREE.DataTexture>();

/** Adds light without touching the canvas's alpha, so glows work over the CSS background too. */
export const GLOW = {
  transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, premultipliedAlpha: true,
  blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
} as const;

let star: THREE.DataTexture | null = null;
const starMap = () => {
  if (star) return star;
  const n = 256, d = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + 0.5) / n * 2 - 1, y = (j + 0.5) / n * 2 - 1, r = Math.hypot(x, y);
    const ray = Math.exp(-Math.abs(x) * 42) * (1 - Math.abs(y)) ** 2 + Math.exp(-Math.abs(y) * 42) * (1 - Math.abs(x)) ** 2;
    const v = Math.min(1, ray + Math.exp(-r * r * 60) + 0.25 * Math.exp(-r * r * 9)) * Math.max(0, 1 - r * r);
    d.set([255 * v, 255 * v, 255 * v, 255].map(Math.round), (j * n + i) * 4);
  }
  star = new THREE.DataTexture(d, n, n); star.magFilter = THREE.LinearFilter; star.minFilter = THREE.LinearMipmapLinearFilter; star.generateMipmaps = true; star.needsUpdate = true;
  return star;
};
/** Star-shaped flash of light; `on` is its strength 0–1. */
export const Glint: React.FC<{position: V3; size: number; on: number; color?: string}> = ({position, size, on, color = '#ffffff'}) => {
  const map = useMemo(starMap, []);
  if (on < 0.02) return null;
  return <sprite position={position} scale={size * (0.5 + 0.5 * on)}><spriteMaterial map={map} color={new THREE.Color(color).multiplyScalar(on)} {...GLOW} depthTest={false} toneMapped={false} /></sprite>;
};
/** Flashes scattered over a stone of radius r. */
export const Glints: React.FC<{center: V3; r: number; n?: number; seed?: number; rate?: number}> = ({center, r, n = 5, seed = 0, rate = 0.7}) => {
  const t = useT();
  return <>{Array.from({length: n}).map((_, i) => {
    const ph = t * rate + rand(i, seed) * 7, k = Math.floor(ph), a = rand(k * 13 + i, seed) * Math.PI * 2, d = 0.15 + 0.5 * rand(k * 7 + i, seed + 2);
    return <Glint key={i} on={Math.max(0, Math.sin((ph - k) * Math.PI)) ** 8} size={r * (0.35 + rand(k + i, seed + 5) * 0.5)}
      position={[center[0] + Math.cos(a) * r * d, center[1] + 0.12 * r + Math.sin(a) * r * d * 0.4, center[2] + Math.sin(a) * r * d * 0.8 + 0.2 * r]} />;
  })}</>;
};

/** Pool of split light a cut stone throws on the surface below it. */
export const Caustic: React.FC<{position: V3; r: number; spin: number; on?: number}> = ({position, r, spin, on = 1}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    ...GLOW, uniforms: {spin: {value: 0}, on: {value: 1}},
    vertexShader: 'varying vec2 v; void main(){ v = uv*2.-1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 v; uniform float spin; uniform float on;
      float w(float a, float r, float o){ return pow(abs(cos(a*4.+spin+o)), 26.)*smoothstep(.2,.42,r) + pow(abs(cos(a*6.5-spin*.7+o)), 40.)*smoothstep(.35,.6,r); }
      void main(){ float r=length(v), a=atan(v.y,v.x); float f=smoothstep(1.,.35,r);
      vec3 c=vec3(w(a,r,0.),w(a,r,.07),w(a,r,.14))*f*.4; gl_FragColor=vec4(c*on,1.); }`,
  }), []);
  mat.uniforms.spin.value = spin; mat.uniforms.on.value = on;
  return <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} material={mat}><planeGeometry args={[r * 2, r * 2]} /></mesh>;
};
